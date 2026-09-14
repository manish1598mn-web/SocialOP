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

      const profile = await this.getUserProfile(data.user.id);
      return {
        success: true,
        user: profile || this.mapSupabaseUser(data.user)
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
      const { error } = await supabase.auth.signUp({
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
   * Sign out current user session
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
   * Fetches the user profile from the PostgreSQL `profiles` table
   */
  public async getUserProfile(userId: string): Promise<User | null> {
    if (!isCloudConfigured() || !supabase) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) return null;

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
    } catch {
      return null;
    }
  }

  /**
   * Listen to cloud session changes
   */
  public onAuthStateChange(callback: (user: User | null) => void) {
    if (!isCloudConfigured() || !supabase) return () => {};

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const profile = await this.getUserProfile(session.user.id);
        callback(profile || this.mapSupabaseUser(session.user));
      } else {
        callback(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }

  private mapSupabaseUser(user: any): User {
    const meta = user.user_metadata || {};
    return {
      id: user.id,
      username: meta.username || user.email?.split('@')[0] || 'user',
      displayName: meta.display_name || meta.full_name || user.email?.split('@')[0] || 'Challenger',
      avatar: meta.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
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
