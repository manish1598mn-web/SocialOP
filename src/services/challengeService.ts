import type { 
  Challenge, 
  DumpFeedbackReason, 
  DumpRecord, 
  ReportReason, 
  UserReportReason,
  BlockedUserRecord,
  UserReportRecord,
  SocialPlatform, 
  User, 
  UserChallenge, 
  ChallengeProgressStage,
  Achievement, 
  ActivityEvent,
  AuthProvider,
  CommunityProof,
  NotificationItem,
  ContentType
} from '../types';
import { 
  INITIAL_CHALLENGES, 
  INITIAL_USER, 
  INITIAL_ACHIEVEMENTS, 
  INITIAL_ACTIVITIES,
  INITIAL_COMMUNITY_PROOFS,
  INITIAL_NOTIFICATIONS
} from './mockData';
import { calculateLevel, checkAchievements } from './gamificationService';
import { analyzeSocialUrl } from './verificationService';
import { DEFAULT_PERSONA_AVATAR } from '../utils/personaAvatars';
import { challengeRankingEngine } from './rankingEngine/challengeRankingEngine';
import { preferenceProfileService } from './rankingEngine/preferenceProfileService';
import type { RankingPipelineOptions, RankedChallenge } from './rankingEngine/types';
import { readJson, writeJson, removeKey, isArrayOf, isObject, isString } from './storage';

export interface ChallengeAnalytics {
  challengeId: string;
  totalAccepted: number;
  doingNow: number;
  totalCompleted: number;
  totalDumped: number;
  completionRatePercent: number;
  dumpRatePercent: number;
  velocityScore: number;
  dumpReasonsBreakdown: Record<string, number>;
}

export interface ReportRecord {
  id: string;
  challengeId: string;
  userId: string;
  reason: ReportReason;
  details?: string;
  createdAt: string;
}

const STORAGE_KEYS = {
  CHALLENGES: 'socialop_challenges_v5',
  USER: 'socialop_user_v2',
  USER_CHALLENGES: 'socialop_user_challenges_v2',
  DUMPS: 'socialop_dump_history_v2',
  REPORTS: 'socialop_reports_v2',
  USER_REPORTS: 'socialop_user_reports_v2',
  BLOCKED_USERS: 'socialop_blocked_users_v2',
  ACHIEVEMENTS: 'socialop_achievements_v2',
  ACTIVITIES: 'socialop_activities_v2',
  ACTIVE_CHALLENGE_ID: 'socialop_active_id_v2',
  PROOFS: 'socialop_community_proofs_v2',
  NOTIFICATIONS: 'socialop_notifications_v2'
};

/**
 * Superseded keys from earlier rename eras (chally_* and socialop_*_v1) that
 * are removed once on load. The still-readable challenge fallbacks (_v2.._v4)
 * are NOT listed here — they live in CHALLENGE_KEY_CHAIN so an upgrading user's
 * creations survive; they are naturally superseded once data re-saves under _v5.
 */
const LEGACY_KEYS_TO_REMOVE = [
  'socialop_challenges_v1', 'chally_challenges_v1',
  'socialop_user_v1', 'chally_user_v1',
  'socialop_user_challenges_v1', 'chally_user_challenges_v1',
  'socialop_dump_history_v1', 'chally_dump_history_v1',
  'socialop_reports_v1', 'chally_reports_v1',
  'socialop_achievements_v1', 'chally_achievements_v1',
  'socialop_activities_v1', 'chally_activities_v1',
  'socialop_community_proofs_v1', 'chally_community_proofs_v1',
  'socialop_notifications_v1', 'chally_notifications_v1',
  'socialop_active_id_v1', 'chally_active_id_v1'
];

/** Challenge storage keys newest-first; load falls through to older versions. */
const CHALLENGE_KEY_CHAIN = [
  'socialop_challenges_v5',
  'socialop_challenges_v4',
  'socialop_challenges_v3',
  'socialop_challenges_v2'
];

const VALID_CONTENT_TYPES: readonly ContentType[] = [
  'story', 'post', 'reel', 'video', 'tweet', 'short', 'photo', 'other'
];

/** Narrow a free-form analyzed content-type string to a valid ContentType,
 *  falling back to the challenge's declared type when it isn't recognized. */
const toContentType = (raw: string | undefined, fallback: ContentType): ContentType => {
  const lowered = raw?.toLowerCase();
  return (VALID_CONTENT_TYPES as readonly string[]).includes(lowered ?? '')
    ? (lowered as ContentType)
    : fallback;
};

class ChallengeService {
  private challenges: Challenge[] = [];
  private user: User = INITIAL_USER;
  private userChallenges: UserChallenge[] = [];
  private dumpHistory: DumpRecord[] = [];
  private reports: ReportRecord[] = [];
  private userReports: UserReportRecord[] = [];
  private blockedUsers: BlockedUserRecord[] = [];
  private achievements: Achievement[] = INITIAL_ACHIEVEMENTS;
  private activities: ActivityEvent[] = INITIAL_ACTIVITIES;
  private communityProofs: CommunityProof[] = INITIAL_COMMUNITY_PROOFS;
  private notifications: NotificationItem[] = INITIAL_NOTIFICATIONS;
  private activeChallengeId: string | null = null;

  // Monotonic version bumped on every persisted mutation (see saveToStorage).
  // Used to invalidate derived-data caches so they can hand back STABLE
  // references across renders until something actually changes (C14).
  private dataVersion = 0;
  private allChallengesCache: Challenge[] | null = null;
  private allChallengesCacheVersion = -1;

  constructor() {
    this.loadFromStorage();
  }

  /** True for the built-in seeded/official challenges (not user-created). */
  private isSystemChallenge(c: Challenge): boolean {
    return (
      c.id.startsWith('ch_seed_') ||
      c.id.startsWith('ch_official_') ||
      c.creatorId === 'usr_socialop_official' ||
      c.creatorName?.toLowerCase() === 'socialop'
    );
  }

  /**
   * One-time cleanup of every superseded storage key across all rename eras
   * (chally_* and socialop_*_v1..v4). Replaces the old inline 22-key deletion
   * list + v4->v3->v2 fallback chain (C16). Safe to run on every load.
   */
  private migrateLegacyKeys() {
    LEGACY_KEYS_TO_REMOVE.forEach(removeKey);
  }

