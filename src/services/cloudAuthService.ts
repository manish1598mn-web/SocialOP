import { supabase, isCloudConfigured } from './supabaseClient';
import type { User } from '../types';
import { calculateLevel } from './gamificationService';

/** Minimal shape of the Supabase auth user we read (metadata is untyped JSON). */
interface SupabaseAuthUser {
  id: string;
  email?: string | null;
  user_metadata?: {
    username?: string;
    display_name?: string;
    full_name?: string;
    avatar_url?: string;
    picture?: string;
  } | null;
}

/** Minimal shape of a row in the `profiles` table. All progression columns are
 *  optional because older rows predate them; the mapper defaults them safely. */
interface ProfileRow {
  id: string;
  username: string;
  display_name: string;
  avatar_url?: string | null;
  bio?: string | null;
  xp?: number;
  streak?: number;
  level?: number;
  creator_credits?: number;
  creator_score?: number;
  creator_unlocked?: boolean;
  completed_challenges_count?: number;
  created_challenges_count?: number;
  total_participants_sum?: number;
}

export interface CloudAuthResponse {
  success: boolean;
  user?: User;
  error?: string;
  message?: string;
}

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80';

/**
 * Map a raw Supabase/auth error to a safe, user-facing message. Raw messages can
 * leak backend internals and enable user-enumeration on the sign-in screen (H5).
 * Exported for testing.
 */
export function safeAuthError(err: unknown, fallback: string): string {
  const raw = (err as { message?: string } | null)?.message?.toLowerCase() ?? '';
  if (raw.includes('invalid login') || raw.includes('invalid credentials')) {
    return 'Incorrect email or password.';
  }
  if (raw.includes('already registered') || raw.includes('already exists')) {
    return 'An account with this email already exists. Try signing in.';
  }
  if (raw.includes('email not confirmed')) {
    return 'Please confirm your email before signing in (check your inbox).';
  }
  if (raw.includes('rate limit') || raw.includes('too many')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (raw.includes('password')) {
    return 'Password does not meet the requirements (min 6 characters).';
  }
  return fallback;
}

/** Only accept a well-formed http(s) avatar URL; otherwise use the default (H6). Exported for testing. */
export function safeAvatarUrl(value: unknown): string {
  if (typeof value !== 'string' || !value) return DEFAULT_AVATAR;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:' ? value : DEFAULT_AVATAR;
  } catch {
    return DEFAULT_AVATAR;
  }
}

class CloudAuthService {
  /**
   * Signs in with Google OAuth using Supabase Auth
   */
  public async signInWithGoogle(): Promise<CloudAuthResponse> {
    if (!isCloudConfigured() || !supabase) {
      return {
        success: false,
        error: 'Cloud backend is not configured. Running in local mode.'
      };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });

