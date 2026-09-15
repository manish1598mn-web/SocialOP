import type { 
  LeaderboardCategory, 
  LeaderboardTimeframe, 
  LeaderboardEntry, 
  DailyQuest, 
  User 
} from '../types';
import { challengeService } from './challengeService';
import { readJson, writeJson, removeKey, isObject } from './storage';

const STORAGE_KEY_QUESTS = 'socialop_daily_quests_v3';

/** Local calendar day key (YYYY-MM-DD) for daily quest reset. */
function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const MOCK_CHALLENGERS: Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>[] = [];

const MOCK_CREATORS: Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>[] = [];

const MOCK_STREAKS: Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>[] = [];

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
  private state: QuestState = { day: todayKey(), claimed: [], counters: {} };

  constructor() {
    removeKey('socialop_daily_quests_v1');
    removeKey('chally_daily_quests_v1');
    removeKey('socialop_daily_quests_v2'); // superseded shape (claimed-array only)
    const loaded = readJson<Partial<QuestState>>(STORAGE_KEY_QUESTS, isObject<Partial<QuestState>>(), {});
    this.state = {
      day: typeof loaded.day === 'string' ? loaded.day : todayKey(),
      claimed: Array.isArray(loaded.claimed) ? loaded.claimed : [],
      counters: (loaded.counters && typeof loaded.counters === 'object') ? loaded.counters as Record<string, number> : {},
    };
    this.rolloverIfNeeded();
  }

  /** Reset claims/counters when the calendar day changes (A37). */
  private rolloverIfNeeded() {
    const today = todayKey();
    if (this.state.day !== today) {
      this.state = { day: today, claimed: [], counters: {} };
      this.persist();
    }
  }

  private persist() {
    writeJson(STORAGE_KEY_QUESTS, this.state);
  }

  /** Increment a manual quest counter (share / reaction signals). */
  public recordQuestSignal(questId: string, amount = 1) {
    this.rolloverIfNeeded();
    this.state.counters[questId] = (this.state.counters[questId] || 0) + amount;
    this.persist();
  }

  public getLeaderboard(
    category: LeaderboardCategory,
    _timeframe: LeaderboardTimeframe,
    currentUser: User
  ): LeaderboardEntry[] {
    let pool: Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>[];

    if (category === 'creators') {
      pool = [...MOCK_CREATORS];
    } else if (category === 'streaks') {
      pool = [...MOCK_STREAKS];
    } else {
      pool = [...MOCK_CHALLENGERS];
    }

    // Determine current user metric based on category & timeframe
    let userMetric = currentUser.xp;
    let userMetricLabel = 'Social XP';
    let userBadge = `Level ${currentUser.level}`;

    if (category === 'creators') {
      userMetric = currentUser.creatorScore;
      userMetricLabel = 'Creator Score';
      userBadge = currentUser.creatorScore >= 90 ? '💎 Diamond Tier' : currentUser.creatorScore >= 75 ? '⭐ Gold Tier' : '🥈 Silver Tier';
    } else if (category === 'streaks') {
      userMetric = currentUser.streakDays;
      userMetricLabel = 'Day Streak';
      userBadge = currentUser.streakDays >= 14 ? '🔥 2.0x Multiplier' : currentUser.streakDays >= 7 ? '🔥 1.5x Multiplier' : '⚡ Active Streak';
    } else {
      userMetric = currentUser.xp;
    }

    const currentUserEntry: Omit<LeaderboardEntry, 'rank'> = {
      userId: currentUser.id,
      displayName: currentUser.displayName,
      username: currentUser.username,
      avatar: currentUser.avatar,
      level: currentUser.level,
      primaryMetric: userMetric,
      metricLabel: userMetricLabel,
      badge: userBadge,
      delta: 0,
      isCurrentUser: true
    };

    // Merge and sort
    const all = [...pool, currentUserEntry].sort((a, b) => b.primaryMetric - a.primaryMetric);

    // Assign 1-indexed ranks
    return all.map((entry, idx) => ({
      ...entry,
      rank: idx + 1
    }));
  }

  /** Real progress for a quest, derived from actual user activity (A35). */
  private progressFor(quest: DailyQuest): number {
    this.rolloverIfNeeded();
    if (quest.id === 'quest_01') {
      // Challenges accepted or completed today.
      const today = todayKey();
      const sameDay = (iso?: string) => {
        if (!iso) return false;
        const d = new Date(iso);
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` === today;
      };
      const count = challengeService.getUserChallenges()
        .filter(uc => sameDay(uc.acceptedAt) || sameDay(uc.completedAt))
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

    // Add XP directly to user through challengeService
    challengeService.addXp(quest.rewardXp);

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
