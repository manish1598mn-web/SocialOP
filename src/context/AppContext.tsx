import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { 
  AppView, 
  Challenge, 
  DumpFeedbackReason, 
  SocialPlatform, 
  User, 
  Achievement, 
  ActivityEvent,
  AuthProvider,
  ChallengeProgressStage,
  UserChallenge,
  BlockedUserRecord
} from '../types';
import { challengeService } from '../services/challengeService';
import { trophyService } from '../services/trophyService';
import { useToast } from './ToastContext';
import { sounds } from '../utils/soundEffects';
import { cloudAuthService } from '../services/cloudAuthService';
import { buildPath } from '../utils/router';

interface CompletionSummary {
  challenge: Challenge;
  url: string;
  xpEarned: number;
  creditsEarned: number;
  unlockedCreator: boolean;
}

interface AppContextValue {
  user: User;
  isGuest: boolean;
  activeChallenge: Challenge | null;
  activeUserChallenge: UserChallenge | null;
  blockedUsers: BlockedUserRecord[];
  currentView: AppView;
  selectedChallengeId: string | null;
  completionSummary: CompletionSummary | null;
  achievements: Achievement[];
  activities: ActivityEvent[];
  selectedCategory: Challenge['category'] | 'all';
  setSelectedCategory: (category: Challenge['category'] | 'all') => void;
  /** Navigate to the full-page auth screen, remembering where the user came from */
  requireAuth: (returnTo?: AppView) => void;
  authReturnView: AppView | null;
  /** Provider/email carried into the onboarding flow (replaces window globals). */
  onboardingMeta: { provider: AuthProvider; email?: string };
  login: (provider: AuthProvider, identifier?: string) => void;
  loginWithPersona: (persona: Partial<User>) => void;
  updateUserProfile: (updates: Partial<User>) => void;
  signup: (provider: AuthProvider, data: { username: string; displayName: string; age?: number; gender?: string; interests: string[]; avatar?: string; bio?: string; dailyGoal?: string }) => void;
  logout: () => void;
  connectSocialAccount: (platform: SocialPlatform, username: string) => void;
  disconnectSocialAccount: (platform: SocialPlatform) => void;
  toggleSocialVisibility: (platform: SocialPlatform) => void;
  addLoginMethod: (provider: AuthProvider, identifier: string) => void;
  blockUser: (userId: string, reason?: string) => void;
  unblockUser: (userId: string) => void;
  isUserBlocked: (userId: string) => boolean;
  deleteAccount: () => void;
  resetAllData: () => void;
  navigateTo: (view: AppView, challengeId?: string, meta?: { provider?: AuthProvider; email?: string; fromPopState?: boolean }) => void;
  acceptChallenge: (challengeId: string) => Promise<boolean>;
  updateChallengeProgress: (challengeId: string, stage: ChallengeProgressStage) => void;
  dumpChallenge: (challengeId: string, reason?: DumpFeedbackReason, onUndo?: () => void) => Challenge | undefined;
  undoDumpChallenge: (challengeId: string) => Challenge | undefined;
  completeChallenge: (challengeId: string, url: string, serverProgress?: { xp?: number; level?: number; streak?: number }) => Promise<boolean>;
  createChallenge: (data: {
    title: string;
    description: string;
    platform: SocialPlatform;
    category: Challenge['category'];
    difficulty?: Challenge['difficulty'];
    estimatedTime?: string;
    isAiGenerated?: boolean;
    instructions?: string[];
  }) => { success: boolean; challenge: Challenge };
  isGenesisMode: boolean;
  challengesCount: number;
  refreshData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [user, setUser] = useState<User>(challengeService.getUser());
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(challengeService.getActiveChallenge());
  const [activeUserChallenge, setActiveUserChallenge] = useState<UserChallenge | null>(() => {
    const active = challengeService.getActiveChallenge();
    return active ? challengeService.getUserChallenge(active.id) || null : null;
  });
  const [blockedUsers, setBlockedUsers] = useState<BlockedUserRecord[]>(challengeService.getBlockedUsers());
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [completionSummary, setCompletionSummary] = useState<CompletionSummary | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>(challengeService.getAchievements());
  const [activities, setActivities] = useState<ActivityEvent[]>(challengeService.getActivities());
  const [selectedCategory, setSelectedCategory] = useState<Challenge['category'] | 'all'>('all');

  const [authReturnView, setAuthReturnView] = useState<AppView | null>(null);
  // Mirror authReturnView in a ref so the auth-state subscription can read the
  // latest value without listing it as an effect dep (A97) — which previously
  // tore down and re-subscribed on every gated-screen visit.
  const authReturnViewRef = useRef(authReturnView);
  useEffect(() => { authReturnViewRef.current = authReturnView; }, [authReturnView]);
  const [onboardingMeta, setOnboardingMeta] = useState<{ provider: AuthProvider; email?: string }>({ provider: 'google' });
  const [isGenesisMode, setIsGenesisMode] = useState<boolean>(challengeService.isGenesisMode());
  const [challengesCount, setChallengesCount] = useState<number>(challengeService.getChallengesCount());

