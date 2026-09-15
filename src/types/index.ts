export type SocialPlatform = 
  | 'universal'
  | 'instagram' 
  | 'snapchat'
  | 'facebook'
  | 'x' 
  | 'tiktok' 
  | 'youtube' 
  | 'threads'
  | 'reddit' 
  | 'other';

export type ContentType = 
  | 'story' 
  | 'post' 
  | 'reel' 
  | 'video' 
  | 'tweet' 
  | 'short'
  | 'photo'
  | 'other';

export type ChallengeCategory = 
  | 'fun' 
  | 'friends' 
  | 'social' 
  | 'creative' 
  | 'photo' 
  | 'video' 
  | 'conversation' 
  | 'random' 
  | 'trending';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type ChallengeDifficulty = DifficultyLevel;

export type ChallengeStatus = 
  | 'available' 
  | 'accepted' 
  | 'in_progress' 
  | 'submitted' 
  | 'verifying' 
  | 'verified' 
  | 'failed' 
  | 'dumped' 
  | 'expired' 
  | 'archived';

export type CreatorStatus = 'locked' | 'unlocked';

export type ChallengeCreationStatus = 
  | 'draft' 
  | 'published' 
  | 'paused' 
  | 'archived' 
  | 'rejected';

export type VerificationStatus = 
  | 'idle' 
  | 'validating_url' 
  | 'fetching_content' 
  | 'analyzing' 
  | 'verified' 
  | 'failed' 
  | 'needs_review' 
  | 'unavailable';

export type AuthProvider = 'google' | 'apple' | 'instagram' | 'tiktok' | 'x' | 'email';

export interface AuthAccount {
  id: string;
  provider: AuthProvider;
  emailOrIdentifier: string;
  linkedAt: string;
}

export interface ConnectedSocialAccount {
  platform: SocialPlatform;
  username: string;
  isConnected: boolean;
  isPublic: boolean;
  connectedAt?: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  platform: SocialPlatform;
  contentType: ContentType;
  category: ChallengeCategory;
  difficulty?: DifficultyLevel;
  estimatedTime?: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar?: string;
  creatorHandle: string;
  status: ChallengeCreationStatus;
  acceptedCount: number;
  activeCount: number;
  completedCount: number;
  dumpedCount: number;
  createdAt: string;
  isAiGenerated?: boolean;
  isTrending?: boolean;
  featured?: boolean;
  instructions?: string[];
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  streakDays: number;
  streakFrozen?: boolean;
  streakFreezeCount?: number;
  creatorCredits: number;
  creatorScore: number;
  creatorUnlocked: boolean;
  completedChallengesCount: number;
  createdChallengesCount: number;
  totalParticipantsSum: number;
  age?: number;
  gender?: string;
  interests?: string[];
  isGuest?: boolean;
  authProvider?: AuthProvider;
  connectedAccounts: ConnectedSocialAccount[];
  loginMethods: AuthAccount[];
}

export type ChallengeProgressStage = 
  | 'accepted' 
  | 'creating' 
  | 'posted' 
  | 'submitted' 
  | 'verifying' 
  | 'verified';

export interface UserChallenge {
  id: string;
  userId: string;
  challengeId: string;
  status: ChallengeStatus;
  acceptedAt: string;
  completedAt?: string;
  submittedUrl?: string;
  verificationStatus: VerificationStatus;
  dumpReason?: string;
  earnedXp?: number;
  progressStage?: ChallengeProgressStage;
  progressTimestamps?: {
    accepted?: string;
    creating?: string;
    posted?: string;
    submitted?: string;
    verifying?: string;
    verified?: string;
  };
}

export interface CommunityProof {
  id: string;
  challengeId: string;
  challengeTitle: string;
  platform: SocialPlatform;
  contentType: ContentType;
  authorHandle: string;
  authorName: string;
  authorAvatar: string;
  submittedUrl: string;
  mediaPreviewUrl?: string;
  caption?: string;
  timestamp: string;
  likesCount: number;
  fireCount: number;
  isVerified: boolean;
  confidenceScore: number;
  hasLiked?: boolean;
  hasFired?: boolean;
  challengerName?: string;
  challengerHandle?: string;
  userId?: string;
  username?: string;
}

export type NotificationCategory = 'challenge' | 'streak' | 'creator' | 'system';

