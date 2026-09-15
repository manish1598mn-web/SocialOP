import type { User, ChallengeCategory, DifficultyLevel, SocialPlatform } from '../../types';
import { SIGNAL_WEIGHTS } from './types';
import type {
  ChallengeInteractionEvent,
  ChallengeInteractionType,
  UserPreferenceProfile
} from './types';

const STORAGE_KEYS = {
  PROFILE: 'socialop_user_preference_profile_v1',
  EVENTS: 'socialop_interaction_events_v1'
};

export const ALL_CATEGORIES: ChallengeCategory[] = [
  'fun',
  'friends',
  'social',
  'creative',
  'photo',
  'video',
  'conversation',
  'random',
  'trending'
];

export const ALL_PLATFORMS: SocialPlatform[] = [
  'tiktok',
  'instagram',
  'youtube',
  'x',
  'snapchat',
  'universal'
];

class PreferenceProfileService {
  private profile: UserPreferenceProfile | null = null;
  private events: ChallengeInteractionEvent[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (savedProfile) {
        this.profile = JSON.parse(savedProfile);
      }
      const savedEvents = localStorage.getItem(STORAGE_KEYS.EVENTS);
      if (savedEvents) {
        this.events = JSON.parse(savedEvents);
      }
    } catch (e) {
      console.warn('Error loading preference profile from storage:', e);
    }
  }

  private saveToStorage() {
    try {
      if (this.profile) {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(this.profile));
      }
      // Store at most the 100 most recent events to preserve performance and storage
      const boundedEvents = this.events.slice(-100);
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(boundedEvents));
    } catch (e) {
      console.warn('Error saving preference profile to storage:', e);
    }
  }

  /**
   * Initializes a balanced cold-start profile for a user based on their onboarding interests & persona.
   */
  public initializeProfile(user: User): UserPreferenceProfile {
    const creatorStyles: Record<ChallengeCategory, number> = {
      fun: 0.5,
      friends: 0.5,
      social: 0.5,
      creative: 0.5,
      photo: 0.45,
      video: 0.55,
      conversation: 0.45,
      random: 0.4,
      trending: 0.6
    };

    // Boost affinities from user's declared onboarding interests
    if (user.interests && user.interests.length > 0) {
      user.interests.forEach(interest => {
        const key = interest.toLowerCase().trim() as ChallengeCategory;
        if (creatorStyles[key] !== undefined) {
          creatorStyles[key] = Math.min(0.92, creatorStyles[key] + 0.35);
        }
      });
    }

    const platforms: Record<SocialPlatform, number> = {
      tiktok: 0.7,
      instagram: 0.85,
      youtube: 0.6,
      x: 0.5,
      snapchat: 0.4,
      universal: 0.75,
      facebook: 0.2,
      threads: 0.3,
      reddit: 0.2,
      other: 0.3
    };

    // Boost platforms the user has linked or connected
    if (user.connectedAccounts && user.connectedAccounts.length > 0) {
      user.connectedAccounts.forEach(acc => {
        if (platforms[acc.platform] !== undefined) {
          platforms[acc.platform] = 0.95;
        }
      });
    }

    const difficulty: Record<DifficultyLevel, number> = {
      easy: user.level <= 2 ? 0.75 : 0.45,
      medium: user.level <= 2 ? 0.22 : 0.65,
      hard: user.level <= 2 ? 0.03 : 0.25
    };

    const preferredTime = {
      quick_5m: 0.6,
      standard_15m: 0.3,
      deep_30m: 0.1
    };

    const newProfile: UserPreferenceProfile = {
      userId: user.id,
      lastUpdated: new Date().toISOString(),
      interactionCount: 0,
      creatorStyles,
      platforms,
      difficulty,
      preferredTime,
      consecutiveCompletionsAtDifficulty: {
        easy: 0,
        medium: 0,
        hard: 0
      },
      verifiedCreationRate: 0, // real value is computed from actual decisions (B25)
      recentDumpedIds: []
    };

    this.profile = newProfile;
    this.saveToStorage();
    return newProfile;
  }

  /**
   * Retrieves or initializes the user preference profile.
   */
  public getProfile(user: User): UserPreferenceProfile {
    if (!this.profile || this.profile.userId !== user.id) {
      return this.initializeProfile(user);
    }
    return this.profile;
  }

  /**
   * Logs an interaction event and continuously learns/tunes user preferences.
   */
  public recordEvent(
    user: User,
    eventData: {
      challengeId: string;
      type: ChallengeInteractionType;
      category: ChallengeCategory;
      platform: SocialPlatform;
      difficulty?: DifficultyLevel;
      estimatedMinutes?: number;
      metadata?: {
        dumpReason?: string;
        sharePlatform?: string;
        verificationConfidence?: number;
      };
    }
  ): UserPreferenceProfile {
    const profile = this.getProfile(user);
    const difficultyLevel: DifficultyLevel = eventData.difficulty || 'medium';
    const duration = eventData.estimatedMinutes || 10;

    const event: ChallengeInteractionEvent = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: user.id,
      challengeId: eventData.challengeId,
      type: eventData.type,
      timestamp: new Date().toISOString(),
      category: eventData.category,
      platform: eventData.platform,
      difficulty: difficultyLevel,
      estimatedMinutes: duration,
      metadata: eventData.metadata
    };

    this.events.push(event);

    const signalWeight = SIGNAL_WEIGHTS[eventData.type] ?? 0;
    profile.interactionCount += 1;
    profile.lastUpdated = new Date().toISOString();

    // Learning rate factor: decays gradually as interactions accumulate (faster initial adaptation)
    const learningRate = profile.interactionCount < 10 ? 0.08 : 0.04;

    // 1. Style / Category Tuning
    if (signalWeight !== 0) {
      const currentCategoryAffinity = profile.creatorStyles[eventData.category] ?? 0.5;
      const categoryDelta = (signalWeight / 15) * learningRate;
      profile.creatorStyles[eventData.category] = Math.max(
        0.05,
        Math.min(0.98, currentCategoryAffinity + categoryDelta)
      );

      // 2. Platform Tuning
      const currentPlatformAffinity = profile.platforms[eventData.platform] ?? 0.5;
      const platformDelta = (signalWeight / 15) * (learningRate * 0.75);
      profile.platforms[eventData.platform] = Math.max(
        0.05,
        Math.min(0.98, currentPlatformAffinity + platformDelta)
      );

      // 3. Difficulty Tuning
      const currentDiffAffinity = profile.difficulty[difficultyLevel] ?? 0.5;
      const diffDelta = (signalWeight / 15) * (learningRate * 0.5);
      profile.difficulty[difficultyLevel] = Math.max(
        0.05,
        Math.min(0.98, currentDiffAffinity + diffDelta)
      );

      // 4. Time Preference Tuning
      if (duration <= 7) {
        profile.preferredTime.quick_5m = Math.min(0.95, profile.preferredTime.quick_5m + (signalWeight > 0 ? 0.02 : -0.02));
      } else if (duration <= 20) {
        profile.preferredTime.standard_15m = Math.min(0.95, profile.preferredTime.standard_15m + (signalWeight > 0 ? 0.02 : -0.02));
      } else {
        profile.preferredTime.deep_30m = Math.min(0.95, profile.preferredTime.deep_30m + (signalWeight > 0 ? 0.02 : -0.02));
      }
    }

    // 5. Dump Specific Actions
    if (eventData.type === 'challenge_dumped') {
      profile.recentDumpedIds.push({
        challengeId: eventData.challengeId,
        timestamp: new Date().toISOString(),
        category: eventData.category
      });
      // Keep only the last 25 dumps
      if (profile.recentDumpedIds.length > 25) {
        profile.recentDumpedIds = profile.recentDumpedIds.slice(-25);
      }
      profile.consecutiveCompletionsAtDifficulty[difficultyLevel] = 0;
    }

    // 6. Completion Specific Actions & Difficulty Progression
    if (eventData.type === 'challenge_completed' || eventData.type === 'challenge_verified') {
      profile.consecutiveCompletionsAtDifficulty[difficultyLevel] =
        (profile.consecutiveCompletionsAtDifficulty[difficultyLevel] || 0) + 1;

      // When user excels at easy missions (3+ completions), unlock and boost medium challenges
      if (difficultyLevel === 'easy' && profile.consecutiveCompletionsAtDifficulty.easy >= 3) {
        profile.difficulty.medium = Math.min(0.9, profile.difficulty.medium + 0.1);
      }
      // When user excels at medium missions (3+ completions), boost hard challenges
      if (difficultyLevel === 'medium' && profile.consecutiveCompletionsAtDifficulty.medium >= 3) {
        profile.difficulty.hard = Math.min(0.85, profile.difficulty.hard + 0.12);
      }
    }

    // 7. Update Verified Creation Rate
    const completedCount = this.events.filter(e => e.type === 'challenge_completed' || e.type === 'challenge_verified').length;
    const dumpedCount = this.events.filter(e => e.type === 'challenge_dumped').length;
    const totalDecisions = completedCount + dumpedCount;
    if (totalDecisions > 0) {
      profile.verifiedCreationRate = Math.round((completedCount / totalDecisions) * 100) / 100;
    }

    this.saveToStorage();
    return profile;
  }

  /**
   * Returns recent interaction history for explainability and inspection.
   */
  public getRecentEvents(limit = 10): ChallengeInteractionEvent[] {
    return [...this.events].reverse().slice(0, limit);
  }

  /**
   * Resets profile back to cold-start state.
   */
  public resetProfile(user: User): UserPreferenceProfile {
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.EVENTS);
    this.events = [];
    return this.initializeProfile(user);
  }
}

export const preferenceProfileService = new PreferenceProfileService();
