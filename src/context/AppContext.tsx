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
  BlockedUserRecord,
  OnboardingMode,
  ChallengeCreationStatus
} from '../types';
import { challengeService } from '../services/challengeService';
import { trophyService } from '../services/trophyService';
import { useToast } from './ToastContext';
import { sounds } from '../utils/soundEffects';
import { pulseHaptics } from '../utils/haptics';
import { cloudAuthService } from '../services/cloudAuthService';
import { cloudVerificationService } from '../services/cloudVerificationService';
import { buildPath } from '../utils/router';

interface CompletionSummary {
  challenge: Challenge;
  url: string;
  xpEarned: number;
  creditsEarned: number;
  unlockedCreator: boolean;
  /**
   * What happened to the proof this completion submitted.
   *
   * `{ confidenceScore: 0, isVerified: false }` is the self-attested case — the local
   * pipeline simulates a result without fetching anything, so the certificate it renders
   * must not claim verification (D23).
   */
  proofOutcome: { confidenceScore: number; isVerified: boolean };
  /** Whether the completion's XP grants crossed a level boundary (D22). */
  leveledUp: boolean;
}

/**
 * Whether a password-recovery session is in progress.
 *
 * In sessionStorage rather than localStorage because the flow must not outlive the
 * browsing session: the user closes the tab, and the next visit is an ordinary one.
 * Every access is guarded — storage throws in private-mode and sandboxed contexts.
 */
const RECOVERY_FLAG = 'socialop_password_recovery';

function readRecoveryFlag(): boolean {
  try {
    return sessionStorage.getItem(RECOVERY_FLAG) === '1';
  } catch {
    return false;
  }
}

function writeRecoveryFlag(): void {
  try {
    sessionStorage.setItem(RECOVERY_FLAG, '1');
  } catch {
    /* non-critical: the in-memory flag still routes this page load */
  }
}

function clearRecoveryFlag(): void {
  try {
    sessionStorage.removeItem(RECOVERY_FLAG);
  } catch {
    /* non-critical */
  }
}

/**
 * Whether a sign-up just started and the profile wizard has not run yet.
 *
 * This has to survive a full page load, not just a re-render: Google sign-in returns
 * a redirect, so by the time the session lands, AuthView and everything it held is
 * gone. `sessionStorage` (not `localStorage`) is what makes it one-shot — it covers
 * the redirect within the tab and cannot re-prompt the same user on a later visit.
 *
 * Set before auth starts, consumed once when the session arrives.
 */
const PENDING_ONBOARDING_FLAG = 'socialop_pending_onboarding';

/** Exported so AuthView can arm the flag at the moment sign-up is initiated. The
 *  provider is stored with it because the wizard that opens on the far side of the
 *  redirect has no other way to know which one was used. */
export function writePendingOnboardingFlag(provider: AuthProvider): void {
  try {
    sessionStorage.setItem(PENDING_ONBOARDING_FLAG, provider);
  } catch {
    /* non-critical: without it the user simply lands on home and can edit from there */
  }
}

function consumePendingOnboardingFlag(): AuthProvider | null {
  try {
    const value = sessionStorage.getItem(PENDING_ONBOARDING_FLAG);
    if (value) sessionStorage.removeItem(PENDING_ONBOARDING_FLAG);
    return (value as AuthProvider) || null;
  } catch {
    return null;
  }
}

