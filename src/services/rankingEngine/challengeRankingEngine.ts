import type { Challenge, ChallengeCategory, User, UserChallenge } from '../../types';
import { preferenceProfileService } from './preferenceProfileService';
import { qualityScoreService } from './qualityScoreService';
import type {
  RankedChallenge,
  RankingPipelineOptions,
  RecommendationBucket
} from './types';

// Adjacent category graph for the 20% adjacent recommendation slot
const ADJACENT_CATEGORIES: Record<ChallengeCategory, ChallengeCategory[]> = {
  fun: ['friends', 'conversation', 'social'],
  friends: ['fun', 'social', 'conversation'],
  social: ['friends', 'conversation', 'fun'],
  creative: ['photo', 'video', 'trending'],
  photo: ['creative', 'video'],
  video: ['creative', 'photo', 'trending'],
  conversation: ['friends', 'social', 'fun'],
  random: ['creative', 'fun', 'trending'],
  trending: ['video', 'fun', 'creative']
};

class ChallengeRankingEngine {
  /**
   * Stage 4: Computes Personal Match score (0.0 to 1.0) between user preference profile and a challenge.
   */
  public computePersonalMatch(user: User, challenge: Challenge): number {
    const profile = preferenceProfileService.getProfile(user);

    // 1. Style Affinity (45%)
    const styleAffinity = profile.creatorStyles[challenge.category] ?? 0.5;

    // 2. Platform Affinity (25%)
    const platformAffinity = profile.platforms[challenge.platform] ?? 0.5;

    // 3. Difficulty Affinity (15%)
    const diff = challenge.difficulty || 'medium';
    const diffAffinity = profile.difficulty[diff] ?? 0.5;

    // 4. Time Context Fit (15%). Non-overlapping hour bands (A45), with a real
    // weekend check for the "more capacity for longer challenges" case.
    const estimatedMinutes = this.parseEstimatedMinutes(challenge);
    const nowDate = new Date();
    const currentHour = nowDate.getHours();
    const isWeekend = nowDate.getDay() === 0 || nowDate.getDay() === 6;
    let timeFit: number;

    if (currentHour >= 22 || currentHour < 5) {
      // Late night: prefer quick challenges.
      timeFit = estimatedMinutes <= 7 ? 0.95 : estimatedMinutes <= 15 ? 0.6 : 0.25;
    } else if (currentHour >= 5 && currentHour < 12) {
      // Morning: moderate capacity, favour short-to-standard.
      timeFit = estimatedMinutes <= 15 ? 0.8 : 0.5;
    } else if (currentHour >= 12 && currentHour < 18) {
      // Afternoon: standard 15-min sweet spot.
      timeFit = estimatedMinutes <= 20 ? 0.85 : 0.6;
    } else {
      // Evening (18:00–21:59): weekends leave more room for longer challenges.
      timeFit = isWeekend
        ? (estimatedMinutes <= 30 ? 0.85 : 0.7)
        : Math.max(0.3, profile.preferredTime.standard_15m ?? 0.6);
    }

    const personalMatch =
      styleAffinity * 0.45 +
      platformAffinity * 0.25 +
      diffAffinity * 0.15 +
      timeFit * 0.15;

    return Math.min(0.99, Math.max(0.1, personalMatch));
  }

  private parseEstimatedMinutes(challenge: Challenge): number {
    if (challenge.estimatedTime) {
      const match = challenge.estimatedTime.match(/\d+/);
      if (match) return parseInt(match[0], 10);
    }
    if (challenge.difficulty === 'easy') return 5;
    if (challenge.difficulty === 'medium') return 15;
    return 30;
  }