  /**
   * Loads user-created challenges, always re-prepending the current seed set.
   * Reads the current key first, then falls back through prior challenge-key
   * versions so a user upgrading from an older build keeps their creations.
   */
  private loadChallenges() {
    for (const key of CHALLENGE_KEY_CHAIN) {
      const parsed = readJson<Challenge[] | null>(key, isArrayOf<Challenge>(), null);
      if (parsed && parsed.length > 0) {
        const userCreated = parsed.filter(c => !this.isSystemChallenge(c));
        this.challenges = [...INITIAL_CHALLENGES, ...userCreated];
        return;
      }
    }
    this.challenges = INITIAL_CHALLENGES;
  }

  private loadFromStorage() {
    try {
      this.migrateLegacyKeys();
      this.loadChallenges();

      // A corrupt/mis-shaped stored user falls back to INITIAL_USER via the
      // object validator. (Removed the legacy name-based "Jordan/Kim" purge
      // that deleted real users' accounts — A30.)
      this.user = readJson<User>(STORAGE_KEYS.USER, isObject<User>(), INITIAL_USER);

      if (this.user.isGuest && this.user.createdChallengesCount === 0 && this.user.creatorScore > 0) {
        this.user.creatorScore = 0;
      }

      this.userChallenges = readJson<UserChallenge[]>(STORAGE_KEYS.USER_CHALLENGES, isArrayOf<UserChallenge>(), []);
      this.dumpHistory = readJson<DumpRecord[]>(STORAGE_KEYS.DUMPS, isArrayOf<DumpRecord>(), []);
      this.reports = readJson<ReportRecord[]>(STORAGE_KEYS.REPORTS, isArrayOf<ReportRecord>(), []);
      this.userReports = readJson<UserReportRecord[]>(STORAGE_KEYS.USER_REPORTS, isArrayOf<UserReportRecord>(), []);
      this.blockedUsers = readJson<BlockedUserRecord[]>(STORAGE_KEYS.BLOCKED_USERS, isArrayOf<BlockedUserRecord>(), []);
      this.achievements = readJson<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, isArrayOf<Achievement>(), INITIAL_ACHIEVEMENTS);
      this.activities = readJson<ActivityEvent[]>(STORAGE_KEYS.ACTIVITIES, isArrayOf<ActivityEvent>(), INITIAL_ACTIVITIES);
      // (Removed the legacy name-based "Jordan" proof filter — A31.)
      this.communityProofs = readJson<CommunityProof[]>(STORAGE_KEYS.PROOFS, isArrayOf<CommunityProof>(), INITIAL_COMMUNITY_PROOFS);
      this.notifications = readJson<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, isArrayOf<NotificationItem>(), INITIAL_NOTIFICATIONS);

      const savedActiveId = readJson<string | null>(STORAGE_KEYS.ACTIVE_CHALLENGE_ID, isString, '');
      this.activeChallengeId = savedActiveId && this.challenges.some(c => c.id === savedActiveId)
        ? savedActiveId
        : null;

