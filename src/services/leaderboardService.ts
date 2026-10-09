import type { 
  LeaderboardCategory, 
  LeaderboardTimeframe, 
  LeaderboardEntry, 
  DailyQuest, 
  User 
} from '../types';
import { challengeService } from './challengeService';
import { readJson, writeJson, removeKey, isObject } from './storage';
import { localDayKey, isSameLocalDay } from '../utils/localDay';
import { getPreference } from '../utils/preferences';

const STORAGE_KEY_QUESTS = 'socialop_daily_quests_v3';

/**
 * The fields a leaderboard row needs, from any source — a local `User` or a cloud
 * `profiles` row. Both the offline and cloud paths build these and then share
 * `rankEntries`, so the two cannot label or order the same user differently.
 */
export interface LeaderboardCandidate {
  userId: string;
  displayName: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  streakDays: number;
  creatorScore: number;
}

/**
 * Which metric ranks a category, and how its row is labelled. Single source of
 * truth shared by leaderboardService (offline) and cloudLeaderboardService.
 */
export function metricFor(
  category: LeaderboardCategory,
  c: LeaderboardCandidate
): { value: number; label: string; badge: string } {
  if (category === 'creators') {
    return {
      value: c.creatorScore,
      label: 'Creator Score',
      badge: c.creatorScore >= 90 ? '💎 Diamond Tier' : c.creatorScore >= 75 ? '⭐ Gold Tier' : '🥈 Silver Tier',
    };
  }
  if (category === 'streaks') {
    return {
      value: c.streakDays,
      label: 'Day Streak',
      badge: c.streakDays >= 14 ? '🔥 2.0x Multiplier' : c.streakDays >= 7 ? '🔥 1.5x Multiplier' : '⚡ Active Streak',
    };
  }
  return { value: c.xp, label: 'Social XP', badge: `Level ${c.level}` };
}

/**
 * Rank candidates into 1-indexed leaderboard entries.
 *
 * `delta` is deliberately left undefined: no rank-movement history is recorded
 * anywhere, and the table renders "—" for it rather than inventing a change.
 */
export function rankEntries(
  candidates: LeaderboardCandidate[],
  category: LeaderboardCategory,
  currentUserId: string | null
): LeaderboardEntry[] {
  return candidates
    .map((c) => {
      const { value, label, badge } = metricFor(category, c);
      return {
        rank: 0,
        userId: c.userId,
        displayName: c.displayName,
        username: c.username,
        avatar: c.avatar,
        level: c.level,
        primaryMetric: value,
        metricLabel: label,
        badge,
        isCurrentUser: currentUserId !== null && c.userId === currentUserId,
      };
    })
    .sort((a, b) => b.primaryMetric - a.primaryMetric)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}

/**
 * Whether the Settings "Stealth mode" preference hides this row from the board.
 *
 * Stealth mode's copy used to promise concealment from *other people's* leaderboards,
 * which this client cannot deliver: `profiles` is world-readable, the board other users
 * load is assembled server-side from it, and nothing here writes a visibility flag —
 * adding one would need a migration plus a column-level `GRANT`, since 20260922's grant
 * list is an allowlist. What it can do is hide your own row from the board you look at,
 * and the description now says that instead (§9).
 *
 * Exported and used by both the offline path below and `cloudLeaderboardService`, so the
 * two boards cannot disagree about whether you are on them. Only the current user's own
 * row can be hidden: this is a view setting about yourself, not moderation of others.
 */
export function isHiddenByStealth(candidateId: string, currentUserId: string | null): boolean {
  if (currentUserId === null || candidateId !== currentUserId) return false;
  return getPreference('stealthMode');
}

/** Map the local User onto a candidate. */
function toCandidate(u: User): LeaderboardCandidate {
  return {
    userId: u.id,
    displayName: u.displayName,
    username: u.username,
    avatar: u.avatar,
    level: u.level,
    xp: u.xp,
    streakDays: u.streakDays,
    creatorScore: u.creatorScore,
  };
}

/**
 * Offline demo pool. Deliberately empty: without a backend query there is no
 * source of other users, so offline the leaderboard shows only your own standing.
 * Filling these with invented people would be fabricating a ranking.
 */
const MOCK_CHALLENGERS: LeaderboardCandidate[] = [];

const MOCK_CREATORS: LeaderboardCandidate[] = [];

const MOCK_STREAKS: LeaderboardCandidate[] = [];

const INITIAL_QUESTS: DailyQuest[] = [
  {
    id: 'quest_01',
    title: 'Daily Social Discovery',
    description: 'Accept or complete 1 challenge on any social platform today',
    progress: 0,
    maxProgress: 1,
    rewardXp: 60,
    isClaimed: false,
    icon: '🎯',
    actionView: 'home'
  },
  {
    id: 'quest_02',
    title: 'Social Connector',
    description: 'Share a challenge or scan a friend\'s in-person QR code',
    progress: 0,
    maxProgress: 1,
    rewardXp: 45,
    isClaimed: false,
    icon: '🚀',
    actionView: 'discovery'
  },
  {
    id: 'quest_03',
    title: 'Community Cheerleader',
    description: 'Cheer or send fire reactions to 3 community proofs in the feed',
    progress: 0,
    maxProgress: 3,
    rewardXp: 35,
    isClaimed: false,
    icon: '🔥',
    actionView: 'activity'
  }
];

interface QuestState {
  day: string;
  claimed: string[];
  /** Manually-incremented progress counters (e.g. shares, reactions) keyed by quest id. */
  counters: Record<string, number>;
}