  const refreshData = useCallback(() => {
    setUser({ ...challengeService.getUser() });
    const currentActive = challengeService.getActiveChallenge();
    setActiveChallenge(currentActive);
    setActiveUserChallenge(currentActive ? challengeService.getUserChallenge(currentActive.id) || null : null);
    setBlockedUsers([...challengeService.getBlockedUsers()]);
    setAchievements([...challengeService.getAchievements()]);
    setActivities([...challengeService.getActivities()]);
    setIsGenesisMode(challengeService.isGenesisMode());
    setChallengesCount(challengeService.getChallengesCount());
  }, []);

  useEffect(() => {
    refreshData();

    // Check for existing Supabase session on initial mount
    cloudAuthService.getCurrentSessionUser().then((cloudUser) => {
      if (cloudUser) {
        challengeService.updateUserProfile({
          ...cloudUser,
          isGuest: false
        });
        refreshData();
      }
    });

    // Synchronize with live Supabase session (Google OAuth redirect or email login)
    const unsubscribe = cloudAuthService.onAuthStateChange((cloudUser) => {
      if (cloudUser) {
        challengeService.updateUserProfile({
          ...cloudUser,
          isGuest: false
        });
        refreshData();
        setCurrentView(prev => (prev === 'auth' ? (authReturnViewRef.current || 'home') : prev));
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [refreshData]);

  /** 
   * Redirect guest users to the full-page auth screen.
   * `returnTo` records the view they were trying to reach so we can send them back after auth.
   */
  const requireAuth = useCallback((returnTo?: AppView) => {
    setAuthReturnView(returnTo || 'home');
    setCurrentView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const login = useCallback((provider: AuthProvider, identifier?: string) => {
    challengeService.login(provider, identifier);
    refreshData();
  }, [refreshData]);

  const loginWithPersona = useCallback((persona: Partial<User>) => {
    challengeService.loginWithPersona(persona);
    refreshData();
  }, [refreshData]);

  const updateUserProfile = useCallback((updates: Partial<User>) => {
    challengeService.updateUserProfile(updates);
    refreshData();
  }, [refreshData]);

  const signup = useCallback((provider: AuthProvider, data: { username: string; displayName: string; age?: number; gender?: string; interests: string[]; avatar?: string; bio?: string; dailyGoal?: string }) => {
    challengeService.signup(provider, data);
    refreshData();
  }, [refreshData]);

  const logout = useCallback(() => {
    cloudAuthService.signOut().catch(() => {});
    challengeService.logout();
    refreshData();
    showToast('Signed out 👤', 'info');
  }, [refreshData, showToast]);

  const connectSocialAccount = useCallback((platform: SocialPlatform, username: string) => {
    challengeService.connectSocialAccount(platform, username);
    refreshData();
  }, [refreshData]);

  const disconnectSocialAccount = useCallback((platform: SocialPlatform) => {
    challengeService.disconnectSocialAccount(platform);
    refreshData();
  }, [refreshData]);

  const toggleSocialVisibility = useCallback((platform: SocialPlatform) => {
    challengeService.toggleSocialVisibility(platform);
    refreshData();
  }, [refreshData]);

  const addLoginMethod = useCallback((provider: AuthProvider, emailOrId: string) => {
    challengeService.addLoginMethod(provider, emailOrId);
    refreshData();
    showToast(`Added ${provider.toUpperCase()} as a login method! 🔐`, 'success');
  }, [refreshData, showToast]);

  const navigateTo = useCallback((view: AppView, challengeId?: string, meta?: { provider?: AuthProvider; email?: string; fromPopState?: boolean }) => {
    if (challengeId) {
      setSelectedChallengeId(challengeId);
    }
    // Carry onboarding provider/email through typed context state instead of
    // window globals (A96).
    if (view === 'onboarding' && meta) {
      setOnboardingMeta({ provider: meta.provider || 'google', email: meta.email });
    }
    setCurrentView(view);

    // Keep the address bar in sync so screens have real, shareable URLs and
    // Back/Forward work (C10). Skip when we're reacting to a popstate/URL parse
    // (that navigation is already reflected in history).
    if (!meta?.fromPopState && typeof window !== 'undefined') {
      const path = buildPath(view, challengeId);
      if (path !== window.location.pathname) {
        try {
          window.history.pushState(null, '', path);
        } catch {
          /* pushState can throw in sandboxed contexts; non-critical */
        }
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const acceptChallenge = useCallback(async (challengeId: string): Promise<boolean> => {
    try {
      const result = challengeService.acceptChallenge(challengeId);
      refreshData();
      showToast('Challenge accepted! +10 Social XP 🚀', 'xp', { icon: '🔥', xp: 10 });
      return result.success;
    } catch (e) {
      console.error(e);
      showToast('Could not accept challenge. Try again.', 'danger');
      return false;
    }
  }, [refreshData, showToast]);

  const updateChallengeProgress = useCallback((challengeId: string, stage: ChallengeProgressStage) => {
    challengeService.updateChallengeProgress(challengeId, stage);
    refreshData();
  }, [refreshData]);

  const undoDumpChallenge = useCallback((challengeId: string): Challenge | undefined => {
    const { restoredChallenge } = challengeService.undoDumpChallenge(challengeId);
    sounds.playUndo();
    refreshData();
    if (restoredChallenge) {
      showToast(`Restored "${restoredChallenge.title.slice(0, 26)}..." 🎯`, 'success', { duration: 2500 });
    }
    return restoredChallenge;
  }, [refreshData, showToast]);

  const dumpChallenge = useCallback((challengeId: string, reason?: DumpFeedbackReason, onUndo?: () => void): Challenge | undefined => {
    const { nextChallenge } = challengeService.dumpChallenge(challengeId, reason);
    refreshData();
    showToast('Challenge skipped', 'dump', { 
      icon: '↻', 
      duration: 6000,
      action: {
        label: 'UNDO',
        onClick: () => {
          undoDumpChallenge(challengeId);
          onUndo?.();
        }
      }
    });
    return nextChallenge;
  }, [refreshData, showToast, undoDumpChallenge]);

  const completeChallenge = useCallback(async (challengeId: string, url: string, serverProgress?: { xp?: number; level?: number; streak?: number }): Promise<boolean> => {
    try {
      const challenge = challengeService.getChallengeById(challengeId);
      if (!challenge) return false;

      // Local completion handles bookkeeping (mission status, proof feed, activity)
      // and computes optimistic XP.
      const result = challengeService.completeChallenge(challengeId, url);

      // On the cloud path the server is authoritative for XP/level/streak, so
      // overwrite the optimistic local values with the server's (no double-count).
      if (serverProgress) {
        challengeService.applyServerProgress(serverProgress);
      }
      const xpEarned = result.xpEarned;

      const updatedUser = challengeService.getUser();
      const newlyUnlocked = trophyService.syncWithUserStats(updatedUser, challengeService.getTrophyStats());
      if (newlyUnlocked.length > 0) {
        // Pay each unlocked trophy's XP reward (A70/A71 — previously never granted).
        const trophyXp = newlyUnlocked.reduce((sum, t) => sum + (t.xpReward || 0), 0);
        if (trophyXp > 0) challengeService.addXp(trophyXp);
        showToast(`🏆 Unlocked Cosmic Trophy: "${newlyUnlocked[0].title}"! +${trophyXp} XP`, 'success');
      }

      refreshData();

      setCompletionSummary({
        challenge,
        url,
        xpEarned,
        creditsEarned: result.creatorCreditEarned,
        unlockedCreator: result.creatorModeUnlocked
      });

      navigateTo('completion');
      return true;
    } catch (e) {
      console.error(e);
      showToast('Error completing challenge', 'danger');
      return false;
    }
  }, [refreshData, navigateTo, showToast]);

  const createChallenge = useCallback((data: {
    title: string;
    description: string;
    platform: SocialPlatform;
    category: Challenge['category'];
    difficulty?: Challenge['difficulty'];
    estimatedTime?: string;
    isAiGenerated?: boolean;
    instructions?: string[];
  }) => {
    const result = challengeService.createChallenge(data);
    refreshData();
    showToast('🚀 Your challenge is now in orbit!', 'success', { icon: '✨' });
    return result;
  }, [refreshData, showToast]);

  const blockUser = useCallback((userId: string, handle?: string, displayName?: string, avatar?: string) => {
    challengeService.blockUser(userId, handle, displayName, avatar);
    refreshData();
    showToast(`Blocked user @${handle || userId}`, 'info');
  }, [refreshData, showToast]);

  const unblockUser = useCallback((userId: string) => {
    challengeService.unblockUser(userId);
    refreshData();
    showToast('User unblocked', 'success');
  }, [refreshData, showToast]);

  const isUserBlocked = useCallback((userId?: string) => {
    return challengeService.isUserBlocked(userId);
  }, []);

  const deleteAccount = useCallback(() => {
    challengeService.deleteAccount();
    refreshData();
    showToast('Account permanently deleted', 'info');
    setCurrentView('home');
  }, [refreshData, showToast]);

  const resetAllData = useCallback(() => {
    challengeService.resetDatabase();
    refreshData();
    showToast('All local data reset to defaults', 'info');
    setCurrentView('home');
  }, [refreshData, showToast]);

  return (
    <AppContext.Provider
      value={{
        user,
        isGuest: !!user.isGuest,
        activeChallenge,
        activeUserChallenge,
        blockedUsers,
        currentView,
        selectedChallengeId,
        completionSummary,
        achievements,
        activities,
        selectedCategory,
        setSelectedCategory,
        requireAuth,
        authReturnView,
        onboardingMeta,
        login,
        loginWithPersona,
        updateUserProfile,
        signup,
        logout,
        connectSocialAccount,
        disconnectSocialAccount,
        toggleSocialVisibility,
        addLoginMethod,
        blockUser,
        unblockUser,
        isUserBlocked,
        deleteAccount,
        resetAllData,
        navigateTo,
        acceptChallenge,
        updateChallengeProgress,
        dumpChallenge,
        undoDumpChallenge,
        completeChallenge,
        createChallenge,
        isGenesisMode,
        challengesCount,
        refreshData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