  /**
   * The Full 8-Stage Challenge Ranking Pipeline.
   */
  public rankChallenges(
    allChallenges: Challenge[],
    user: User,
    userChallenges: UserChallenge[],
    activeChallengeId: string | null,
    options: RankingPipelineOptions = {}
  ): RankedChallenge[] {
    const profile = preferenceProfileService.getProfile(user);
    const completedIds = new Set(
      userChallenges.filter(uc => uc.status === 'verified' || uc.status === 'submitted').map(uc => uc.challengeId)
    );

    // Filter recent dumps (dumped within last 15 minutes)
    const now = Date.now();
    const recentDumps = profile.recentDumpedIds.filter(d => {
      const dumpTime = new Date(d.timestamp).getTime();
      return now - dumpTime < 15 * 60 * 1000; // 15-minute window
    });
    const recentDumpedMap = new Map(recentDumps.map(d => [d.challengeId, d.timestamp]));

    // Stage 1 & 2: Safety & Eligibility Filters
    const eligibleChallenges = allChallenges.filter(c => {
      // Exclude paused, rejected, or draft challenges
      if (c.status === 'draft' || c.status === 'rejected' || c.status === 'paused') {
        return false;
      }
      // Exclude active challenge
      if (activeChallengeId && c.id === activeChallengeId) {
        return false;
      }
      // Exclude explicit excludeId
      if (options.excludeId && c.id === options.excludeId) {
        return false;
      }
      // Category filter (if applied by user)
      if (options.categoryFilter && options.categoryFilter !== 'all' && c.category !== options.categoryFilter) {
        return false;
      }
      // Platform filter (if applied by user)
      if (options.platformFilter && options.platformFilter !== 'all' && c.platform !== options.platformFilter) {
        return false;
      }
      return true;
    });

    // Stage 3, 4, 5: Scoring & Metric Calculations
    const scoredList: RankedChallenge[] = eligibleChallenges.map(challenge => {
      const metrics = qualityScoreService.getChallengeMetrics(challenge);
      const personalMatch = this.computePersonalMatch(user, challenge);

      // Score weights. NOTE (A44): the composite qualityScore already blends
      // completion/acceptance/share/remix, so it is NOT added as a separate
      // weight here — doing so double-counted those signals. We keep the
      // explicit per-signal weights and drop the composite from the sum.
      const personalMatchWeight = personalMatch * 25;
      const completionRateWeight = metrics.completionRate * 20;
      const shareRateWeight = metrics.shareRate * 15;
      const remixRateWeight = metrics.remixRate * 10;
      const growthRateWeight = metrics.growthVelocity * 10;
      const freshnessWeight = metrics.freshnessScore * 7;
      const popularityWeight = metrics.popularityScore * 5;

      let penalties = 0;
      // 1. Recent Dump Penalty (Severe penalty if dumped in last 15m)
      if (recentDumpedMap.has(challenge.id)) {
        penalties += 45;
      }
      // 2. Dumped category penalty if dumped repeatedly recently
      const dumpsInSameCategory = recentDumps.filter(d => d.category === challenge.category).length;
      if (dumpsInSameCategory >= 2) {
        penalties += 12 * dumpsInSameCategory;
      }
      // 3. Completed challenge penalty (encourage exploring uncompleted missions)
      if (completedIds.has(challenge.id)) {
        penalties += 18;
      }

      const rawScore =
        personalMatchWeight +
        completionRateWeight +
        shareRateWeight +
        remixRateWeight +
        growthRateWeight +
        freshnessWeight +
        popularityWeight -
        penalties;

      const finalScore = Math.min(99, Math.max(20, Math.round(rawScore)));

      // Determine match badge & explainable human-readable reason
      let matchBadge = '70% Match ✨';
      let matchReason = `Tailored to your #${challenge.category} interest`;
      const bucket: RecommendationBucket = 'personalized';

      if (finalScore >= 88) {
        matchBadge = `${finalScore}% Vibe Match 🔥`;
        matchReason = `High affinity for #${challenge.category} on ${challenge.platform.toUpperCase()} (${challenge.difficulty || 'medium'})`;
      } else if (metrics.growthVelocity > 0.8) {
        matchBadge = 'Surging Velocity ⚡';
        matchReason = 'Spike in verified creator submissions across the Orbit';
      } else if (metrics.freshnessScore >= 0.8) {
        matchBadge = 'Fresh Bounty 🌟';
        matchReason = 'Newly published mission with boosted first-mover rewards';
      } else if (completedIds.has(challenge.id)) {
        matchBadge = 'Run It Back 🔄';
        matchReason = 'Challenge you completed before — drop a new viral variant';
      }

      return {
        challenge,
        finalScore,
        personalMatch,
        qualityScore: metrics.qualityScore,
        trendingScore: metrics.growthVelocity,
        bucket,
        matchReason,
        matchBadge,
        scoreBreakdown: {
          personalMatchWeight,
          completionRateWeight,
          shareRateWeight,
          remixRateWeight,
          growthRateWeight,
          qualityScoreWeight: 0,
          freshnessWeight,
          popularityWeight,
          penalties,
          explorationBonus: 0
        }
      };
    });

    // Stage 6: 70/20/10 Model Allocation & Exploration Injection
    // Sort base pool by finalScore descending
    scoredList.sort((a, b) => b.finalScore - a.finalScore);

    // Identify user's top categories
    const sortedStyles = Object.entries(profile.creatorStyles)
      .sort(([, a], [, b]) => b - a)
      .map(([cat]) => cat as ChallengeCategory);
    const topCategory = sortedStyles[0] || 'fun';
    const adjacentCategories = new Set(ADJACENT_CATEGORIES[topCategory] || []);

    const personalizedPool: RankedChallenge[] = [];
    const adjacentPool: RankedChallenge[] = [];
    const explorationPool: RankedChallenge[] = [];

    scoredList.forEach(item => {
      if (item.challenge.category === topCategory || sortedStyles.slice(0, 3).includes(item.challenge.category)) {
        item.bucket = 'personalized';
        personalizedPool.push(item);
      } else if (adjacentCategories.has(item.challenge.category)) {
        item.bucket = 'adjacent';
        item.matchBadge = 'Adjacent Vibe ✨';
        item.matchReason = `Related to your interest in #${topCategory}`;
        adjacentPool.push(item);
      } else {
        item.bucket = 'exploration';
        item.scoreBreakdown.explorationBonus = 12;
        item.finalScore = Math.min(99, item.finalScore + 12);
        item.matchBadge = 'Exploration Pick 🎲';
        item.matchReason = `Discover new vibes outside your usual #${topCategory} circle`;
        explorationPool.push(item);
      }
    });

    // The exploration bonus is applied after the initial sort, so re-sort that
    // pool by its boosted score to keep each pool internally ordered (A42).
    explorationPool.sort((a, b) => b.finalScore - a.finalScore);

    // Stage 7: Diversity Re-Ranking & Category Cooldown
    // Interleave 70% personalized, 20% adjacent, 10% exploration while enforcing
    // no more than 2 items of the same category in any 5-item window.
    const finalFeed: RankedChallenge[] = [];
    const targetCount = options.limit || Math.min(40, allChallenges.length);

    let pIdx = 0;
    let aIdx = 0;
    let eIdx = 0;

    const totalAvailable = personalizedPool.length + adjacentPool.length + explorationPool.length;

    while (finalFeed.length < targetCount && (pIdx + aIdx + eIdx) < totalAvailable) {
      const positionInCycle = finalFeed.length % 10;

      // Peek the next candidate for this slot WITHOUT consuming it yet, so a
      // cooldown swap never discards it (A41).
      let source: 'p' | 'a' | 'e' | null = null;
      if (positionInCycle === 9 && eIdx < explorationPool.length) source = 'e';
      else if ((positionInCycle === 3 || positionInCycle === 6) && aIdx < adjacentPool.length) source = 'a';
      else if (pIdx < personalizedPool.length) source = 'p';
      else if (aIdx < adjacentPool.length) source = 'a';
      else if (eIdx < explorationPool.length) source = 'e';
      if (!source) break;

      const peek = source === 'p' ? personalizedPool[pIdx]
        : source === 'a' ? adjacentPool[aIdx]
        : explorationPool[eIdx];

      // Category cooldown: max 2 of the same category in the last 5 items.
      const recentSlice = finalFeed.slice(-5);
      const sameCategoryCount = recentSlice.filter(i => i.challenge.category === peek.challenge.category).length;

      if (sameCategoryCount >= 2) {
        // Prefer a different-category item from another pool. Only consume the
        // one we actually push; the peeked candidate stays in place for later.
        if (aIdx < adjacentPool.length && adjacentPool[aIdx].challenge.category !== peek.challenge.category) {
          finalFeed.push(adjacentPool[aIdx++]);
          continue;
        }
        if (eIdx < explorationPool.length && explorationPool[eIdx].challenge.category !== peek.challenge.category) {
          finalFeed.push(explorationPool[eIdx++]);
          continue;
        }
        // No diverse alternative available — accept the peeked candidate.
      }

      // Consume the peeked candidate.
      if (source === 'p') pIdx++;
      else if (source === 'a') aIdx++;
      else eIdx++;
      finalFeed.push(peek);
    }

    return finalFeed;
  }

  /**
   * Hero Mode Challenge Selector for the Home Screen. Deterministic: returns the
   * top-ranked candidate. Freshness comes from real signals (dumps, completions,
   * recency) in rankChallenges, not from a random roll (A43).
   */
  public getNextHeroChallenge(
    allChallenges: Challenge[],
    user: User,
    userChallenges: UserChallenge[],
    activeChallengeId: string | null,
    excludeId?: string
  ): Challenge | undefined {
    if (!allChallenges || allChallenges.length === 0) return undefined;

    const ranked = this.rankChallenges(allChallenges, user, userChallenges, activeChallengeId, {
      excludeId,
      limit: 10,
      mode: 'hero_roll'
    });

    if (ranked.length > 0) {
      return ranked[0].challenge;
    }

    // Fallback if filters are strict
    const fallback = allChallenges.find(c => c.id !== excludeId && c.id !== activeChallengeId);
    return fallback || allChallenges[0];
  }
}

export const challengeRankingEngine = new ChallengeRankingEngine();