class LeaderboardService {
  private state: QuestState = { day: localDayKey(), claimed: [], counters: {} };
  /** Bumped by `persist()`; see `getDataVersion()`. */
  private dataVersion = 0;

  constructor() {
    removeKey('socialop_daily_quests_v1');
    removeKey('chally_daily_quests_v1');
    removeKey('socialop_daily_quests_v2'); // superseded shape (claimed-array only)
    const loaded = readJson<Partial<QuestState>>(STORAGE_KEY_QUESTS, isObject<Partial<QuestState>>(), {});
    this.state = {
      day: typeof loaded.day === 'string' ? loaded.day : localDayKey(),
      claimed: Array.isArray(loaded.claimed) ? loaded.claimed : [],
      counters: (loaded.counters && typeof loaded.counters === 'object') ? loaded.counters as Record<string, number> : {},
    };
    this.rolloverIfNeeded();
  }

  /** Reset claims/counters when the calendar day changes (A37). */
  private rolloverIfNeeded() {
    const today = localDayKey();
    if (this.state.day !== today) {
      this.state = { day: today, claimed: [], counters: {} };
      this.persist();
    }
  }

  private persist() {
    // Every persisted change bumps this, which is what makes it usable as a memo
    // dependency (D27). It mirrors `challengeService.getDataVersion()`, and it has to
    // exist separately: quest progress lives in this service's own storage key, so
    // `recordQuestSignal` never reaches `challengeService.saveToStorage()` and the
    // challenge service's version does not move when a quest advances.
    this.dataVersion++;
    writeJson(STORAGE_KEY_QUESTS, this.state);
  }

  /**
   * Monotonic counter, incremented on every persisted quest change.
   *
   * Consumers call it in the render body and use it as a `useMemo`/`useEffect`
   * dependency — the pattern §3 established for `challengeService.getDataVersion()`.
   */
  public getDataVersion(): number {
    return this.dataVersion;
  }

  /** Increment a manual quest counter (share / reaction signals). */
  public recordQuestSignal(questId: string, amount = 1) {
    this.rolloverIfNeeded();
    this.state.counters[questId] = (this.state.counters[questId] || 0) + amount;
    this.persist();
  }

  /**
   * Offline leaderboard: the demo pool (empty by design) plus the current user.
   *
   * `_timeframe` is unused and always has been — no per-period XP is recorded
   * anywhere, so weekly and all-time cannot differ. The view disables the toggle
   * rather than offering two tabs that silently return identical data.
   */
  public getLeaderboard(
    category: LeaderboardCategory,
    _timeframe: LeaderboardTimeframe,
    currentUser: User
  ): LeaderboardEntry[] {
    const pool =
      category === 'creators' ? MOCK_CREATORS
      : category === 'streaks' ? MOCK_STREAKS
      : MOCK_CHALLENGERS;

    return rankEntries([...pool, toCandidate(currentUser)], category, currentUser.id)
      .filter(entry => !isHiddenByStealth(entry.userId, currentUser.id));
  }

  /** Real progress for a quest, derived from actual user activity (A35). */
  private progressFor(quest: DailyQuest): number {
    this.rolloverIfNeeded();
    if (quest.id === 'quest_01') {
      // Challenges accepted or completed today. Both timestamps go through the shared
      // day comparison rather than an inline copy of it, so this and the streak-risk
      // alert cannot disagree about which completions count as today's (§9).
      const count = challengeService.getUserChallenges()
        .filter(uc => isSameLocalDay(uc.acceptedAt) || isSameLocalDay(uc.completedAt))
        .length;
      return Math.min(count, quest.maxProgress);
    }
    // quest_02 (share), quest_03 (reactions): manual counters incremented by the app.
    return Math.min(this.state.counters[quest.id] || 0, quest.maxProgress);
  }

  public getDailyQuests(): DailyQuest[] {
    this.rolloverIfNeeded();
    return INITIAL_QUESTS.map(q => ({
      ...q,
      progress: this.progressFor(q),
      isClaimed: this.state.claimed.includes(q.id)
    }));
  }

  public claimQuestReward(questId: string, _currentUser?: User): { success: boolean; xpEarned: number } {
    this.rolloverIfNeeded();
    const quest = INITIAL_QUESTS.find(q => q.id === questId);
    if (!quest) return { success: false, xpEarned: 0 };

    if (this.state.claimed.includes(questId)) {
      return { success: false, xpEarned: 0 };
    }

    // Gate on REAL progress, not the hardcoded 0 (A35).
    if (this.progressFor(quest) < quest.maxProgress) {
      return { success: false, xpEarned: 0 };
    }

    this.state.claimed.push(questId);
    this.persist();

    // Add XP directly to user through challengeService. The server re-derives the
    // amount from the quest id and is idempotent per (user, reason, ref), so a
    // re-claim cannot pay twice (H11).
    challengeService.addXp(quest.rewardXp, { reason: 'quest', ref: quest.id });

    // Add notification
    challengeService.addNotification({
      type: 'milestone',
      category: 'streak',
      title: `Quest Completed: ${quest.title}`,
      message: `Claimed +${quest.rewardXp} Social XP! Keep crushing your daily missions.`,
      icon: quest.icon,
      actionView: 'leaderboard',
      actionLabel: 'View Leaderboard'
    });

    return { success: true, xpEarned: quest.rewardXp };
  }

  public getResetTimeRemaining(): string {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const diffMs = tomorrow.getTime() - now.getTime();

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  }
}

export const leaderboardService = new LeaderboardService();
