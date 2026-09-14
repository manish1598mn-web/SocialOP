import type { 
  LeaderboardCategory, 
  LeaderboardTimeframe, 
  LeaderboardEntry, 
  DailyQuest, 
  User 
} from '../types';
import { challengeService } from './challengeService';

const STORAGE_KEY_QUESTS = 'socialop_daily_quests_v2';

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
    actionView: 'trending'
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

class LeaderboardService {
  private claimedQuestIds: Set<string> = new Set();

  constructor() {
    try {
      localStorage.removeItem('socialop_daily_quests_v1');
      localStorage.removeItem('chally_daily_quests_v1');
      const saved = localStorage.getItem(STORAGE_KEY_QUESTS);
      if (saved) {
        this.claimedQuestIds = new Set(JSON.parse(saved));
      }
    } catch {
      this.claimedQuestIds = new Set();
    }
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
    let userMetricLabel = 'Orbit XP';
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

  public getDailyQuests(): DailyQuest[] {
    return INITIAL_QUESTS.map(q => ({
      ...q,
      isClaimed: this.claimedQuestIds.has(q.id)
    }));
  }

  public claimQuestReward(questId: string, _currentUser?: User): { success: boolean; xpEarned: number } {
    const quest = INITIAL_QUESTS.find(q => q.id === questId);
    if (!quest) return { success: false, xpEarned: 0 };

    if (this.claimedQuestIds.has(questId)) {
      return { success: false, xpEarned: 0 };
    }

    if (quest.progress < quest.maxProgress) {
      return { success: false, xpEarned: 0 };
    }

    this.claimedQuestIds.add(questId);
    try {
      localStorage.setItem(STORAGE_KEY_QUESTS, JSON.stringify(Array.from(this.claimedQuestIds)));
    } catch {}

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