      if (error) throw error;
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: safeAuthError(err, 'Google sign-in failed. Please try again.')
      };
    }
  }

  /**
   * Sends a passwordless Magic Link / OTP to user email
   */
  public async signInWithOtp(email: string): Promise<CloudAuthResponse> {
    if (!isCloudConfigured() || !supabase) {
      return {
        success: false,
        error: 'Cloud backend is not configured. Running in local mode.'
      };
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin
        }
      });

      if (error) throw error;
      return {
        success: true,
        message: `Magic sign-in link sent to ${email}! Check your inbox.`
      };
    } catch (err) {
      return {
        success: false,
        error: safeAuthError(err, 'Could not send the magic link. Please try again.')
      };
    }
  }

  /**
   * Signs in with standard Email + Password
   */
  public async signInWithPassword(email: string, password: string): Promise<CloudAuthResponse> {
    if (!isCloudConfigured() || !supabase) {
      return {
        success: false,
        error: 'Cloud backend is not configured. Running in local mode.'
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
      if (!data.user) throw new Error('No user data returned');

      const profile = await this.ensureProfile(data.user);
      return {
        success: true,
        user: profile
      };
    } catch (err) {
      return {
        success: false,
        error: safeAuthError(err, 'Sign in failed. Please try again.')
      };
    }
  }

  /**
   * Signs up a new user with Email + Password
   */
  public async signUpWithEmail(email: string, password: string, username: string, displayName: string): Promise<CloudAuthResponse> {
    if (!isCloudConfigured() || !supabase) {
      return {
        success: false,
        error: 'Cloud backend is not configured. Running in local mode.'
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            display_name: displayName
          }
        }
      });

      if (error) throw error;

      // If Supabase has "Confirm email" disabled, a live session is returned immediately
      if (data?.session && data?.user) {
        const profile = await this.ensureProfile(data.user);
        return {
          success: true,
          user: profile,
          message: 'Account created! Welcome to SocialOP! 🚀'
        };
      }

      return {
        success: true,
        message: 'Account created! Please check your email to confirm your registration.'
      };
    } catch (err) {
      return {
        success: false,
        error: safeAuthError(err, 'Sign up failed. Please try again.')
      };
    }
  }

  /**
   * Sign out current user session completely from Supabase
   */
  public async signOut(): Promise<{ success: boolean; error?: string }> {
    if (!isCloudConfigured() || !supabase) {
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: safeAuthError(err, 'Sign out failed.') };
    }
  }

  /**
   * Fetches the user profile from the PostgreSQL `profiles` table.
   * If the profile doesn't exist, automatically creates it to prevent FK constraint failures.
   */
  public async ensureProfile(user: SupabaseAuthUser): Promise<User> {
    if (!isCloudConfigured() || !supabase) {
      return this.mapSupabaseUser(user);
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (!error && data) {
        return this.mapProfileRowToUser(data);
      }

      // Profile does not exist yet (e.g. trigger lagged or was skipped) -> create it.
      const meta = user.user_metadata || {};
      const baseUsername = ((meta.username || user.email?.split('@')[0] || 'orbiter') as string)
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '') || 'orbiter';
      const cleanDisplayName = meta.display_name || meta.full_name || user.email?.split('@')[0] || 'Challenger';
      const avatarUrl = safeAvatarUrl(meta.avatar_url || meta.picture);

      const makeRow = (username: string) => ({
        id: user.id,
        username,
        display_name: cleanDisplayName,
        avatar_url: avatarUrl,
        bio: '',
        xp: 0,
        streak: 1,
        level: 1,
        role: 'user'
      });

      // Try the base username, then a suffixed retry if it collides with another
      // user's username (unique constraint) — the id is the conflict target, so a
      // username clash would otherwise fail silently and strand the user (A52/H4).
      const candidates = [baseUsername, `${baseUsername}${Math.floor(1000 + Math.random() * 9000)}`];
      for (const username of candidates) {
        const { data: upsertData, error: upsertErr } = await supabase
          .from('profiles')
          .upsert(makeRow(username), { onConflict: 'id' })
          .select()
          .single();

        if (!upsertErr && upsertData) {
          return this.mapProfileRowToUser(upsertData);
        }
        // 23505 = unique_violation (username taken). Retry with a suffix; any
        // other error is terminal.
        if (upsertErr?.code !== '23505') {
          console.warn('[CloudAuth] profile upsert failed:', upsertErr?.message ?? upsertErr);
          break;
        }
      }
    } catch (err) {
      console.warn('[CloudAuth] ensureProfile error:', err);
    }

    // Could not persist a profile. Return a session-only mapping so the app still
    // works, but this is a genuine failure (logged above), not a silent success.
    return this.mapSupabaseUser(user);
  }

  /**
   * Fetches the user profile from the PostgreSQL `profiles` table
   */
  public async getUserProfile(userId: string): Promise<User | null> {
    if (!isCloudConfigured() || !supabase) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      // Distinguish a real fetch error (logged) from a legitimately absent
      // profile (A54); both return null, but the failure is no longer silent.
      if (error) {
        console.warn('[CloudAuth] getUserProfile fetch error:', error.message);
        return null;
      }
      if (!data) return null;
      return this.mapProfileRowToUser(data);
    } catch (err) {
      console.warn('[CloudAuth] getUserProfile error:', err);
      return null;
    }
  }

  /**
   * Returns current active Supabase session user if any
   */
  public async getCurrentSessionUser(): Promise<User | null> {
    if (!isCloudConfigured() || !supabase) return null;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        return await this.ensureProfile(session.user);
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Listen to cloud session changes and clean access_token hash from URL
   */
  /** Tracks the last user id we resolved, so we don't re-fetch the profile for
   *  repeat/no-op auth events (A53). */
  private lastResolvedUserId: string | null = null;

  public onAuthStateChange(callback: (user: User | null) => void) {
    if (!isCloudConfigured() || !supabase) return () => {};

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      // TOKEN_REFRESHED fires periodically with the same user; re-fetching the
      // profile on it is wasteful and races other calls (A53). Ignore it.
      if (event === 'TOKEN_REFRESHED') return;

      if (session?.user) {
        // Clean the #access_token=... fragment so the address bar stays tidy.
        if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
          try {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {
            /* replaceState can throw in sandboxed frames; non-critical */
          }
        }

        // Dedupe: skip if we already resolved this exact user (e.g. duplicate
        // SIGNED_IN / INITIAL_SESSION events).
        if (session.user.id === this.lastResolvedUserId) return;
        this.lastResolvedUserId = session.user.id;

        const profile = await this.ensureProfile(session.user);
        callback(profile);
      } else {
        this.lastResolvedUserId = null;
        callback(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }

  /**
   * Map a persisted `profiles` row to the client User. Progression fields come
   * from the row (or honest new-user defaults) — never hardcoded Gold-tier
   * values (A50). nextLevelXp is derived from the real level curve (A51).
   */
  private mapProfileRowToUser(data: ProfileRow): User {
    const xp = typeof data.xp === 'number' ? data.xp : 0;
    const level = calculateLevel(xp);
    return {
      id: data.id,
      username: data.username,
      displayName: data.display_name,
      avatar: safeAvatarUrl(data.avatar_url),
      bio: data.bio || '',
      xp,
      streakDays: typeof data.streak === 'number' ? data.streak : 1,
      level: typeof data.level === 'number' ? data.level : level.level,
      nextLevelXp: level.nextLevelXp,
      // Progression fields default to new-user values until the profile carries
      // them (added to the schema in task 5b). No instant-Gold defaults (A50/D9).
      creatorCredits: typeof data.creator_credits === 'number' ? data.creator_credits : 0,
      creatorScore: typeof data.creator_score === 'number' ? data.creator_score : 0,
      creatorUnlocked: data.creator_unlocked === true,
      completedChallengesCount: typeof data.completed_challenges_count === 'number' ? data.completed_challenges_count : 0,
      createdChallengesCount: typeof data.created_challenges_count === 'number' ? data.created_challenges_count : 0,
      totalParticipantsSum: typeof data.total_participants_sum === 'number' ? data.total_participants_sum : 0,
      connectedAccounts: [],
      loginMethods: []
    };
  }

  /**
   * Fallback mapping from the auth user when no profile row could be read.
   * Uses only auth metadata; same honest new-user defaults as the row mapper.
   */
  private mapSupabaseUser(user: SupabaseAuthUser): User {
    const meta = user.user_metadata || {};
    return {
      id: user.id,
      username: meta.username || user.email?.split('@')[0] || 'user',
      displayName: meta.display_name || meta.full_name || user.email?.split('@')[0] || 'Challenger',
      avatar: safeAvatarUrl(meta.avatar_url || meta.picture),
      bio: '',
      xp: 0,
      streakDays: 1,
      level: 1,
      nextLevelXp: calculateLevel(0).nextLevelXp,
      creatorCredits: 0,
      creatorScore: 0,
      creatorUnlocked: false,
      completedChallengesCount: 0,
      createdChallengesCount: 0,
      totalParticipantsSum: 0,
      connectedAccounts: [],
      loginMethods: []
    };
  }
}

export const cloudAuthService = new CloudAuthService();
