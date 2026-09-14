import type { Challenge, ChallengeCategory, User } from '../types';
import { challengeService } from './challengeService';
import { preferenceProfileService } from './rankingEngine/preferenceProfileService';
import { CHALLENGE_CHAINS } from './rankingEngine/challengeRankingEngine';
import type {
  RankedChallenge,
  RankingPipelineOptions,
  UserPreferenceProfile,
  ChallengeChainLink
} from './rankingEngine/types';

export interface RecommendedChallenge {
  challenge: Challenge;
  matchScore: number; // 35 to 99%
  reason: string;
  badge: string;
  affinityCategory: ChallengeCategory;
  bucket?: 'personalized' | 'adjacent' | 'exploration' | 'chain';
}

/**
 * Calculates a user's category affinity distribution from the dynamic preference profile.
 */
export function calculateUserAffinity(user: User): Record<ChallengeCategory, number> {
  const profile = preferenceProfileService.getProfile(user);
  const result: Record<ChallengeCategory, number> = {
    fun: Math.round((profile.creatorStyles.fun || 0.5) * 100),
    friends: Math.round((profile.creatorStyles.friends || 0.5) * 100),
    social: Math.round((profile.creatorStyles.social || 0.5) * 100),
    creative: Math.round((profile.creatorStyles.creative || 0.5) * 100),
    photo: Math.round((profile.creatorStyles.photo || 0.45) * 100),
    video: Math.round((profile.creatorStyles.video || 0.55) * 100),
    conversation: Math.round((profile.creatorStyles.conversation || 0.45) * 100),
    random: Math.round((profile.creatorStyles.random || 0.4) * 100),
    trending: Math.round((profile.creatorStyles.trending || 0.6) * 100)
  };
  return result;
}

/**
 * Computes personalized recommendations using the full SocialOP 8-stage Ranking Engine.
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

/**
 * Exposes the full ranked challenge structures with mathematical score breakdown and journey links.
 */
export function getFullRankedFeed(
  _user: User,
  options: RankingPipelineOptions = {}
): RankedChallenge[] {
  return challengeService.getRankedChallenges(options);
}

/**
 * Retrieves the user's active behavioral preference profile.
 */
export function getUserVibeProfile(user: User): UserPreferenceProfile {
  return preferenceProfileService.getProfile(user);
}

/**
 * Returns available multi-step Challenge Chains (Content Creation Journeys).
 */
export function getAvailableChains(): ChallengeChainLink[] {
  return CHALLENGE_CHAINS;
}

/**
 * Returns user's top 3 learned creator styles with emoji and percentages.
 */
export function getTopCreatorStyles(user: User): { style: ChallengeCategory; score: number; label: string }[] {
  const profile = preferenceProfileService.getProfile(user);
  const labels: Record<ChallengeCategory, string> = {
    fun: '😂 Humor & Memes',
    friends: '👥 Social & Banter',
    social: '🌟 Community Dares',
    creative: '🎨 Creative Arts',
    photo: '📸 Aesthetic Photo',
    video: '🎥 Cinematic & Reels',
    conversation: '🎙️ Hot Takes & Talks',
    random: '🎲 Wildcard Dares',
    trending: '⚡ Viral Trends'
  };

  return Object.entries(profile.creatorStyles)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([cat, score]) => ({
      style: cat as ChallengeCategory,
      score: Math.round(score * 100),
      label: labels[cat as ChallengeCategory] || cat
    }));
}