      this.saveToStorage();
    } catch (e) {
      console.error('Failed to load from storage, resetting to initial defaults', e);
      this.challenges = INITIAL_CHALLENGES;
      this.user = INITIAL_USER;
      this.achievements = INITIAL_ACHIEVEMENTS;
      this.activities = INITIAL_ACTIVITIES;
      this.communityProofs = INITIAL_COMMUNITY_PROOFS;
      this.notifications = INITIAL_NOTIFICATIONS;
      this.blockedUsers = [];
      this.userReports = [];
    }
  }

  private saveToStorage() {
    // Any persisted change invalidates derived-data caches (C14).
    this.dataVersion++;
    writeJson(STORAGE_KEYS.CHALLENGES, this.challenges);
    writeJson(STORAGE_KEYS.USER, this.user);
    writeJson(STORAGE_KEYS.USER_CHALLENGES, this.userChallenges);
    writeJson(STORAGE_KEYS.DUMPS, this.dumpHistory);
    writeJson(STORAGE_KEYS.REPORTS, this.reports);
    writeJson(STORAGE_KEYS.USER_REPORTS, this.userReports);
    writeJson(STORAGE_KEYS.BLOCKED_USERS, this.blockedUsers);
    writeJson(STORAGE_KEYS.ACHIEVEMENTS, this.achievements);
    writeJson(STORAGE_KEYS.ACTIVITIES, this.activities);
    writeJson(STORAGE_KEYS.PROOFS, this.communityProofs);
    writeJson(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    if (this.activeChallengeId) {
      writeJson(STORAGE_KEYS.ACTIVE_CHALLENGE_ID, this.activeChallengeId);
    } else {
      removeKey(STORAGE_KEYS.ACTIVE_CHALLENGE_ID);
    }
  }

  // --- NOTIFICATIONS SYSTEM ---
  public getNotifications(): NotificationItem[] {
    return this.notifications;
  }

  public getUnreadNotificationCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  public markNotificationRead(id: string) {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveToStorage();
    }
  }

  public markAllNotificationsRead() {
    this.notifications.forEach(n => { n.read = true; });
    this.saveToStorage();
  }

  public removeNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.saveToStorage();
  }

  public clearAllNotifications() {
    this.notifications = [];
    this.saveToStorage();
  }

  public addNotification(item: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) {
    let category = item.category;
    if (!category) {
      const lowerTitle = item.title.toLowerCase();
      if (item.type === 'streak_risk' || lowerTitle.includes('streak')) {
        category = 'streak';
      } else if (item.type === 'credit' || lowerTitle.includes('creator') || lowerTitle.includes('published')) {
        category = 'creator';
      } else if (lowerTitle.includes('report') || lowerTitle.includes('security') || lowerTitle.includes('system') || lowerTitle.includes('rule')) {
        category = 'system';
      } else {
        category = 'challenge';
      }
    }

    const newNotif: NotificationItem = {
      ...item,
      category,
      id: `notif_${crypto.randomUUID()}`,
      // Store a real ISO timestamp; display sites render it via
      // formatRelativeTime so "Just now" stays accurate as time passes (Phase 9).
      timestamp: new Date().toISOString(),
      read: false
    };
    this.notifications.unshift(newNotif);
    if (this.notifications.length > 30) this.notifications.pop();
    this.saveToStorage();
  }

  // --- STREAK FREEZE & MULTIPLIERS ---
  public getStreakMultiplier(): number {
    if (this.user.streakDays >= 14) return 2.0;
    if (this.user.streakDays >= 7) return 1.5;
    if (this.user.streakDays >= 3) return 1.25;
    return 1.0;
  }

  public toggleStreakFreeze(): { success: boolean; isFrozen: boolean } {
    if (!this.user.streakFrozen) {
      if ((this.user.streakFreezeCount || 0) <= 0) {
        throw new Error('No streak freezes available. Earn more by completing 7-day milestones!');
      }
      this.user.streakFreezeCount = (this.user.streakFreezeCount || 1) - 1;
      this.user.streakFrozen = true;
    } else {
      this.user.streakFrozen = false;
      this.user.streakFreezeCount = (this.user.streakFreezeCount || 0) + 1;
    }
    this.saveToStorage();
    return { success: true, isFrozen: !!this.user.streakFrozen };
  }

  // --- AUTHENTICATION & IDENTITY ---
  public login(provider: AuthProvider, identifier?: string): User {
    this.user.isGuest = false;
    this.user.authProvider = provider;
    
    // Ensure this login method is recorded
    const existing = this.user.loginMethods?.find(m => m.provider === provider);
    if (!existing) {
      if (!this.user.loginMethods) this.user.loginMethods = [];
      this.user.loginMethods.push({
        id: `auth_${crypto.randomUUID()}`,
        provider,
        emailOrIdentifier: identifier || `${this.user.username}@${provider}.com`,
        linkedAt: new Date().toISOString()
      });
    }

    this.saveToStorage();
    return this.user;
  }

  public signup(provider: AuthProvider, data: { username: string; displayName: string; age?: number; gender?: string; interests?: string[]; avatar?: string; bio?: string; dailyGoal?: string }): User {
    const cleanUsername = data.username.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'challenger';
    
    this.user = {
      id: `usr_${crypto.randomUUID()}`,
      username: cleanUsername,
      displayName: data.displayName || data.username,
      avatar: data.avatar || DEFAULT_PERSONA_AVATAR,
      bio: data.bio || 'New orbiter on SocialOP ✨ Ready for social challenges!',
      level: 1,
      xp: 100, // 100 Welcome XP bounty
      nextLevelXp: 200,
      streakDays: 1,
      streakFrozen: false,
      streakFreezeCount: 1,
      creatorCredits: 0,
      creatorScore: 80,
      creatorUnlocked: false,
      completedChallengesCount: 0,
      createdChallengesCount: 0,
      totalParticipantsSum: 0,
      age: data.age || 18,
      gender: data.gender || 'prefer-not-to-say',
      interests: data.interests || ['fun', 'social'],
      dailyGoal: data.dailyGoal || 'active',
      isGuest: false,
      authProvider: provider,
      loginMethods: [
        {
          id: `auth_${crypto.randomUUID()}`,
          provider,
          emailOrIdentifier: `${cleanUsername}@${provider}.com`,
          linkedAt: new Date().toISOString()
        }
      ],
      connectedAccounts: [
        { platform: 'instagram', username: '', isConnected: false, isPublic: false },
        { platform: 'tiktok', username: '', isConnected: false, isPublic: false },
        { platform: 'youtube', username: '', isConnected: false, isPublic: false },
        { platform: 'x', username: '', isConnected: false, isPublic: false }
      ]
    };

    this.addActivity({
      id: `act_${crypto.randomUUID()}`,
      type: 'level_up',
      title: 'Welcome to SocialOP! 🎉',
      description: `Account created via ${provider.toUpperCase()} (+100 XP Welcome Bounty)`,
      timestamp: 'Just now',
      icon: '✨'
    });

    this.addNotification({
      type: 'milestone',
      title: 'Welcome to SocialOP! 🎉',
      message: 'Explore challenges, post proof on any social platform, and launch your social orbits.',
      icon: '✨',
      actionView: 'home'
    });

    this.saveToStorage();
    return this.user;
  }

  public loginWithPersona(persona: Partial<User>): User {
    this.user = {
      ...this.user,
      ...persona,
      isGuest: false
    };

    this.addActivity({
      id: `act_${crypto.randomUUID()}`,
      type: 'level_up',
      title: `Logged in as @${this.user.username} 👋`,
      description: `Welcome back, Orbiter!`,
      timestamp: 'Just now',
      icon: '🚀'
    });

    this.saveToStorage();
    return this.user;
  }

  public updateUserProfile(updates: Partial<User>): User {
    this.user = {
      ...this.user,
      ...updates
    };
    this.saveToStorage();
    return this.user;
  }

  /**
   * Overwrite the authoritative progression fields from a server response
   * (Phase 5e). On the cloud path the server's award_completion RPC is the
   * source of truth for XP/level/streak, so the local optimistic math is
   * replaced rather than added to (avoids double-counting).
   */
  public applyServerProgress(progress: { xp?: number; level?: number; streak?: number }): User {
    if (typeof progress.xp === 'number') this.user.xp = progress.xp;
    if (typeof progress.level === 'number') this.user.level = progress.level;
    if (typeof progress.streak === 'number') this.user.streakDays = progress.streak;
    this.saveToStorage();
    return this.user;
  }

  public logout() {
    this.user = { ...INITIAL_USER };
    this.saveToStorage();
  }

  // --- CONNECTED SOCIAL ACCOUNTS ---
  public connectSocialAccount(platform: SocialPlatform, username: string) {
    let cleanHandle = username.trim();
    if (!cleanHandle.startsWith('@') && platform !== 'youtube') {
      cleanHandle = `@${cleanHandle}`;
    }

    if (!this.user.connectedAccounts) {
      this.user.connectedAccounts = [];
    }

    const existingIndex = this.user.connectedAccounts.findIndex(acc => acc.platform === platform);
    if (existingIndex >= 0) {
      this.user.connectedAccounts[existingIndex] = {
        platform,
        username: cleanHandle,
        isConnected: true,
        isPublic: true,
        connectedAt: new Date().toISOString()
      };
    } else {
      this.user.connectedAccounts.push({
        platform,
        username: cleanHandle,
        isConnected: true,
        isPublic: true,
        connectedAt: new Date().toISOString()
      });
    }

    this.addActivity({
      id: `act_${crypto.randomUUID()}`,
      type: 'credit',
      title: `Connected ${platform.toUpperCase()} account`,
      description: `${cleanHandle} connected for faster challenge evidence verification`,
      timestamp: 'Just now',
      icon: '🔗'
    });

    this.saveToStorage();
  }

  public disconnectSocialAccount(platform: SocialPlatform) {
    if (!this.user.connectedAccounts) return;
    const existing = this.user.connectedAccounts.find(acc => acc.platform === platform);
    if (existing) {
      existing.isConnected = false;
      this.saveToStorage();
    }
  }

  public toggleSocialVisibility(platform: SocialPlatform) {
    if (!this.user.connectedAccounts) return;
    const existing = this.user.connectedAccounts.find(acc => acc.platform === platform);
    if (existing) {
      existing.isPublic = !existing.isPublic;
      this.saveToStorage();
    }
  }

  public addLoginMethod(provider: AuthProvider, emailOrId: string) {
    if (!this.user.loginMethods) this.user.loginMethods = [];
    const existing = this.user.loginMethods.find(m => m.provider === provider);
    if (!existing) {
      this.user.loginMethods.push({
        id: `auth_${crypto.randomUUID()}`,
        provider,
        emailOrIdentifier: emailOrId,
        linkedAt: new Date().toISOString()
      });
      this.saveToStorage();
    }
  }

  // --- COMMUNITY EVIDENCE & PROOF GALLERY ---
  public getCommunityProofs(challengeId?: string): CommunityProof[] {
    const proofs = this.communityProofs.filter(p => !this.isUserBlocked(p.authorHandle) && !this.isUserBlocked(p.authorName));
    if (challengeId) {
      return proofs.filter(p => p.challengeId === challengeId);
    }
    return proofs;
  }

  public toggleProofReaction(proofId: string, type: 'like' | 'fire'): CommunityProof | null {
    const proof = this.communityProofs.find(p => p.id === proofId);
    if (!proof) return null;

    if (type === 'like') {
      if (proof.hasLiked) {
        proof.likesCount = Math.max(0, proof.likesCount - 1);
        proof.hasLiked = false;
      } else {
        proof.likesCount += 1;
        proof.hasLiked = true;
      }
    } else if (type === 'fire') {
      if (proof.hasFired) {
        proof.fireCount = Math.max(0, proof.fireCount - 1);
        proof.hasFired = false;
      } else {
        proof.fireCount += 1;
        proof.hasFired = true;
      }
    }

    this.saveToStorage();
    return proof;
  }

  // --- CHALLENGE ENGINE ---
  public getNextChallenge(excludeId?: string): Challenge | undefined {
    const unblockedChallenges = this.challenges.filter(c => !this.isUserBlocked(c.creatorId));
    return challengeRankingEngine.getNextHeroChallenge(
      unblockedChallenges,
      this.user,
      this.userChallenges,
      this.activeChallengeId,
      excludeId
    );
  }

  public getRankedChallenges(options?: RankingPipelineOptions): RankedChallenge[] {
    const unblockedChallenges = this.challenges.filter(c => !this.isUserBlocked(c.creatorId));
    return challengeRankingEngine.rankChallenges(
      unblockedChallenges,
      this.user,
      this.userChallenges,
      this.activeChallengeId,
      options
    );
  }

  public logShareEvent(challengeId: string, sharePlatform = 'universal') {
    const challenge = this.getChallengeById(challengeId);
    if (challenge) {
      preferenceProfileService.recordEvent(this.user, {
        challengeId,
        type: 'challenge_shared',
        category: challenge.category,
        platform: challenge.platform,
        difficulty: challenge.difficulty,
        metadata: { sharePlatform }
      });
    }
  }

  public getChallengeById(id: string): Challenge | undefined {
    return this.challenges.find(c => c.id === id);
  }

  public getActiveChallenge(): Challenge | null {
    if (!this.activeChallengeId) return null;
    return this.challenges.find(c => c.id === this.activeChallengeId) || null;
  }

  public acceptChallenge(challengeId: string): { success: boolean; challenge: Challenge; xpAwarded: number } {
    const challenge = this.getChallengeById(challengeId);
    if (!challenge) throw new Error('Challenge not found');

    this.activeChallengeId = challengeId;
    challenge.acceptedCount += 1;
    challenge.activeCount += 1;

    const baseAward = 10;
    const multiplier = this.getStreakMultiplier();
    const xpAwarded = Math.round(baseAward * multiplier);
    this.addXp(xpAwarded);

    // Record interaction signal in Recommendation Profile Service
    preferenceProfileService.recordEvent(this.user, {
      challengeId,
      type: 'challenge_accepted',
      category: challenge.category,
      platform: challenge.platform,
      difficulty: challenge.difficulty
    });

    const userChallenge: UserChallenge = {
      id: `uc_${crypto.randomUUID()}`,
      userId: this.user.id,
      challengeId,
      status: 'accepted',
      acceptedAt: new Date().toISOString(),
      verificationStatus: 'idle',
      earnedXp: xpAwarded,
      progressStage: 'accepted',
      progressTimestamps: {
        accepted: new Date().toISOString()
      }
    };
    this.userChallenges.push(userChallenge);

    this.addActivity({
      id: `act_${crypto.randomUUID()}`,
      type: 'accept',
      title: `Accepted: "${challenge.title}"`,
      description: `Target set on ${challenge.platform.toUpperCase()} (+10 XP Bounty)`,
      timestamp: 'Just now',
      icon: '🎯',
      challengeId: challenge.id
    });

    this.saveToStorage();
    return { success: true, challenge, xpAwarded };
  }

  public dumpChallenge(challengeId: string, reason?: DumpFeedbackReason): { nextChallenge?: Challenge } {
    const challenge = this.getChallengeById(challengeId);
    if (challenge) {
      challenge.dumpedCount += 1;
      if (this.activeChallengeId === challengeId) {
        this.activeChallengeId = null;
        if (challenge.activeCount > 0) challenge.activeCount -= 1;
      }
    }

    const dumpRecord: DumpRecord = {
      userId: this.user.id,
      challengeId,
      timestamp: new Date().toISOString(),
      reason
    };
    this.dumpHistory.push(dumpRecord);

    // Record negative dump signal to teach the recommendation engine
    preferenceProfileService.recordEvent(this.user, {
      challengeId,
      type: 'challenge_dumped',
      category: challenge ? challenge.category : 'fun',
      platform: challenge ? challenge.platform : 'universal',
      difficulty: challenge?.difficulty,
      metadata: { dumpReason: reason }
    });

    this.saveToStorage();
    return { nextChallenge: this.getNextChallenge(challengeId) };
  }

  public undoDumpChallenge(challengeId: string): { restoredChallenge?: Challenge } {
    const challenge = this.getChallengeById(challengeId);
    if (!challenge) return {};

    // Revert dumpedCount increment
    if (challenge.dumpedCount > 0) {
      challenge.dumpedCount -= 1;
    }

    // Remove the most recent dump history record for this challenge
    const dumpIndex = this.dumpHistory.map(d => d.challengeId).lastIndexOf(challengeId);
    if (dumpIndex !== -1) {
      this.dumpHistory.splice(dumpIndex, 1);
    }

    this.saveToStorage();
    return { restoredChallenge: challenge };
  }

  /**
   * Finds existing challenges that are similar to the provided title,
   * helping creators avoid duplicate missions and inspiring unique spins.
   */
  public findSimilarChallenges(title: string, threshold: number = 0.45): Array<{ challenge: Challenge; similarity: number }> {
    const cleanInput = title.toLowerCase().trim();
    if (cleanInput.length < 4) return [];

    // Helper to tokenize into words (excluding stop words)
    const STOP_WORDS = new Set(['a', 'an', 'the', 'to', 'for', 'in', 'on', 'with', 'and', 'or', 'of', 'your', 'my', 'is', 'it']);
    const getTokens = (str: string) => 
      str
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 1 && !STOP_WORDS.has(w));

    const inputTokens = getTokens(cleanInput);
    if (inputTokens.length === 0) return [];

    const matches: Array<{ challenge: Challenge; similarity: number }> = [];

    for (const c of this.challenges) {
      const targetTitle = c.title.toLowerCase();
      // Exact or direct substring match
      if (targetTitle === cleanInput) {
        matches.push({ challenge: c, similarity: 1.0 });
        continue;
      }
      if (targetTitle.includes(cleanInput) || cleanInput.includes(targetTitle)) {
        const sim = Math.min(0.95, Math.max(0.65, Math.min(cleanInput.length, targetTitle.length) / Math.max(cleanInput.length, targetTitle.length)));
        matches.push({ challenge: c, similarity: sim });
        continue;
      }

      const targetTokens = getTokens(targetTitle);
      if (targetTokens.length === 0) continue;

      const targetTokenSet = new Set(targetTokens);
      
      // Compute Jaccard token overlap
      let intersection = 0;
      for (const t of inputTokens) {
        if (targetTokenSet.has(t)) intersection++;
      }
      const union = new Set([...inputTokens, ...targetTokens]).size;
      const jaccard = union > 0 ? intersection / union : 0;

      // Check 3-gram character similarity for typos
      const getGrams = (s: string) => {
        const grams = new Set<string>();
        for (let i = 0; i < s.length - 2; i++) grams.add(s.slice(i, i + 3));
        return grams;
      };
      const inputGrams = getGrams(cleanInput);
      const targetGrams = getGrams(targetTitle);
      let gramIntersection = 0;
      for (const g of inputGrams) {
        if (targetGrams.has(g)) gramIntersection++;
      }
      const gramUnion = new Set([...inputGrams, ...targetGrams]).size;
      const gramSim = gramUnion > 0 ? gramIntersection / gramUnion : 0;

      const score = Math.max(jaccard, gramSim * 0.85);

      if (score >= threshold) {
        matches.push({ challenge: c, similarity: Math.round(score * 100) / 100 });
      }
    }

    return matches
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);
  }

  public completeChallenge(challengeId: string, submittedUrl: string): { 
    success: boolean; 
    xpEarned: number; 
    creatorCreditEarned: number;
    creatorModeUnlocked: boolean;
  } {
    const challenge = this.getChallengeById(challengeId);
    if (!challenge) throw new Error('Challenge not found');

    if (challenge.activeCount > 0) {
      challenge.activeCount -= 1;
    }
    challenge.completedCount += 1;

    if (this.activeChallengeId === challengeId) {
      this.activeChallengeId = null;
    }

    // Record high-signal verified completion event (+15 signal)
    preferenceProfileService.recordEvent(this.user, {
      challengeId,
      type: 'challenge_completed',
      category: challenge.category,
      platform: challenge.platform,
      difficulty: challenge.difficulty
    });

    const multiplier = this.getStreakMultiplier();
    const baseXp = 100;
    const xpEarned = Math.round(baseXp * multiplier);
    const creatorCreditEarned = 1;

    this.user.completedChallengesCount += 1;
    this.user.creatorCredits += creatorCreditEarned;
    this.user.creatorUnlocked = true;

    // Recalculate creator score (boosted upon successful completion)
    this.user.creatorScore = Math.min(100, Math.max(80, Math.round(
      (this.user.completedChallengesCount * 0.4) + 
      (this.user.createdChallengesCount * 1.8) + 
      (this.user.streakDays * 2)
    )));

    this.addXp(xpEarned);

    const existingUc = this.userChallenges.find(uc => uc.challengeId === challengeId && uc.status !== 'verified');
    if (existingUc) {
      existingUc.status = 'verified';
      existingUc.completedAt = new Date().toISOString();
      existingUc.submittedUrl = submittedUrl;
      existingUc.verificationStatus = 'verified';
      existingUc.progressStage = 'verified';
      if (!existingUc.progressTimestamps) {
        existingUc.progressTimestamps = { accepted: existingUc.acceptedAt };
      }
      existingUc.progressTimestamps.verified = new Date().toISOString();
    }

    // Determine proof platform from URL if challenge is universal
    const analyzed = analyzeSocialUrl(submittedUrl);
    const proofPlatform = challenge.platform === 'universal'
      ? (analyzed.isSupported ? analyzed.platform : 'other')
      : challenge.platform;

    // Add user's submission to Community Proof Feed!
    const newProof: CommunityProof = {
      id: `proof_${crypto.randomUUID()}`,
      challengeId,
      challengeTitle: challenge.title,
      platform: proofPlatform,
      contentType: toContentType(analyzed.contentType, challenge.contentType),
      authorHandle: `@${this.user.username}`,
      authorName: this.user.displayName,
      authorAvatar: this.user.avatar,
      submittedUrl,
      // No media is fetched, so there is no real preview image to show (D19).
      mediaPreviewUrl: undefined,
      caption: `Submitted proof for "${challenge.title.slice(0, 30)}..." 🎉`,
      timestamp: new Date().toISOString(),
      likesCount: 0,
      fireCount: 0,
      // Self-attested in this build: the link was accepted, not independently verified.
      isVerified: false,
      confidenceScore: 0,
      hasLiked: false,
      hasFired: false
    };
    this.communityProofs.unshift(newProof);

    this.addActivity({
      id: `act_${crypto.randomUUID()}`,
      type: 'complete',
      title: `Verified & Completed: "${challenge.title.slice(0, 40)}..."`,
      description: `Earned +${xpEarned} Social XP (${multiplier}x Multiplier) and +1 Creator Credit 💎`,
      timestamp: 'Just now',
      icon: '🎉',
      xpReward: xpEarned,
      challengeId
    });

    this.addNotification({
      type: 'completion',
      title: '🎉 Challenge Verified!',
      message: `Earned +${xpEarned} XP (${multiplier}x streak multiplier) and +1 Creator Credit!`,
      icon: '💎',
      actionView: 'showcase'
    });

    this.saveToStorage();

    return {
      success: true,
      xpEarned,
      creatorCreditEarned,
      creatorModeUnlocked: true
    };
  }

  public updateChallengeProgress(challengeId: string, stage: ChallengeProgressStage): UserChallenge | null {
    let uc = this.userChallenges.find(item => item.challengeId === challengeId && item.status !== 'verified');
    if (!uc) {
      if (this.activeChallengeId === challengeId) {
        uc = {
          id: `uc_${crypto.randomUUID()}`,
          userId: this.user.id,
          challengeId,
          status: stage === 'verified' ? 'verified' : 'in_progress',
          acceptedAt: new Date().toISOString(),
          verificationStatus: stage === 'verifying' ? 'validating_url' : 'idle',
          progressStage: stage,
          progressTimestamps: {
            accepted: new Date().toISOString(),
            [stage]: new Date().toISOString()
          }
        };
        this.userChallenges.push(uc);
        this.saveToStorage();
        return uc;
      }
      return null;
    }

    uc.progressStage = stage;
    if (!uc.progressTimestamps) {
      uc.progressTimestamps = { accepted: uc.acceptedAt };
    }
    uc.progressTimestamps[stage] = new Date().toISOString();
    
    if (stage === 'verifying') {
      uc.verificationStatus = 'validating_url';
    } else if (stage === 'verified') {
      uc.status = 'verified';
      uc.completedAt = new Date().toISOString();
      uc.verificationStatus = 'verified';
    }
    
    this.saveToStorage();
    return uc;
  }

  public getUserChallenges(): UserChallenge[] {
    return this.userChallenges;
  }

  public getUserChallenge(challengeId: string): UserChallenge | undefined {
    return this.userChallenges.find(uc => uc.challengeId === challengeId && uc.status !== 'verified') ||
      this.userChallenges.find(uc => uc.challengeId === challengeId);
  }

  public getSubmittedUrls(): string[] {
    return this.userChallenges
      .map(uc => uc.submittedUrl)
      .filter((url): url is string => !!url && url.trim().length > 0);
  }

  public createChallenge(data: {
    title: string;
    description: string;
    platform: SocialPlatform;
    category: Challenge['category'];
    difficulty?: Challenge['difficulty'];
    estimatedTime?: string;
    isAiGenerated?: boolean;
    instructions?: string[];
  }): { success: boolean; challenge: Challenge } {
    const isGenesis = this.isGenesisMode();

    if (!isGenesis) {
      if (this.user.completedChallengesCount < 1) {
        throw new Error('Creator Terms: You must complete at least 1 community challenge before creating your own.');
      }
      if (this.user.creatorCredits <= 0) {
        throw new Error('You need at least 1 Creator Credit to publish a challenge. Complete a challenge to earn credits!');
      }
      this.user.creatorCredits = Math.max(0, this.user.creatorCredits - 1);
    } else {
      // Genesis founding mode: ensure creator privileges are active to seed initial challenges
      this.user.creatorUnlocked = true;
      if (this.user.creatorCredits > 0) {
        this.user.creatorCredits = Math.max(0, this.user.creatorCredits - 1);
      }
    }

    this.user.createdChallengesCount += 1;

    const newChallenge: Challenge = {
      id: `ch_${crypto.randomUUID()}`,
      title: data.title,
      description: data.description || 'Complete this challenge and share your link to verify!',
      platform: data.platform,
      contentType: 'post',
      category: data.category,
      difficulty: data.difficulty || 'easy',
      estimatedTime: data.estimatedTime || '5 min',
      creatorId: this.user.id,
      creatorName: this.user.displayName,
      creatorHandle: `@${this.user.username}`,
      creatorAvatar: this.user.avatar,
      status: 'published',
      acceptedCount: 0,
      activeCount: 0,
      completedCount: 0,
      dumpedCount: 0,
      createdAt: new Date().toISOString(),
      isAiGenerated: data.isAiGenerated || false,
      instructions: data.instructions || [
        'Choose any social platform of your choice',
        data.title,
        'Copy the published URL and submit here to verify'
      ]
    };

    this.challenges.unshift(newChallenge);

    this.addActivity({
      id: `act_${crypto.randomUUID()}`,
      type: 'create',
      title: `Created new challenge: "${newChallenge.title.slice(0, 40)}..."`,
      description: `Now in orbit on SocialOP for everyone! 🚀`,
      timestamp: 'Just now',
      icon: '✨',
      challengeId: newChallenge.id
    });

    this.addNotification({
      type: 'trending',
      title: '🚀 Your challenge is live!',
      message: `"${newChallenge.title.slice(0, 40)}..." has been published to the community feed.`,
      icon: '✨',
      actionView: 'my-challenges'
    });

    this.saveToStorage();
    return { success: true, challenge: newChallenge };
  }

  public reportChallenge(challengeId: string, reason: ReportReason, details?: string): { success: boolean } {
    const reportRecord: ReportRecord = {
      id: `rep_${crypto.randomUUID()}`,
      challengeId,
      userId: this.user.id,
      reason,
      details,
      createdAt: new Date().toISOString()
    };

    this.reports.push(reportRecord);

    this.addNotification({
      type: 'milestone',
      title: 'Report Received 🛡️',
      message: 'Thank you for keeping SocialOP safe. Our moderation team will review this challenge within 24 hours.',
      icon: '🛡️',
      actionView: 'home'
    });

    this.saveToStorage();
    return { success: true };
  }

  public reportUser(reportedUserId: string, reason: UserReportReason, details?: string): { success: boolean } {
    const userReport: UserReportRecord = {
      id: `urep_${crypto.randomUUID()}`,
      reportedUserId,
      reportedByUserId: this.user.id,
      reason,
      details,
      createdAt: new Date().toISOString()
    };

    this.userReports.push(userReport);

    this.addNotification({
      type: 'milestone',
      title: 'User Report Received 🛡️',
      message: 'Thank you for reporting. Our safety team is investigating the reported account.',
      icon: '🛡️',
      actionView: 'home'
    });

    this.saveToStorage();
    return { success: true };
  }

  public blockUser(userId: string, handle?: string, displayName?: string, avatar?: string): BlockedUserRecord {
    const existing = this.blockedUsers.find(b => b.userId === userId);
    if (existing) return existing;

    const record: BlockedUserRecord = {
      id: `blk_${crypto.randomUUID()}`,
      userId,
      handle: handle ? (handle.startsWith('@') ? handle : `@${handle}`) : `@user_${userId.slice(-4)}`,
      displayName: displayName || handle || 'Blocked User',
      avatar,
      blockedAt: new Date().toISOString()
    };

    this.blockedUsers.push(record);

    // If active challenge is created by blocked user, dump/clear it
    const active = this.getActiveChallenge();
    if (active && active.creatorId === userId) {
      this.dumpChallenge(active.id, 'Other');
    }

    this.saveToStorage();
    return record;
  }

  public unblockUser(userId: string): boolean {
    const initialLen = this.blockedUsers.length;
    this.blockedUsers = this.blockedUsers.filter(b => b.userId !== userId);
    if (this.blockedUsers.length !== initialLen) {
      this.saveToStorage();
      return true;
    }
    return false;
  }

  public isUserBlocked(userId?: string): boolean {
    if (!userId) return false;
    return this.blockedUsers.some(b => b.userId === userId || b.handle.toLowerCase() === userId.toLowerCase());
  }

  public getBlockedUsers(): BlockedUserRecord[] {
    return this.blockedUsers;
  }

  public deleteAccount(): void {
    Object.values(STORAGE_KEYS).forEach(k => removeKey(k));
    this.user = { ...INITIAL_USER, isGuest: true };
    this.challenges = [...INITIAL_CHALLENGES];
    this.userChallenges = [];
    this.dumpHistory = [];
    this.reports = [];
    this.userReports = [];
    this.blockedUsers = [];
    this.achievements = [...INITIAL_ACHIEVEMENTS];
    this.activities = [];
    this.communityProofs = [...INITIAL_COMMUNITY_PROOFS];
    this.notifications = [];
    this.activeChallengeId = null;
    this.saveToStorage();
  }

  public getChallengeAnalytics(challengeId: string): ChallengeAnalytics {
    const challenge = this.getChallengeById(challengeId);
    if (!challenge) {
      return {
        challengeId,
        totalAccepted: 0,
        doingNow: 0,
        totalCompleted: 0,
        totalDumped: 0,
        completionRatePercent: 0,
        dumpRatePercent: 0,
        velocityScore: 0,
        dumpReasonsBreakdown: {}
      };
    }

    const totalActions = challenge.completedCount + challenge.dumpedCount;
    // With no completions or dumps yet, the true rate is 0 — not a fabricated
    // 75/25 split (register D20).
    const completionRatePercent = totalActions > 0 ? Math.round((challenge.completedCount / totalActions) * 100) : 0;
    const dumpRatePercent = totalActions > 0 ? Math.round((challenge.dumpedCount / totalActions) * 100) : 0;
    const velocityScore = Math.round((challenge.acceptedCount * 1.2) + (challenge.activeCount * 2.5));

    // Calculate dump reasons for this challenge
    const relevantDumps = this.dumpHistory.filter(d => d.challengeId === challengeId);
    const dumpReasonsBreakdown: Record<string, number> = {};
    relevantDumps.forEach(d => {
      const reason = d.reason || 'Other';
      dumpReasonsBreakdown[reason] = (dumpReasonsBreakdown[reason] || 0) + 1;
    });

    return {
      challengeId,
      totalAccepted: challenge.acceptedCount,
      doingNow: challenge.activeCount,
      totalCompleted: challenge.completedCount,
      totalDumped: challenge.dumpedCount,
      completionRatePercent,
      dumpRatePercent,
      velocityScore,
      dumpReasonsBreakdown
    };
  }

  public getMyChallenges(): Challenge[] {
    return this.challenges.filter(c => c.creatorId === this.user.id);
  }

  public getTrendingChallenges(): Challenge[] {
    return [...this.challenges]
      .filter(c => !this.isUserBlocked(c.creatorId))
      .sort((a, b) => (b.acceptedCount + b.completedCount * 1.5) - (a.acceptedCount + a.completedCount * 1.5))
      .slice(0, 10);
  }

  public isGenesisMode(): boolean {
    return this.challenges.length === 0 || (this.user.createdChallengesCount > 0 && this.challenges.every(c => c.creatorId === this.user.id));
  }

  public getChallengesCount(): number {
    return this.challenges.length;
  }

  public getAllChallenges(): Challenge[] {
    // Return a cached, stable array reference until the next persisted mutation
    // (C14). Without this, every call produced a fresh array, so useMemo hooks
    // keyed on the result recomputed on every render and `user` had to be added
    // as a proxy dependency.
    if (this.allChallengesCache !== null && this.allChallengesCacheVersion === this.dataVersion) {
      return this.allChallengesCache;
    }
    const filtered = this.challenges.filter(c => !this.isUserBlocked(c.creatorId));
    this.allChallengesCache = filtered;
    this.allChallengesCacheVersion = this.dataVersion;
    return filtered;
  }

  public getUser(): User {
    return this.user;
  }

  public getAchievements(): Achievement[] {
    return this.achievements;
  }

  public getActivities(): ActivityEvent[] {
    return this.activities;
  }

  public resetDatabase(): void {
    localStorage.clear();
    this.user = { ...INITIAL_USER };
    this.challenges = [...INITIAL_CHALLENGES];
    this.userChallenges = [];
    this.activities = [...INITIAL_ACTIVITIES];
    this.communityProofs = [...INITIAL_COMMUNITY_PROOFS];
    this.notifications = [...INITIAL_NOTIFICATIONS];
    this.activeChallengeId = null;
    this.saveToStorage();
  }

  /** Derived stats for trophy checks that need more than the User object. */
  public getTrophyStats(): {
    distinctCategoriesCompleted: number;
    distinctPlatformsCompleted: number;
    maxCreatedChallengeAccepts: number;
    totalProofCheers: number;
  } {
    const categories = new Set<string>();
    const platforms = new Set<string>();
    this.userChallenges
      .filter(uc => uc.status === 'verified')
      .forEach(uc => {
        const ch = this.getChallengeById(uc.challengeId);
        if (ch) {
          categories.add(ch.category);
          platforms.add(ch.platform);
        }
      });

    const maxCreatedChallengeAccepts = this.challenges
      .filter(c => c.creatorId === this.user.id)
      .reduce((max, c) => Math.max(max, c.acceptedCount), 0);

    // Cheers (fire) across the user's own proofs.
    const myHandle = `@${this.user.username}`;
    const totalProofCheers = this.communityProofs
      .filter(p => p.authorHandle === myHandle || p.authorName === this.user.displayName)
      .reduce((sum, p) => sum + (p.fireCount || 0), 0);

    return {
      distinctCategoriesCompleted: categories.size,
      distinctPlatformsCompleted: platforms.size,
      maxCreatedChallengeAccepts,
      totalProofCheers
    };
  }

  /** Derived stats for achievement checks that need more than the User object. */
  private computeAchievementStats(): { distinctPlatformsCompleted: number; maxCreatedChallengeCompletions: number } {
    // Distinct platforms the user completed challenges on (ach_06), resolved via
    // each verified user-challenge's challenge.
    const platforms = new Set<string>();
    this.userChallenges
      .filter(uc => uc.status === 'verified')
      .forEach(uc => {
        const ch = this.getChallengeById(uc.challengeId);
        if (ch) platforms.add(ch.platform);
      });

    // Highest completion count among the user's own created challenges (ach_07).
    const maxCreatedChallengeCompletions = this.challenges
      .filter(c => c.creatorId === this.user.id)
      .reduce((max, c) => Math.max(max, c.completedCount), 0);

    return {
      distinctPlatformsCompleted: platforms.size,
      maxCreatedChallengeCompletions
    };
  }

  public addXp(amount: number) {
    this.user.xp += amount;
    const levelInfo = calculateLevel(this.user.xp);
    
    if (levelInfo.level > this.user.level) {
      this.user.level = levelInfo.level;
      this.addActivity({
        id: `act_${crypto.randomUUID()}`,
        type: 'level_up',
        title: `Leveled up to ${levelInfo.title}! 🎉`,
        description: `Social status boosted! Keep going!`,
        timestamp: 'Just now',
        icon: '⭐'
      });
      this.addNotification({
        type: 'milestone',
        title: `⭐ Leveled up to Level ${levelInfo.level}!`,
        message: `You unlocked the ${levelInfo.title} status and special badges!`,
        icon: '⭐',
        actionView: 'profile'
      });
    }
    
    this.user.nextLevelXp = levelInfo.nextLevelXp;

    const { updatedAchievements, newlyUnlocked } = checkAchievements(this.user, this.achievements, this.computeAchievementStats());
    this.achievements = updatedAchievements;

    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach(ach => {
        this.addActivity({
          id: `act_${crypto.randomUUID()}`,
          type: 'milestone',
          title: `Unlocked Achievement: ${ach.title} ${ach.icon}`,
          description: ach.description,
          timestamp: 'Just now',
          icon: ach.icon,
          xpReward: ach.rewardXp
        });
        this.addNotification({
          type: 'milestone',
          title: `🏆 Unlocked: ${ach.title} ${ach.icon}`,
          message: `${ach.description} • +${ach.rewardXp} XP Bounty`,
          icon: ach.icon,
          actionView: 'profile'
        });
      });
    }

    this.saveToStorage();
  }

  public addActivity(event: ActivityEvent) {
    // Always stamp a real ISO timestamp so the feed can render accurate
    // relative time (via formatRelativeTime) rather than a frozen literal
    // like "Just now" that never updates (Phase 9). Any timestamp the caller
    // supplied is intentionally overridden.
    this.activities.unshift({ ...event, timestamp: new Date().toISOString() });
    if (this.activities.length > 30) this.activities.pop();
    this.saveToStorage();
  }

  public resetAllData() {
    this.challenges = INITIAL_CHALLENGES;
    this.user = { ...INITIAL_USER };
    this.achievements = INITIAL_ACHIEVEMENTS;
    this.activities = INITIAL_ACTIVITIES;
    this.communityProofs = INITIAL_COMMUNITY_PROOFS;
    this.notifications = INITIAL_NOTIFICATIONS;
    this.activeChallengeId = null;
    this.dumpHistory = [];
    this.reports = [];
    this.userChallenges = [];
    this.saveToStorage();

    [
      'socialop_user_preference_profile_v1',
      'socialop_interaction_events_v1',
      'socialop_squads_v2',
      'socialop_user_squad_v2',
      'socialop_duels_v2',
      'socialop_comments_v2',
      'socialop_daily_quests_v2'
    ].forEach(k => removeKey(k));
  }

  public searchChallenges(query: string): Challenge[] {
    const q = (query || '').trim().toLowerCase();
    if (!q) return [];

    const available = this.getAllChallenges();
    const tokens = q.split(/\s+/).filter(Boolean);

    const scored = available.map(challenge => {
      const title = (challenge.title || '').toLowerCase();
      const desc = (challenge.description || '').toLowerCase();
      const cat = (challenge.category || '').toLowerCase();
      const platform = (challenge.platform || '').toLowerCase();
      const creator = (challenge.creatorHandle || '').toLowerCase() + ' ' + (challenge.creatorName || '').toLowerCase();
      const instructions = (challenge.instructions || []).join(' ').toLowerCase();

      let score = 0;

      if (title.includes(q)) score += 50;
      if (cat === q || `#${cat}` === q) score += 40;
      if (desc.includes(q)) score += 20;
      if (creator.includes(q)) score += 30;
      if (platform === q) score += 25;

      tokens.forEach(tok => {
        if (title.includes(tok)) score += 15;
        if (cat.includes(tok)) score += 10;
        if (desc.includes(tok)) score += 5;
        if (creator.includes(tok)) score += 10;
        if (instructions.includes(tok)) score += 3;
      });

      return { challenge, score };
    });

    return scored
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.challenge);
  }

  public getSearchSuggestions(query: string): string[] {
    const q = (query || '').trim().toLowerCase();
    const suggestions = new Set<string>();

    const categories = ['creative', 'fun', 'social', 'fitness', 'wildcard'];
    categories.forEach(c => {
      if (!q || c.includes(q)) suggestions.add(`#${c}`);
    });

    if (q) {
      this.getAllChallenges().forEach(c => {
        if (c.title.toLowerCase().includes(q)) {
          suggestions.add(c.title);
        }
      });
    } else {
      suggestions.add('TikTok Viral');
      suggestions.add('60-Second Challenge');
      suggestions.add('Instagram Reel');
      suggestions.add('Fitness & Motion');
      suggestions.add('Comedy POV');
    }

    return Array.from(suggestions).slice(0, 8);
  }
}

export const challengeService = new ChallengeService();
