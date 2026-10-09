import type { 
  User, 
  CreatorTierInfo, 
  WeeklyTrendDay, 
  CreatorOverviewData 
} from '../types';
import { challengeService } from './challengeService';

class CreatorAnalyticsService {
  public getCreatorTierInfo(user: User): CreatorTierInfo {
    // The real value, including a real 0. This read `user.creatorScore || 80`, which
    // silently promoted every falsy score — the SQL column's default, `INITIAL_USER`'s,
    // and the cloud mapper's — to a Gold-adjacent 80, leaving Bronze unreachable and
    // putting two different numbers on the same profile screen (§8.1). The `??` is for a
    // stored user from an older build that predates the field, not for a zero.
    const score = user.creatorScore ?? 0;

    if (score >= 98) {
      return {
        tier: 'legend',
        label: 'Legendary Creator',
        badgeEmoji: '👑',
        color: '#F59E0B',
        currentScore: score,
        minScore: 98,
        nextTierMinScore: 100,
        progressPercent: 100,
        benefits: [
          'Global #1 Featured Banner',
          'Unlimited AI Challenge Generation',
          'Verified Gold Crown badge on all cards',
          'Instant verification priority'
        ]
      };
    }

    if (score >= 90) {
      const minScore = 90;
      const nextTierMinScore = 98;
      const progressPercent = Math.round(((score - minScore) / (nextTierMinScore - minScore)) * 100);
      return {
        tier: 'diamond',
        label: 'Diamond Creator',
        badgeEmoji: '💎',
        color: '#06B6D4',
        currentScore: score,
        minScore,
        nextTierMinScore,
        progressPercent,
        benefits: [
          'Top 1% Creator Showcase badge',
          'Priority ranking in Discovery Reels feed',
          '5x Bonus Creator Credits per week',
          'Advanced participant breakdown'
        ]
      };
    }

    if (score >= 75) {
      const minScore = 75;
      const nextTierMinScore = 90;
      const progressPercent = Math.round(((score - minScore) / (nextTierMinScore - minScore)) * 100);
      return {
        tier: 'gold',
        label: 'Gold Creator',
        badgeEmoji: '🏆',
        color: '#EAB308',
        currentScore: score,
        minScore,
        nextTierMinScore,
        progressPercent,
        benefits: [
          'Featured in Trending Challenges feed',
          '2x Creator Credits on high-completion missions',
          'Custom platform stickers for instructions',
          'Audience completion velocity alerts'
        ]
      };
    }

    if (score >= 50) {
      const minScore = 50;
      const nextTierMinScore = 75;
      const progressPercent = Math.round(((score - minScore) / (nextTierMinScore - minScore)) * 100);
      return {
        tier: 'silver',
        label: 'Silver Creator',
        badgeEmoji: '🥈',
        color: '#94A3B8',
        currentScore: score,
        minScore,
        nextTierMinScore,
        progressPercent,
        benefits: [
          'Publish up to 5 concurrent challenges',
          'Access to Weekly Audience Trend chart',
          'Community proof spotlight eligibility'
        ]
      };
    }

    const minScore = 0;
    const nextTierMinScore = 50;
    const progressPercent = Math.round((score / nextTierMinScore) * 100);
    return {
      tier: 'bronze',
      label: 'Bronze Creator',
      badgeEmoji: '🥉',
      color: '#CD7F32',
      currentScore: score,
      minScore,
      nextTierMinScore,
      progressPercent,
      benefits: [
        'Publish your first social challenge',
        'Basic participant counts',
        'Earn credits when people finish'
      ]
    };
  }

  public getWeeklyTrend(): WeeklyTrendDay[] {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    
    // The app stores no per-day accept/complete timestamps, so a real daily
    // trend cannot be reconstructed. Rather than fabricate an identical rising
    // ramp for every creator (former behaviour), report zeros. When per-day
    // event data exists (Phase 5/6), populate this from real timestamps.
    return days.map((day, idx) => {
      const dateObj = new Date(today);
      dateObj.setDate(today.getDate() - (6 - idx));
      const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return {
        day,
        accepted: 0,
        completed: 0,
        date: dateStr
      };
    });
  }

  public getDumpReasonsBreakdown(): Record<string, number> {
    const challenges = challengeService.getMyChallenges();
    const result: Record<string, number> = {
      'Too difficult': 0,
      'Not interesting': 0,
      "Can't do it right now": 0,
      'Wrong platform': 0,
      'Not comfortable': 0,
      'Other': 0
    };

    if (challenges.length > 0) {
      challenges.forEach(c => {
        const analytics = challengeService.getChallengeAnalytics(c.id);
        Object.entries(analytics.dumpReasonsBreakdown).forEach(([k, v]) => {
          if (result[k] !== undefined) {
            result[k] += v;
          } else {
            result['Other'] += v;
          }
        });
      });
    }

    return result;
  }

