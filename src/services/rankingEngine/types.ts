import type { Challenge, ChallengeCategory, DifficultyLevel, SocialPlatform } from '../../types';

export type ChallengeInteractionType =
  | 'challenge_impression'
  | 'challenge_opened'
  | 'challenge_saved'
  | 'challenge_accepted'
  | 'challenge_started'
  | 'challenge_completed'
  | 'challenge_verified'
  | 'challenge_rejected'
  | 'challenge_shared'
  | 'challenge_remixed'
  | 'challenge_dumped';

export interface ChallengeInteractionEvent {
  id: string;
  userId: string;
  challengeId: string;
  type: ChallengeInteractionType;
  timestamp: string;
  category: ChallengeCategory;
  platform: SocialPlatform;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  metadata?: {
    dumpReason?: string;
    sharePlatform?: string;
    verificationConfidence?: number;
  };
}

export const SIGNAL_WEIGHTS: Record<ChallengeInteractionType, number> = {
  challenge_impression: 0,
  challenge_opened: 1,
  challenge_saved: 3,
  challenge_accepted: 5,
  challenge_started: 6,
  challenge_completed: 15,
  challenge_verified: 15,
  challenge_shared: 12,
  challenge_remixed: 15,
  challenge_dumped: -4,
  challenge_rejected: -8
};

export interface UserPreferenceProfile {
  userId: string;
  lastUpdated: string;
  interactionCount: number;
  creatorStyles: Record<ChallengeCategory, number>; // Normalized 0.0 to 1.0 affinity
  platforms: Record<SocialPlatform, number>; // Normalized 0.0 to 1.0 affinity
  difficulty: Record<DifficultyLevel, number>; // Normalized 0.0 to 1.0 affinity
  preferredTime: {
    quick_5m: number; // 0.0 to 1.0
    standard_15m: number;
    deep_30m: number;
  };
  consecutiveCompletionsAtDifficulty: Record<DifficultyLevel, number>;
  verifiedCreationRate: number; // verified completions / (completions + dumped)
  recentDumpedIds: { challengeId: string; timestamp: string; category: ChallengeCategory }[];
}

export interface ChallengeQualityMetrics {
  challengeId: string;
  impressionsCount: number;
  acceptanceRate: number; // accepted / impressions
  completionRate: number; // completed / (completed + dumped)
  verificationPassRate: number;
  shareRate: number;
  remixRate: number;
  growthVelocity: number; // velocity of recent participation vs baseline
  qualityScore: number; // 0.0 to 1.0 composite
  freshnessScore: number; // 0.0 to 1.0 (decays gracefully over 7 days)
  popularityScore: number; // 0.0 to 1.0
}

export type RecommendationBucket = 'personalized' | 'adjacent' | 'exploration' | 'chain';

export interface RankedChallenge {
  challenge: Challenge;
  finalScore: number; // 0 to 100
  personalMatch: number; // 0.0 to 1.0
  qualityScore: number;
  trendingScore: number;
  bucket: RecommendationBucket;
  matchReason: string;
  matchBadge: string;
  scoreBreakdown: {
    personalMatchWeight: number;
    completionRateWeight: number;
    shareRateWeight: number;
    remixRateWeight: number;
    growthRateWeight: number;
    qualityScoreWeight: number;
    freshnessWeight: number;
    popularityWeight: number;
    penalties: number;
    explorationBonus: number;
  };
  chainParentId?: string;
  chainStep?: number;
  chainTotalSteps?: number;
}

export interface ChallengeChainLink {
  chainId: string;
  chainTitle: string;
  step: number;
  totalSteps: number;
  challengeId: string;
  nextChallengeId?: string;
  theme: string;
}

export interface RankingPipelineOptions {
  excludeId?: string;
  categoryFilter?: ChallengeCategory | 'all';
  platformFilter?: SocialPlatform | 'all';
  limit?: number;
  mode?: 'for_you' | 'hero_roll' | 'trending_velocity' | 'exploration' | 'chains';
  timeContextMinutes?: number;
}

// Runtime exports to guarantee browser/bundler module compatibility
export const ChallengeInteractionEvent = {} as any;
export const ChallengeInteractionType = {} as any;
export const UserPreferenceProfile = {} as any;
export const ChallengeQualityMetrics = {} as any;
export const RecommendationBucket = {} as any;
export const RankedChallenge = {} as any;
export const ChallengeChainLink = {} as any;
export const RankingPipelineOptions = {} as any;