export interface NotificationItem {
  id: string;
  type: 'trending' | 'completion' | 'streak_risk' | 'credit' | 'milestone' | 'reaction';
  category?: NotificationCategory;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  icon: string;
  actionView?: AppView;
  actionChallengeId?: string;
  actionLabel?: string;
}

export interface CommunityActivityEvent {
  id: string;
  type: 'complete' | 'accept' | 'streak_milestone' | 'create' | 'proof_verified';
  challengerName: string;
  challengerHandle: string;
  challengerAvatar: string;
  challengeId: string;
  challengeTitle: string;
  platform: SocialPlatform;
  timestamp: string;
  xpEarned?: number;
  reactions: {
    fire: number;
    cheer: number;
    hype: number;
  };
  userReacted?: {
    fire?: boolean;
    cheer?: boolean;
    hype?: boolean;
  };
  badge?: string;
}

export interface VerificationStep {
  id: string;
  label: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  detail?: string;
}

export interface ConfidenceFactor {
  score: number;
  max: number;
  label: string;
  details: string;
}

export interface ConfidenceScoreBreakdown {
  totalScore: number;
  ratingTier: 'Exceptional' | 'High' | 'Moderate' | 'Low';
  factors: {
    formatAndPlatform: ConfidenceFactor;
    timestampFreshness: ConfidenceFactor;
    contentMatching: ConfidenceFactor;
    identityOwnership: ConfidenceFactor;
  };
  detectedHashtags?: string[];
  verifiedAttributes?: string[];
}

export interface VerificationResult {
  submissionId: string;
  challengeId: string;
  url: string;
  platform: SocialPlatform;
  status: VerificationStatus;
  confidenceScore: number;
  timestamp: string;
  message: string;
  detectedAccount?: string;
  contentTypeDetected?: string;
  submissionType?: 'url' | 'media';
  mediaPreviewUrl?: string;
  confidenceBreakdown?: ConfidenceScoreBreakdown;
  checks: {
    linkValid: boolean;
    platformDetected: boolean;
    contentFound: boolean;
    requirementsMet: boolean;
  };
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
  isUnlocked: boolean;
  rewardXp: number;
}

export interface ActivityEvent {
  id: string;
  type: 'complete' | 'accept' | 'dump' | 'create' | 'milestone' | 'credit' | 'level_up';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  xpReward?: number;
  rewardXp?: number;
  challengeId?: string;
  challengeTitle?: string;
  details?: string;
}

export type DumpFeedbackReason = 
  | 'Too difficult' 
  | 'Not interesting' 
  | "Can't do it" 
  | 'Wrong platform' 
  | 'Not comfortable' 
  | 'Other';

export type ReportReason = 
  | 'Spam' 
  | 'Unsafe' 
  | 'Harassment' 
  | 'Sexual content' 
  | 'Illegal activity' 
  | 'Self-promotion' 
  | 'Scam' 
  | 'Other';

export type UserReportReason =
  | 'Harassment'
  | 'Spam / Bot'
  | 'Impersonation'
  | 'Inappropriate Content'
  | 'Offensive Behavior'
  | 'Other';

export interface BlockedUserRecord {
  id: string;
  userId: string;
  handle: string;
  displayName: string;
  avatar?: string;
  blockedAt: string;
  reason?: string;
  username?: string;
}

export interface UserReportRecord {
  id: string;
  reportedUserId: string;
  reportedByUserId: string;
  reason: UserReportReason;
  details?: string;
  createdAt: string;
}

export interface DumpRecord {
  userId: string;
  challengeId: string;
  timestamp: string;
  reason?: DumpFeedbackReason;
}

export interface PlatformConfig {
  name: string;
  platform: SocialPlatform;
  icon: string;
  color: string;
  bgColor: string;
  domainPatterns: RegExp[];
  placeholderUrl: string;
}

export type CreatorTier = 'bronze' | 'silver' | 'gold' | 'diamond' | 'legend';

export interface CreatorTierInfo {
  tier: CreatorTier;
  label: string;
  badgeEmoji: string;
  color: string;
  currentScore: number;
  minScore: number;
  nextTierMinScore: number;
  progressPercent: number;
  benefits: string[];
}

export interface WeeklyTrendDay {
  day: string;
  accepted: number;
  completed: number;
  date: string;
}

export interface CreatorOverviewData {
  totalCreated: number;
  totalAccepted: number;
  totalCompleted: number;
  totalDumped: number;
  activeChallengers: number;
  avgCompletionRate: number;
  creatorCredits: number;
  totalReach: number;
  weeklyTrend: WeeklyTrendDay[];
  tierInfo: CreatorTierInfo;
  dumpReasonsBreakdown: Record<string, number>;
}