  public getCreatorOverview(): CreatorOverviewData {
    const user = challengeService.getUser();
    const myChallenges = challengeService.getMyChallenges();

    const totalCreated = myChallenges.length || user.createdChallengesCount || 0;
    // The two figures `PerformanceSummaryGrid` used to hardcode ("↑ 100% active • Zero
    // flagged"), now computed from the same counters everything else on the dashboard
    // reads (§8.2).
    const publishedCount = myChallenges.filter(c => c.status === 'published').length;
    const flaggedCount = challengeService.getReportsAgainstMyChallenges();
    const totalAccepted = myChallenges.reduce((acc, c) => acc + c.acceptedCount, 0) || (user.totalParticipantsSum || 0);
    const totalCompleted = myChallenges.reduce((acc, c) => acc + c.completedCount, 0);
    const totalDumped = myChallenges.reduce((acc, c) => acc + c.dumpedCount, 0);
    const activeChallengers = myChallenges.reduce((acc, c) => acc + c.activeCount, 0);

    const totalActions = totalCompleted + totalDumped;
    const avgCompletionRate = totalActions > 0 
      ? Math.round((totalCompleted / totalActions) * 100) 
      : 0;

    // Reach = the number of people who actually accepted the creator's challenges.
    // No invented view/share multiplier (SocialOP does not measure impressions).
    const totalReach = totalAccepted;

    return {
      totalCreated,
      publishedCount,
      flaggedCount,
      totalAccepted,
      totalCompleted,
      totalDumped,
      activeChallengers,
      avgCompletionRate,
      creatorCredits: user.creatorCredits,
      totalReach,
      weeklyTrend: this.getWeeklyTrend(),
      tierInfo: this.getCreatorTierInfo(user),
      dumpReasonsBreakdown: this.getDumpReasonsBreakdown()
    };
  }

  public getCreatorProfileStats(user: User): {
    streakDays: number;
    completedCount: number;
    createdCount: number;
    totalParticipants: number;
    creatorScore: number;
    tierInfo: CreatorTierInfo;
    topStyles: Array<{ category: string; label: string; count: number; percentage: number; color: string }>;
  } {
    const myChallenges = challengeService.getMyChallenges();
    const userChallenges = challengeService.getUserChallenges();
    const allChallenges = challengeService.getAllChallenges();

    const streakDays = user.streakDays || 0;
    const completedCount = user.completedChallengesCount || userChallenges.filter(uc => uc.status === 'verified').length;
    const createdCount = myChallenges.length || user.createdChallengesCount || 0;
    const totalParticipants = myChallenges.reduce((acc, c) => acc + c.acceptedCount, 0) || (user.totalParticipantsSum || 0);
    const creatorScore = user.creatorScore ?? 0;
    const tierInfo = this.getCreatorTierInfo(user);

    // Calculate category breakdown using the REAL ChallengeCategory union.
    // (Former buckets 'fitness'/'wildcard' were not valid categories, so they
    // never received counts while five real categories were silently dropped.)
    const categoryCounts: Record<string, number> = {
      fun: 0,
      friends: 0,
      social: 0,
      creative: 0,
      photo: 0,
      video: 0,
      conversation: 0,
      random: 0,
      trending: 0
    };

    // Tally created
    myChallenges.forEach(c => {
      if (categoryCounts[c.category] !== undefined) {
        categoryCounts[c.category] += 2;
      }
    });

    // Tally participated/completed
    userChallenges.forEach(uc => {
      const match = allChallenges.find(c => c.id === uc.challengeId);
      if (match && categoryCounts[match.category] !== undefined) {
        categoryCounts[match.category] += 1;
      }
    });

    const categoryColors: Record<string, { label: string; color: string }> = {
      fun: { label: 'Fun & Comedy', color: '#FF4B8D' },
      friends: { label: 'Friends', color: '#F59E0B' },
      social: { label: 'Social & IRL', color: '#00B4D8' },
      creative: { label: 'Creative & Story', color: '#6D3DF5' },
      photo: { label: 'Photo', color: '#10B981' },
      video: { label: 'Video', color: '#EF4444' },
      conversation: { label: 'Conversation', color: '#8B5CF6' },
      random: { label: 'Random', color: '#14B8A6' },
      trending: { label: 'Trending', color: '#EC4899' }
    };

    const totalPoints = Object.values(categoryCounts).reduce((a, b) => a + b, 0) || 1;

    const topStyles = Object.entries(categoryCounts)
      .filter(([, count]) => count > 0)
      .map(([cat, count]) => ({
        category: cat,
        label: categoryColors[cat]?.label || cat,
        count,
        // True proportion — no artificial 8% floor, so slices sum to 100%.
        percentage: Math.round((count / totalPoints) * 100),
        color: categoryColors[cat]?.color || '#6D3DF5'
      }))
      .sort((a, b) => b.count - a.count);

    return {
      streakDays,
      completedCount,
      createdCount,
      totalParticipants,
      creatorScore,
      tierInfo,
      topStyles
    };
  }
}

export const creatorAnalyticsService = new CreatorAnalyticsService();
