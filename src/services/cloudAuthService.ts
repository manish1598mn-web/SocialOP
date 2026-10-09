import { supabase, isCloudConfigured } from './supabaseClient';
import type { AuthAccount, User } from '../types';
import { calculateLevel } from './gamificationService';

/** Minimal shape of the Supabase auth user we read (metadata is untyped JSON). */
export interface SupabaseAuthUser {
  id: string;
  email?: string | null;
  user_metadata?: {
    username?: string;
    display_name?: string;
    full_name?: string;
    avatar_url?: string;
    picture?: string;
  } | null;
  /**
   * One entry per linked sign-in provider — the real answer to "which methods can
   * sign into this account?", as opposed to the free-text list the Profile screen
   * used to collect and label `Active ✓` without checking anything.
   */
  identities?: Array<{
    provider?: string;
    identity_data?: Record<string, unknown>;
    created_at?: string;
  }> | null;
  /** Supabase's own summary of the linked providers; used only as a fallback. */
  app_metadata?: { providers?: string[] } | null;
}

/** Minimal shape of a row in the `profiles` table. All progression columns are
 *  optional because older rows predate them; the mapper defaults them safely. */
export interface ProfileRow {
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

/** `profiles.username` is `UNIQUE NOT NULL` with a `[a-z0-9_]` shape assumed by the
 *  auth trigger. Normalising in one place keeps the INSERT path, the UPDATE path and
 *  the availability check asking about the same string. Exported for testing. */
export function normalizeUsername(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9_]/g, '');
}

/**
 * The usernames to try when a write collides on the `username` unique constraint:
 * the requested one, then a 4-digit-suffixed variant.
 *
 * Shared by the INSERT in `ensureProfile` and the UPDATE in `updateCloudProfile` so
 * the two cannot drift — drift here is not cosmetic, because a 23505 abandons the
 * whole statement, taking the display name, avatar and bio down with the username.
 * Exported for testing.
 */
export function usernameCandidates(base: string): string[] {
  return [base, `${base}${Math.floor(1000 + Math.random() * 9000)}`];
}

/**
 * Turn Supabase's `identities` into the Profile screen's login-method list.
 *
 * This replaces a list the user typed themselves and that was then labelled
 * `Active ✓` — nothing was linked and nothing was checked. These entries come from
 * the auth server, so the badge is now describing something true.
 *
 * Falls back to `app_metadata.providers` when `identities` is absent (older
 * sessions), and returns an empty list rather than inventing an entry when neither
 * is available. Exported for testing.
 */