/** Drop the flag without acting on it — used when sign-up fails or is abandoned. */
export function clearPendingOnboardingFlag(): void {
  try {
    sessionStorage.removeItem(PENDING_ONBOARDING_FLAG);
  } catch {
    /* non-critical */
  }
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
  onboardingMeta: {
    provider: AuthProvider;
    email?: string;
    mode?: OnboardingMode;
    /** Carried only on the offline sign-up path, where no account exists yet to
     *  prefill from — the wizard is what creates it. */
    username?: string;
    displayName?: string;
  };
  login: (provider: AuthProvider, identifier?: string) => void;
  /**
   * Adopt a cloud session. The single writer for cloud-owned user fields — call
   * this from a cloud sign-in instead of the local `login()`, which would mutate
   * the guest user that is about to be replaced.
   */
  adoptCloudUser: (cloudUser: User) => Promise<void>;
  /** True while a password-recovery link is being honoured. */
  isPasswordRecovery: boolean;
  /** Leave the recovery flow — call after the password is set, or on cancel. */
  endPasswordRecovery: () => void;
  loginWithPersona: (persona: Partial<User>) => void;
  updateUserProfile: (updates: Partial<User>) => void;
  signup: (provider: AuthProvider, data: { username: string; displayName: string; age?: number; gender?: string; interests: string[]; avatar?: string; bio?: string; dailyGoal?: string }) => void;
  /** Resolves once the cloud sign-out has actually been attempted. */
  logout: () => Promise<void>;
  connectSocialAccount: (platform: SocialPlatform, username: string) => void;
  disconnectSocialAccount: (platform: SocialPlatform) => void;
  toggleSocialVisibility: (platform: SocialPlatform) => void;
  blockUser: (userId: string, reason?: string) => void;
  unblockUser: (userId: string) => void;
  isUserBlocked: (userId: string) => boolean;
  /** Resolves with the real outcome so callers can report a failure honestly. */
  deleteAccount: () => Promise<{ success: boolean; message?: string }>;
  resetAllData: () => void;
  navigateTo: (view: AppView, challengeId?: string, meta?: { provider?: AuthProvider; email?: string; mode?: OnboardingMode; username?: string; displayName?: string; fromPopState?: boolean }) => void;
  acceptChallenge: (challengeId: string) => Promise<boolean>;
  updateChallengeProgress: (challengeId: string, stage: ChallengeProgressStage) => void;
  dumpChallenge: (challengeId: string, reason?: DumpFeedbackReason, onUndo?: () => void) => Challenge | undefined;
  undoDumpChallenge: (challengeId: string) => Challenge | undefined;
  completeChallenge: (
    challengeId: string,
    url: string,
    serverProgress?: { xp?: number; level?: number; streak?: number },
    proofOutcome?: { confidenceScore: number; isVerified: boolean }
  ) => Promise<boolean>;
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
  /**
   * Pause, resume or otherwise move a challenge the user created between its lifecycle
   * statuses. Returns whether the record was actually changed, so callers can report the
   * real outcome rather than a hoped-for one (§8.3).
   */
  updateChallengeStatus: (challengeId: string, status: ChallengeCreationStatus) => boolean;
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
  const [onboardingMeta, setOnboardingMeta] = useState<{
    provider: AuthProvider; email?: string; mode?: OnboardingMode; username?: string; displayName?: string;
  }>({ provider: 'google' });
  const [isGenesisMode, setIsGenesisMode] = useState<boolean>(challengeService.isGenesisMode());
  const [challengesCount, setChallengesCount] = useState<number>(challengeService.getChallengesCount());
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(readRecoveryFlag);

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

  /**
   * Adopt a cloud session, lifting any XP earned before the cloud backend existed.
   *
   * Public because it is the single adoption path: AuthView calls it with the User
   * the sign-in RPC already returned, and the session listener calls it on restore.
   * Both go through here rather than one of them driving the local `login()` path,
   * which is what previously left two writers racing on `authProvider` and
   * `loginMethods`.
   *
   * The local total is read BEFORE updateUserProfile overwrites it with the server's,
   * and the returned User carries no `connectedAccounts` — that field is local-only,
   * so spreading it can no longer erase the handles the user connected.
   */
  const adoptCloudUser = useCallback(async (cloudUser: User) => {
    const localXp = challengeService.getUser().xp;
    challengeService.updateUserProfile({ ...cloudUser, isGuest: false });
    refreshData();

    // Only when the local mirror actually disagrees with the server. A returning
    // user whose local copy already matches costs nothing; a genuine pre-cloud
    // balance (which the server has never seen) always disagrees, because the
    // welcome grant puts a new profile at 100 rather than 0 — an `xp === 0` guard
    // would have skipped exactly the user this exists for.
    if (localXp > 0 && localXp !== cloudUser.xp) {
      const claimed = await cloudVerificationService.claimLocalXp(localXp);
      // Deliberately not gated on `claimed.success`: 'Already claimed' still
      // returns the true server total, and a concurrent adoption can leave the
      // local value sitting at the pre-claim number. Applying the returned xp in
      // both cases makes the outcome identical whichever call arrives first.
      if (typeof claimed.xp === 'number') {
        challengeService.applyServerProgress({ xp: claimed.xp, level: claimed.level });
        refreshData();
      }
    }
  }, [refreshData]);

  /**
   * If a sign-up armed the pending-onboarding flag, open the wizard and return true.
   *
   * Shared by both session-arrival paths because they can race: a reload with a live
   * session fires `getCurrentSessionUser()` and a `SIGNED_IN` event together. Consuming
   * the one-shot flag in only one of them would let the other win the race and leave
   * the flag armed, so the *next* ordinary sign-in would open the wizard instead.
   */
  const routeToOnboardingIfPending = useCallback((): boolean => {
    const pendingProvider = consumePendingOnboardingFlag();
    if (!pendingProvider) return false;
    setOnboardingMeta({ provider: pendingProvider, mode: 'complete' });
    setCurrentView('onboarding');
    return true;
  }, []);

  useEffect(() => {
    refreshData();

    // A recovery link opened in an earlier page load leaves a session behind; the
    // flag is what keeps the user on the reset screen instead of silently entering
    // the app with the old password still in force.
    const recovering = readRecoveryFlag();

    // Check for existing Supabase session on initial mount
    cloudAuthService.getCurrentSessionUser().then((cloudUser) => {
      if (recovering) return;
      if (cloudUser) {
        void adoptCloudUser(cloudUser);
        routeToOnboardingIfPending();
      }
    });

    // Synchronize with live Supabase session (Google OAuth redirect or email login)
    const unsubscribe = cloudAuthService.onAuthStateChange((cloudUser, event) => {
      // The recovery link establishes a session, so this must be handled before the
      // ordinary adopt branch or the user is let straight in.
      if (event === 'PASSWORD_RECOVERY') {
        writeRecoveryFlag();
        setIsPasswordRecovery(true);
        setCurrentView('reset-password');
        return;
      }
      if (cloudUser) {
        void adoptCloudUser(cloudUser);
        // A sign-up that armed the flag gets the profile wizard instead; otherwise
        // the user goes wherever they were headed. `adoptCloudUser` has already put
        // the fresh profile in the store, so the wizard prefills from it.
        if (routeToOnboardingIfPending()) return;
        setCurrentView(prev => (prev === 'auth' ? (authReturnViewRef.current || 'home') : prev));
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [refreshData, adoptCloudUser, routeToOnboardingIfPending]);

  /** Leave the password-recovery flow, whether it succeeded or was abandoned. */
  const endPasswordRecovery = useCallback(() => {
    clearRecoveryFlag();
    setIsPasswordRecovery(false);
  }, []);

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

  const logout = useCallback(async () => {
    // Awaited, not fire-and-forget: if the cloud sign-out silently failed, the UI
    // would show a signed-out local state while the cloud session survived, and the
    // next reload would sign the user straight back in.
    await cloudAuthService.signOut().catch(() => {});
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

  const navigateTo = useCallback((view: AppView, challengeId?: string, meta?: { provider?: AuthProvider; email?: string; mode?: OnboardingMode; username?: string; displayName?: string; fromPopState?: boolean }) => {
    if (challengeId) {
      setSelectedChallengeId(challengeId);
    }
    // Carry onboarding provider/email through typed context state instead of
    // window globals (A96).
    if (view === 'onboarding' && meta) {
      setOnboardingMeta({
        provider: meta.provider || 'google',
        email: meta.email,
        mode: meta.mode,
        username: meta.username,
        displayName: meta.displayName
      });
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
    // Gate here rather than at each of the six call sites, so a button added later
    // cannot forget. A guest has no account for a user_challenge row or the XP to
    // be attributed to, so accepting would write to the local guest record and
    // evaporate on sign-in. `requireAuth(currentView)` sends them to sign-in and
    // remembers the screen to return to.
    //
    // Returning false rather than throwing is deliberate: callers navigate on the
    // result, and the pre-existing contract is that a false means "do not proceed".
    if (user.isGuest) {
      requireAuth(currentView);
      return false;
    }

    try {
      const result = challengeService.acceptChallenge(challengeId);
      refreshData();
      // The Settings haptics toggle names this action, so this is where it lands (§9).
      // The call is a no-op when the preference is off or the device cannot vibrate.
      pulseHaptics();
      // The award is reported, not assumed (D20). This said "+10 Social XP" with a
      // hardcoded `xp: 10` while `acceptChallenge` pays `10 × streakMultiplier` — so
      // from a 3-day streak onward the toast understated every accept, and after the
      // re-accept guard above it would have claimed an award that was 0.
      if (result.xpAwarded > 0) {
        showToast(`Challenge accepted! +${result.xpAwarded} Social XP 🚀`, 'xp', { icon: '🔥', xp: result.xpAwarded });
      } else {
        showToast('Back on this challenge 🎯', 'success', { icon: '🎯' });
      }
      return result.success;
    } catch (e) {
      console.error(e);
      showToast('Could not accept challenge. Try again.', 'danger');
      return false;
    }
    // Both deps are primitives, so the callback identity changes only when the
    // guest flag or the active view actually changes — not when `refreshData`
    // swaps in a new `user` object.
  }, [user.isGuest, currentView, refreshData, showToast, requireAuth]);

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
    // One of the three actions the Settings haptics row names. Deliberately the same
    // short tick as an accept: a skip is a lighter action than a completion, and the
    // row promises "short pulses", not a distinct vocabulary per action.
    pulseHaptics();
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

  const completeChallenge = useCallback(async (
    challengeId: string,
    url: string,
    serverProgress?: { xp?: number; level?: number; streak?: number },
    proofOutcome?: { confidenceScore: number; isVerified: boolean }
  ): Promise<boolean> => {
    try {
      const challenge = challengeService.getChallengeById(challengeId);
      if (!challenge) return false;

      // Local completion handles bookkeeping (mission status, proof feed, activity)
      // and computes optimistic XP.
      const result = challengeService.completeChallenge(challengeId, url, proofOutcome);

      // The service refuses a challenge that is already completed (D21). Honouring it
      // here matters more than it looks: everything below this line is a celebration —
      // trophies sync, the summary is set, and the user is navigated to `/completion`.
      // This method returned `true` unconditionally before the guard existed, which was
      // harmless only because `success` could not be false.
      if (!result.success) return false;

      // Proof submission is the third action the Settings haptics row names (§9). Past
      // the guard above, so it fires only for a submission the service accepted — the
      // pulse confirms something that happened rather than something that was attempted.
      pulseHaptics();

      // On the cloud path the server is authoritative for XP/level/streak, so
      // overwrite the optimistic local values with the server's (no double-count).
      if (serverProgress) {
        challengeService.applyServerProgress(serverProgress);
      }
      const xpEarned = result.xpEarned;

      // Whether the completion levelled the user up is taken from the two grants that
      // make up a completion, each of which already compares the level before and after
      // itself (D22). The celebration used to recompute it as `calculateLevel(user.xp -
      // xpEarned)`, which is not the pre-completion XP: `user.xp` may have just been
      // overwritten by the server above, and trophy XP is granted separately below and
      // was never in `xpEarned`.
      //
      // Server reconciliation is deliberately not treated as a level-up to celebrate —
      // it is a correction of an optimistic total, not an award the user just earned.
      let leveledUp = result.leveledUp;

      const updatedUser = challengeService.getUser();
      const newlyUnlocked = trophyService.syncWithUserStats(updatedUser, challengeService.getTrophyStats());
      if (newlyUnlocked.length > 0) {
        // Pay each unlocked trophy's XP reward (A70/A71 — previously never granted).
        const trophyXp = newlyUnlocked.reduce((sum, t) => sum + (t.xpReward || 0), 0);
        if (trophyXp > 0) {
          leveledUp = challengeService.addXp(trophyXp) || leveledUp;
          // Granted per trophy rather than as one pooled amount: the server's ledger is
          // keyed on (user, reason, ref), so a pooled grant could not be idempotent per
          // trophy and would re-pay each time syncWithUserStats re-evaluates (H11).
          newlyUnlocked.forEach((t) => {
            void cloudVerificationService.grantXp('trophy', t.id);
          });
        }
        // The XP clause is conditional because a trophy reward may be 0: the toast
        // should not report "+0 XP" as a reward on the same screen §7 is otherwise
        // making honest about what was actually paid.
        showToast(
          trophyXp > 0
            ? `🏆 Unlocked Cosmic Trophy: "${newlyUnlocked[0].title}"! +${trophyXp} XP`
            : `🏆 Unlocked Cosmic Trophy: "${newlyUnlocked[0].title}"!`,
          'success'
        );
      }

      refreshData();

      setCompletionSummary({
        challenge,
        url,
        xpEarned,
        creditsEarned: result.creatorCreditEarned,
        unlockedCreator: result.creatorModeUnlocked,
        // Carried, not re-derived. The celebration renders a certificate, and §6
        // established that a verification claim is made only where an outcome exists —
        // this is the outcome travelling the last hop to the screen that claims it.
        proofOutcome: proofOutcome ?? { confidenceScore: 0, isVerified: false },
        leveledUp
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

  const updateChallengeStatus = useCallback((challengeId: string, status: ChallengeCreationStatus): boolean => {
    const updated = challengeService.setChallengeStatus(challengeId, status);

    // The toast reports the service's answer, not the button's intent. The version this
    // replaced toasted "Challenge paused ⏸" before calling anything, and no call site
    // passed a handler at all — so the message described a change that had not happened.
    if (!updated) {
      showToast('That challenge could not be updated.', 'warning');
      return false;
    }

    refreshData();
    showToast(
      status === 'paused'
        // Says what pausing does, because it does something: the ranking engine drops
        // paused challenges from discovery.
        ? 'Challenge paused — it no longer appears in Discovery.'
        : status === 'published'
          ? 'Challenge resumed — it is live again.'
          : `Challenge marked ${status}.`,
      'success'
    );
    return true;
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

  const deleteAccount = useCallback(async (): Promise<{ success: boolean; message?: string }> => {
    // A guest — or a build with no backend — has no server-side account, so the
    // local wipe IS the whole job and must not be blocked by a call that can only
    // return 401.
    const hasCloudAccount = !user.isGuest && cloudVerificationService.isAvailable();

    if (hasCloudAccount) {
      // Cloud first: the JWT is what authorises the deletion, so a failed delete must
      // leave the user signed in rather than wiping local state and pretending.
      const cloudResult = await cloudVerificationService.deleteAccount();
      if (!cloudResult.success) {
        showToast(cloudResult.message || 'Could not delete your account.', 'danger');
        return cloudResult;
      }
      // Sign-out must follow a successful delete, and must not be fire-and-forget: a
      // surviving cloud session would sign the "deleted" user straight back in.
      await cloudAuthService.signOut().catch(() => {});
    }

    challengeService.deleteAccount();
    refreshData();
    setCurrentView('home');
    showToast('Account permanently deleted', 'info');
    return { success: true };
  }, [user.isGuest, refreshData, showToast]);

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
        adoptCloudUser,
        isPasswordRecovery,
        endPasswordRecovery,
        loginWithPersona,
        updateUserProfile,
        signup,
        logout,
        connectSocialAccount,
        disconnectSocialAccount,
        toggleSocialVisibility,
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
        updateChallengeStatus,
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