export type AppView = 
  | 'home'
  | 'discovery'
  | 'active'
  | 'verify'
  | 'completion'
  | 'create'
  | 'my-challenges'
  | 'creator-dashboard'
  | 'challenge-detail'
  | 'trending'
  | 'showcase'
  | 'activity'
  | 'leaderboard'
  | 'profile'
  | 'auth'
  | 'onboarding'
  | 'duels'
  | 'settings'
  | 'squads';

export interface CommentItem {
  id: string;
  targetId: string; // challengeId or proofId
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  likesCount: number;
  /** User ids who liked this comment (source of truth for likesCount/hasLiked). */
  likedBy?: string[];
  /** Derived per-viewer at read time; not the stored source of truth. */
  hasLiked?: boolean;
  isCreator?: boolean;
}

export type LeaderboardCategory = 'xp' | 'creators' | 'streaks';
export type LeaderboardTimeframe = 'weekly' | 'all-time';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  username: string;
  avatar: string;
  level: number;
  primaryMetric: number;
  metricLabel: string;
  badge?: string;
  delta?: number;
  platform?: SocialPlatform;
  isCurrentUser?: boolean;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  progress: number;
  maxProgress: number;
  rewardXp: number;
  isClaimed: boolean;
  icon: string;
  actionView?: AppView;
}

export type DuelStatus = 
  | 'waiting'     // Waiting for opponent to accept invite
  | 'active'      // Both accepted, timer running for submissions
  | 'voting'      // Submissions closed, community voting in progress
  | 'completed'   // Voting concluded, winner declared
  | 'expired';    // Opponent didn't accept or timer ran out

export interface DuelParticipant {
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  submittedProofId?: string;
  submittedUrl?: string;
  mediaPreviewUrl?: string;
  submittedAt?: string;
  votesCount: number;
}

export interface Duel {
  id: string;
  challengeId: string;
  challengeTitle: string;
  challengeCategory: ChallengeCategory;
  challenger: DuelParticipant;
  opponent?: DuelParticipant;
  status: DuelStatus;
  inviteCode: string;
  createdAt: string;
  acceptedAt?: string;
  submissionDeadline?: string;
  votingDeadline?: string;
  winnerId?: string | 'tie';
  totalVotes: number;
  votedUserIds: Record<string, string>; // voterUserId -> votedForUserId
  xpReward: number;
}

export type RewardType = 'xp' | 'freeze_token' | 'creator_credits' | 'badge' | 'aura' | 'title';

export interface OrbitPassTier {
  tier: number;
  requiredXp: number;
  rewardType: RewardType;
  rewardTitle: string;
  rewardValue: string | number;
  icon: string;
  isUnlocked: boolean;
  isClaimed: boolean;
}

export interface SeasonInfo {
  seasonNumber: number;
  seasonName: string;
  tagline: string;
  daysRemaining: number;
  totalTiers: number;
}

export type TrophyRarity = 'common' | 'rare' | 'epic' | 'cosmic';

export interface CosmicTrophy {
  id: string;
  title: string;
  lore: string;
  category: 'challenge' | 'streak' | 'duel' | 'squad' | 'creator' | 'social';
  rarity: TrophyRarity;
  icon: string;
  accentColor: string;
  holographicStyle: string;
  globalUnlockPercent: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  criteria: string;
  xpReward: number;
}

export type SquadRole = 'leader' | 'officer' | 'orbiter';

export interface SquadMember {
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  role: SquadRole;
  joinedAt: string;
  contributedXp: number;
  weeklyContributedXp: number;
}

export interface SquadActivity {
  id: string;
  squadId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  type: 'challenge_completed' | 'duel_won' | 'member_joined' | 'goal_reached';
  description: string;
  xpGained: number;
  timestamp: string;
}

export interface OrbitSquad {
  id: string;
  name: string;
  tag: string;
  motto: string;
  badgeIcon: string;
  bannerGradient: string;
  leaderId: string;
  leaderName: string;
  membersCount: number;
  maxMembers: number;
  totalXp: number;
  weeklyXp: number;
  weeklyGoalXp: number;
  weeklyRank: number;
  isPublic: boolean;
  joinCode: string;
  createdAt: string;
  members: SquadMember[];
  recentActivities: SquadActivity[];
}
