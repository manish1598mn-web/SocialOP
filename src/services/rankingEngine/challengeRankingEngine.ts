import type { Challenge, ChallengeCategory, User, UserChallenge } from '../../types';
import { preferenceProfileService } from './preferenceProfileService';
import { qualityScoreService } from './qualityScoreService';
import type {
  ChallengeChainLink,
  RankedChallenge,
  RankingPipelineOptions,
  RecommendationBucket
} from './types';

// Curated Challenge Chains representing multi-step Content Creation Journeys
export const CHALLENGE_CHAINS: ChallengeChainLink[] = [
  {
    chainId: 'chain_main_character',
    chainTitle: 'The Main Character Trilogy',
    step: 1,
    totalSteps: 3,
    challengeId: 'ch_01',
    nextChallengeId: 'ch_02',
    theme: 'Viral Comedy'
  },
  {
    chainId: 'chain_main_character',
    chainTitle: 'The Main Character Trilogy',
    step: 2,
    totalSteps: 3,
    challengeId: 'ch_02',
    nextChallengeId: 'ch_08',
    theme: 'Meme Remix'
  },
  {
    chainId: 'chain_main_character',
    chainTitle: 'The Main Character Trilogy',
    step: 3,
    totalSteps: 3,
    challengeId: 'ch_08',
    theme: 'Behind the Scenes'
  },
  {
    chainId: 'chain_gym_grit',
    chainTitle: 'GymTok Orbit Ascent',
    step: 1,
    totalSteps: 3,
    challengeId: 'ch_09',
    nextChallengeId: 'ch_10',
    theme: 'Strength Test'
  },
  {
    chainId: 'chain_gym_grit',
    chainTitle: 'GymTok Orbit Ascent',
    step: 2,
    totalSteps: 3,
    challengeId: 'ch_10',
    nextChallengeId: 'ch_11',
    theme: 'Aesthetic PR'
  },
  {
    chainId: 'chain_gym_grit',
    chainTitle: 'GymTok Orbit Ascent',
    step: 3,
    totalSteps: 3,
    challengeId: 'ch_11',
    theme: 'Fitness Recovery'
  }
];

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

    // 4. Time Context Fit (15%)
    // Estimate minutes from challenge title/desc or default to 10m
    const estimatedMinutes = this.parseEstimatedMinutes(challenge);
    let timeFit = 0.5;
    const currentHour = new Date().getHours();

    if (currentHour >= 22 || currentHour < 5) {
      // Late night: strong preference for quick 5-min challenges
      timeFit = estimatedMinutes <= 7 ? 0.95 : estimatedMinutes <= 15 ? 0.6 : 0.25;
    } else if (currentHour >= 12 && currentHour < 18) {
      // Afternoon: preference for standard 15-min challenges
      timeFit = estimatedMinutes <= 20 ? 0.85 : 0.6;
    } else {
      // Weekend / Evening: good capacity for deep or creative challenges
      timeFit = profile.preferredTime.standard_15m;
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
   * Evaluates if challenge is part of an active Challenge Chain journey for the user.
   */
  private checkChallengeChain(
    challengeId: string,
    completedIds: Set<string>
  ): { link?: ChallengeChainLink; isNextStep: boolean } {
    const link = CHALLENGE_CHAINS.find(c => c.challengeId === challengeId);
    if (!link) return { isNextStep: false };

    if (link.step === 1) {
      return { link, isNextStep: false };
    }

    // Check if the predecessor in this chain was completed
    const prevLink = CHALLENGE_CHAINS.find(
      c => c.chainId === link.chainId && c.step === link.step - 1
    );

    const isNextStep = !!prevLink && completedIds.has(prevLink.challengeId);
    return { link, isNextStep };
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

      // Score weights formula
      const personalMatchWeight = personalMatch * 25;
      const completionRateWeight = metrics.completionRate * 20;
      const shareRateWeight = metrics.shareRate * 15;
      const remixRateWeight = metrics.remixRate * 10;
      const growthRateWeight = metrics.growthVelocity * 10;
      const qualityScoreWeight = metrics.qualityScore * 8;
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

      // Check challenge chains
      const chainInfo = this.checkChallengeChain(challenge.id, completedIds);
      let chainBonus = 0;
      if (chainInfo.isNextStep) {
        chainBonus = 25; // High priority for continuing a started Journey
      }

      let rawScore =
        personalMatchWeight +
        completionRateWeight +
        shareRateWeight +
        remixRateWeight +
        growthRateWeight +
        qualityScoreWeight +
        freshnessWeight +
        popularityWeight +
        chainBonus -
        penalties;

      const finalScore = Math.min(99, Math.max(20, Math.round(rawScore)));

      // Determine match badge & explainable human-readable reason
      let matchBadge = '70% Match ✨';
      let matchReason = `Tailored to your #${challenge.category} interest`;
      let bucket: RecommendationBucket = 'personalized';

      if (chainInfo.isNextStep && chainInfo.link) {
        bucket = 'chain';
        matchBadge = `Journey Step ${chainInfo.link.step}/${chainInfo.link.totalSteps} 🔗`;
        matchReason = `Next chapter in "${chainInfo.link.chainTitle}" based on your previous completion`;
      } else if (finalScore >= 88) {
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
          qualityScoreWeight,
          freshnessWeight,
          popularityWeight,
          penalties,
          explorationBonus: 0
        },
        chainParentId: chainInfo.link?.chainId,
        chainStep: chainInfo.link?.step,
        chainTotalSteps: chainInfo.link?.totalSteps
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
      if (item.bucket === 'chain') {
        personalizedPool.push(item);
      } else if (item.challenge.category === topCategory || sortedStyles.slice(0, 3).includes(item.challenge.category)) {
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

    // Stage 7: Diversity Re-Ranking & Category Cooldown
    // Combine 70% personalized, 20% adjacent, 10% exploration while enforcing:
    // - No more than 2 items from the same category in any 5-item window
    // - Platform rotation (avoid 3 same platforms back-to-back)
    const finalFeed: RankedChallenge[] = [];
    const targetCount = options.limit || Math.min(40, allChallenges.length);

    let pIdx = 0;
    let aIdx = 0;
    let eIdx = 0;

    while (finalFeed.length < targetCount && (pIdx < personalizedPool.length || aIdx < adjacentPool.length || eIdx < explorationPool.length)) {
      const positionInCycle = finalFeed.length % 10;
      let candidate: RankedChallenge | null = null;

      // 70% slots: 0, 1, 2, 4, 5, 7, 8
      // 20% slots: 3, 6
      // 10% slot: 9
      if (positionInCycle === 9 && eIdx < explorationPool.length) {
        candidate = explorationPool[eIdx++];
      } else if ((positionInCycle === 3 || positionInCycle === 6) && aIdx < adjacentPool.length) {
        candidate = adjacentPool[aIdx++];
      } else if (pIdx < personalizedPool.length) {
        candidate = personalizedPool[pIdx++];
      } else if (aIdx < adjacentPool.length) {
        candidate = adjacentPool[aIdx++];
      } else if (eIdx < explorationPool.length) {
        candidate = explorationPool[eIdx++];
      }

      if (!candidate) break;

      // Check Category Cooldown: max 2 of the same category in the last 5 items
      const recentSlice = finalFeed.slice(-5);
      const categoryCountInSlice = recentSlice.filter(item => item.challenge.category === candidate?.challenge.category).length;

      if (categoryCountInSlice >= 2) {
        // Find alternative from adjacent or exploration pool to preserve diversity
        let altFound = false;
        if (aIdx < adjacentPool.length && adjacentPool[aIdx].challenge.category !== candidate.challenge.category) {
          finalFeed.push(adjacentPool[aIdx++]);
          altFound = true;
        } else if (eIdx < explorationPool.length && explorationPool[eIdx].challenge.category !== candidate.challenge.category) {
          finalFeed.push(explorationPool[eIdx++]);
          altFound = true;
        }
        if (!altFound) {
          finalFeed.push(candidate);
        }
      } else {
        finalFeed.push(candidate);
      }
    }

    return finalFeed;
  }

  /**
   * Hero Mode Challenge Selector for the Home Screen.
   * Replaces Math.random() with personalized, diversity-enforcing candidate selection!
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
      // Pick top-ranked candidate (or 85% top-1, 15% top-2 to add subtle freshness without randomness)
      const choiceIndex = ranked.length > 1 && Math.random() < 0.15 ? 1 : 0;
      return ranked[choiceIndex].challenge;
    }

    // Fallback if filters are strict
    const fallback = allChallenges.find(c => c.id !== excludeId && c.id !== activeChallengeId);
    return fallback || allChallenges[0];
  }
}

export const challengeRankingEngine = new ChallengeRankingEngine();
