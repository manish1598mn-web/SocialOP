import type { Challenge, ChallengeCategory, User } from '../types';
import { challengeService } from './challengeService';
import type { RankingPipelineOptions } from './rankingEngine/types';

export interface RecommendedChallenge {
  challenge: Challenge;
  matchScore: number; // 20 to 99 (engine-clamped final score)
  reason: string;
  badge: string;
  affinityCategory: ChallengeCategory;
  bucket?: 'personalized' | 'adjacent' | 'exploration' | 'chain';
}

/**
 * Computes personalized recommendations using the challenge ranking engine.
 * (The user argument is currently unused — the ranking engine reads the active
 * user from challengeService — but is kept for a future explicit-user API.)
 */
export function getPersonalizedRecommendations(
  _user: User,
  count = 4,
  options: Partial<RankingPipelineOptions> = {}
): RecommendedChallenge[] {
  const ranked = challengeService.getRankedChallenges({
    limit: count,
    mode: options.mode || 'for_you',
    categoryFilter: options.categoryFilter,
    platformFilter: options.platformFilter
  });

  return ranked.map(r => ({
    challenge: r.challenge,
    matchScore: r.finalScore,
    reason: r.matchReason,
    badge: r.matchBadge,
    affinityCategory: r.challenge.category,
    bucket: r.bucket
  }));
}
