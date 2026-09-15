import { supabase, isCloudConfigured } from './supabaseClient';
import type { User } from '../types';

export interface CloudAuthResponse {
  success: boolean;
  user?: User;
  error?: string;
  message?: string;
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
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Google sign-in failed'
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
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Failed to send magic link'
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
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Sign in failed'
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
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Sign up failed'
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
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Fetches the user profile from the PostgreSQL `profiles` table.
   * If the profile doesn't exist, automatically creates it to prevent FK constraint failures.
   */
  public async ensureProfile(user: any): Promise<User> {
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

      // Profile does not exist yet (e.g. trigger lagged or was skipped) -> upsert it directly
      const meta = user.user_metadata || {};
      const baseUsername = (meta.username || user.email?.split('@')[0] || 'orbiter')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '') || 'orbiter';
      const cleanDisplayName = meta.display_name || meta.full_name || user.email?.split('@')[0] || 'Challenger';
      const avatarUrl = meta.avatar_url || meta.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80';

      const newRow = {
        id: user.id,
        username: baseUsername,
        display_name: cleanDisplayName,
        avatar_url: avatarUrl,
        bio: '',
        xp: 0,
        streak: 1,
        level: 1,
        role: 'user'
      };

      const { data: upsertData, error: upsertErr } = await supabase
        .from('profiles')
        .upsert(newRow, { onConflict: 'id' })
        .select()
        .single();

      if (!upsertErr && upsertData) {
        return this.mapProfileRowToUser(upsertData);
      }
    } catch (err) {
      console.warn('[CloudAuth] ensureProfile notice:', err);
    }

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

      if (error || !data) return null;
      return this.mapProfileRowToUser(data);
    } catch {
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
  public onAuthStateChange(callback: (user: User | null) => void) {
    if (!isCloudConfigured() || !supabase) return () => {};

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        // Clean URL fragment (#access_token=...) once detected so the address bar stays clean
        if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
          try {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {}
        }

        const profile = await this.ensureProfile(session.user);
        callback(profile);
      } else {
        callback(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }

  private mapProfileRowToUser(data: any): User {
    return {
      id: data.id,
      username: data.username,
      displayName: data.display_name,
      avatar: data.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      bio: data.bio || '',
      xp: data.xp || 0,
      streakDays: data.streak || 1,
      level: data.level || 1,
      nextLevelXp: 1000,
      creatorCredits: 3,
      creatorScore: 85,
      creatorUnlocked: true,
      completedChallengesCount: 0,
      createdChallengesCount: 0,
      totalParticipantsSum: 0,
      connectedAccounts: [],
      loginMethods: []
    };
  }

  private mapSupabaseUser(user: any): User {
    const meta = user.user_metadata || {};
    return {
      id: user.id,
      username: meta.username || user.email?.split('@')[0] || 'user',
      displayName: meta.display_name || meta.full_name || user.email?.split('@')[0] || 'Challenger',
      avatar: meta.avatar_url || meta.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      bio: '',
      xp: 0,
      streakDays: 1,
      level: 1,
      nextLevelXp: 1000,
      creatorCredits: 3,
      creatorScore: 85,
      creatorUnlocked: true,
      completedChallengesCount: 0,
      createdChallengesCount: 0,
      totalParticipantsSum: 0,
      connectedAccounts: [],
      loginMethods: []
    };
  }
}

export const cloudAuthService = new CloudAuthService();