export function identitiesToLoginMethods(user: SupabaseAuthUser): AuthAccount[] {
  const identities = Array.isArray(user.identities) ? user.identities : [];
  if (identities.length > 0) {
    return identities
      .filter((i) => typeof i?.provider === 'string' && i.provider)
      .map((i, index) => {
        const data = i.identity_data ?? {};
        const email = typeof data.email === 'string' ? data.email : '';
        const handle = typeof data.preferred_username === 'string' ? data.preferred_username : '';
        return {
          // Supabase does not guarantee an id on the nested identity here, so fall
          // back to a stable composite rather than a random one — a random id
          // would remount every row on each sign-in.
          id: `${user.id}:${i.provider}:${index}`,
          provider: i.provider as string,
          emailOrIdentifier: email || handle || user.email || (i.provider as string),
          // The identity's real creation time where Supabase supplies it — this is
          // not "now", and saying so would be a small invented detail.
          linkedAt: typeof i.created_at === 'string' && i.created_at ? i.created_at : '',
        };
      });
  }

  const providers = Array.isArray(user.app_metadata?.providers) ? user.app_metadata!.providers! : [];
  return providers
    .filter((p) => typeof p === 'string' && p)
    .map((p, index) => ({
      id: `${user.id}:${p}:${index}`,
      provider: p,
      emailOrIdentifier: user.email || p,
      linkedAt: '',
    }));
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
   * Sends a password-reset email. The link returns the user to /reset-password,
   * where ResetPasswordView calls `updateUser` with the new password.
   *
   * The success message is identical whether or not the address has an account.
   * Distinguishing them would turn this into a user-enumeration oracle — the same
   * reason safeAuthError collapses "invalid login" and "no such user" into one
   * sentence.
   */
  public async requestPasswordReset(email: string): Promise<CloudAuthResponse> {
    const genericSuccess = {
      success: true,
      message: `If an account exists for ${email}, a reset link is on its way. Check your inbox.`
    };

    if (!isCloudConfigured() || !supabase) {
      return {
        success: false,
        error: 'Cloud backend is not configured. Running in local mode.'
      };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      });
      if (error) throw error;
      return genericSuccess;
    } catch (err) {
      // A rate-limit or transport failure is still worth reporting — those are
      // facts about this request, not about whether the account exists.
      return {
        success: false,
        error: safeAuthError(err, 'Could not send the reset link. Please try again.')
      };
    }
  }

  /**
   * Sets a new password for the currently authenticated session.
   *
   * Deliberately not parameterised by user id: opening the recovery link has
   * already established a session for the account being reset, and `updateUser`
   * acts on that session alone. There is no way to aim it at someone else.
   */
  public async completePasswordReset(newPassword: string): Promise<CloudAuthResponse> {
    if (!isCloudConfigured() || !supabase) {
      return {
        success: false,
        error: 'Cloud backend is not configured. Running in local mode.'
      };
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      return { success: true, message: 'Password updated.' };
    } catch (err) {
      return {
        success: false,
        error: safeAuthError(err, 'Could not update your password. Please try again.')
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
        return this.mapProfileRowToUser(data, user);
      }

      // Profile does not exist yet (e.g. trigger lagged or was skipped) -> create it.
      const meta = user.user_metadata || {};
      const baseUsername = normalizeUsername(meta.username || user.email?.split('@')[0] || '') || 'orbiter';
      const cleanDisplayName = meta.display_name || meta.full_name || user.email?.split('@')[0] || 'Challenger';
      const avatarUrl = safeAvatarUrl(meta.avatar_url || meta.picture);

      // Only non-progression columns are named. The database defaults supply the
      // rest (xp=0, streak=1, level=1, role='user', bio=''), which are the same
      // values this used to send — but the progression columns are no longer
      // writable by a client role, so naming them would now be rejected (H10).
      const makeRow = (username: string) => ({
        id: user.id,
        username,
        display_name: cleanDisplayName,
        avatar_url: avatarUrl
      });

      // Try the base username, then a suffixed retry if it collides with another
      // user's username (unique constraint) — otherwise a username clash would
      // strand the user with no profile (A52/H4).
      const candidates = usernameCandidates(baseUsername);
      for (const username of candidates) {
        // Plain INSERT rather than upsert: on conflict an upsert emits a DO UPDATE
        // SET over every supplied column, which would either be rejected (guarded
        // columns) or let a race reset a real user's progress.
        const { data: inserted, error: insertErr } = await supabase
          .from('profiles')
          .insert(makeRow(username))
          .select()
          .single();

        if (!insertErr && inserted) {
          return this.mapProfileRowToUser(inserted, user);
        }

        // 23505 = unique_violation, from one of two causes: the username is taken
        // (retry with the suffixed candidate) or a row for this id already exists
        // because a concurrent insert or the handle_new_user trigger won the race
        // (adopt that row). Distinguish by looking for our own id.
        if (insertErr?.code === '23505') {
          const existing = await this.getUserProfile(user.id, user);
          if (existing) return existing;
          continue;
        }

        // Any other error is terminal.
        console.warn('[CloudAuth] profile insert failed:', insertErr?.message ?? insertErr);
        break;
      }
    } catch (err) {
      console.warn('[CloudAuth] ensureProfile error:', err);
    }

    // Could not persist a profile. Return a session-only mapping so the app still
    // works, but this is a genuine failure (logged above), not a silent success.
    return this.mapSupabaseUser(user);
  }

  /**
   * Fetches the user profile from the PostgreSQL `profiles` table.
   *
   * `authUser` is optional and only supplies the linked-identity list, which lives
   * in auth and not in the table. Pass it when you have it — without it the
   * returned User simply has no `loginMethods`, leaving any existing local value
   * untouched rather than replacing it with a fabricated one.
   */
  public async getUserProfile(userId: string, authUser?: SupabaseAuthUser): Promise<User | null> {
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
      return this.mapProfileRowToUser(data, authUser);
    } catch (err) {
      console.warn('[CloudAuth] getUserProfile error:', err);
      return null;
    }
  }

  /**
   * Whether a username is still free — asked of the database, not guessed.
   *
   * `profiles` is world-readable (its SELECT policy is `USING (true)`, which the
   * leaderboard depends on), so this is a real uniqueness lookup rather than a
   * simulation of one. The onboarding badge it replaces rendered "✓ Available" from
   * `length >= 2` alone, which was true of every name including taken ones.
   *
   * `null` means the question could not be answered (no backend configured, or the
   * request failed). Callers must keep that distinct from "taken" — treating an
   * unreachable backend as a clear name is how a collision becomes a failed write.
   */
  public async isUsernameAvailable(username: string): Promise<boolean | null> {
    if (!isCloudConfigured() || !supabase) return null;

    const clean = normalizeUsername(username);
    if (!clean) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', clean)
        .maybeSingle();

      if (error) {
        console.warn('[CloudAuth] username availability check failed:', error.message);
        return null;
      }
      return !data;
    } catch (err) {
      console.warn('[CloudAuth] isUsernameAvailable error:', err);
      return null;
    }
  }

  /**
   * Writes the user-editable columns of the caller's own `profiles` row.
   *
   * Only non-progression columns are ever named. `20260922` revoked client write on
   * every progression column, and a statement naming one is rejected as a whole —
   * which would abandon the display name and bio along with it. Ownership is the RLS
   * policy's job (`auth.uid() = id`); the `eq('id', ...)` here scopes the statement,
   * it is not the security boundary.
   *
   * A username change collides on the same unique constraint the INSERT path
   * handles, so it retries through `usernameCandidates` rather than surfacing a
   * 23505. Note the consequence: a taken name is resolved by suffixing, not by
   * failing, exactly as signup does. The returned `user` carries the username that
   * was actually written, so the caller shows the real one rather than the request.
   */
  public async updateCloudProfile(
    userId: string,
    patch: { username?: string; displayName?: string; avatarUrl?: string; bio?: string }
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    if (!isCloudConfigured() || !supabase) {
      return { success: false, error: 'This build has no connected backend.' };
    }

    const fields: Record<string, unknown> = {};
    if (patch.displayName !== undefined) fields.display_name = patch.displayName;
    if (patch.avatarUrl !== undefined) fields.avatar_url = safeAvatarUrl(patch.avatarUrl);
    if (patch.bio !== undefined) fields.bio = patch.bio;

    // `username` is the only field that can collide, so it is the only one that
    // multiplies the attempts. When it is not being changed there is one attempt.
    const attempts = patch.username !== undefined
      ? usernameCandidates(normalizeUsername(patch.username)).map(u => ({ ...fields, username: u }))
      : [fields];

    for (const row of attempts) {
      if (Object.keys(row).length === 0) return { success: true };

      const { data, error } = await supabase
        .from('profiles')
        .update(row)
        .eq('id', userId)
        .select()
        .single();

      if (!error && data) {
        return { success: true, user: mapProfileRowToUser(data as ProfileRow) };
      }

      // 23505 = unique_violation on username: try the suffixed candidate. Anything
      // else is terminal, and the caller needs to know the edit did not land.
      if (error?.code !== '23505') {
        console.warn('[CloudAuth] profile update failed:', error?.message ?? error);
        return { success: false, error: safeAuthError(error, 'Could not save your profile. Please try again.') };
      }
    }

    return { success: false, error: 'That username is taken. Please choose another.' };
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
   *
   * The callback receives the Supabase event name alongside the user because one
   * event is not an ordinary sign-in: PASSWORD_RECOVERY arrives with a valid
   * session (the recovery link establishes one), but the user must be sent to the
   * set-a-new-password screen rather than admitted to the app. The event is
   * surfaced rather than handled here because navigation is not this service's job.
   */
  /** Tracks the last user id we resolved, so we don't re-fetch the profile for
   *  repeat/no-op auth events (A53). */
  private lastResolvedUserId: string | null = null;

  public onAuthStateChange(callback: (user: User | null, event?: string) => void) {
    if (!isCloudConfigured() || !supabase) return () => {};

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      // TOKEN_REFRESHED fires periodically with the same user; re-fetching the
      // profile on it is wasteful and races other calls (A53). Ignore it.
      if (event === 'TOKEN_REFRESHED') return;

      // Checked BEFORE the hash strip below and before the profile fetch. This
      // event carries a real session, so falling through would strip the token,
      // adopt the profile and log the user straight into the app with their old
      // password still in force — never reaching the reset screen.
      if (event === 'PASSWORD_RECOVERY') {
        if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
          try {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {
            /* replaceState can throw in sandboxed frames; non-critical */
          }
        }
        callback(null, 'PASSWORD_RECOVERY');
        return;
      }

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
   * Map a persisted `profiles` row to the client User. Delegates to the
   * module-level `mapProfileRowToUser` — see it for the defaults and for why
   * `connectedAccounts` is deliberately not part of the result.
   */
  private mapProfileRowToUser(data: ProfileRow, authUser?: SupabaseAuthUser): User {
    return mapProfileRowToUser(data, authUser);
  }

  /**
   * Fallback mapping from the auth user when no profile row could be read.
   * Uses only auth metadata; same honest new-user defaults as the row mapper, and
   * the same deliberate omission of the local-only `connectedAccounts`.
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
      loginMethods: identitiesToLoginMethods(user),
    };
  }
}

/**
 * Map a `profiles` row to the app's `User`, applying honest new-user defaults for
 * any progression column the row does not carry.
 *
 * `connectedAccounts` is deliberately absent from the return value. It is
 * local-only (no backend column holds it), and supplying it as `[]` meant every
 * sign-in wiped the handles the user had connected. It is optional on `User`
 * precisely so this omission is a type-level fact instead of a comment.
 *
 * `authUser` is passed when the caller has it, because that is the only source of
 * the account's real linked identities.
 *
 * Module-level and pure (no `this`) so it can be tested directly — the mapping is
 * where the data-loss bug lived, and it is the kind of thing that should have a
 * test rather than a comment.
 */
export function mapProfileRowToUser(data: ProfileRow, authUser?: SupabaseAuthUser): User {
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
    ...(authUser ? { loginMethods: identitiesToLoginMethods(authUser) } : {}),
  };
}

export const cloudAuthService = new CloudAuthService();
