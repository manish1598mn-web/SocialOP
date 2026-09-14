import type { CosmicTrophy, User } from '../types';

const STORAGE_KEY_TROPHIES = 'socialop_trophies_v2';

const INITIAL_TROPHIES: CosmicTrophy[] = [
  {
    id: 'trophy_first_contact',
    title: 'First Contact',
    lore: 'Took the bold first leap into the decentralized social orbit.',
    category: 'challenge',
    rarity: 'common',
    icon: '🚀',
    accentColor: '#6D3DF5',
    holographicStyle: 'linear-gradient(135deg, rgba(109, 61, 245, 0.2) 0%, rgba(0, 240, 255, 0.2) 100%)',
    globalUnlockPercent: 84.5,
    isUnlocked: false,
    criteria: 'Accept and complete your first challenge.',
    xpReward: 100
  },
  {
    id: 'trophy_streak_7',
    title: 'Hyper Streak 7',
    lore: 'Sustained thermal momentum across 7 consecutive sun cycles.',
    category: 'streak',
    rarity: 'rare',
    icon: '🔥',
    accentColor: '#FF6B00',
    holographicStyle: 'linear-gradient(135deg, rgba(255, 107, 0, 0.25) 0%, rgba(255, 204, 0, 0.25) 100%)',
    globalUnlockPercent: 28.1,
    isUnlocked: false,
    criteria: 'Achieve a 7-day challenge streak.',
    xpReward: 250
  },
  {
    id: 'trophy_velocity_orbiter',
    title: 'Velocity Orbiter',
    lore: 'Rocketed through a challenge orbit with instant decisive execution.',
    category: 'challenge',
    rarity: 'rare',
    icon: '⚡',
    accentColor: '#00FFA3',
    holographicStyle: 'linear-gradient(135deg, rgba(0, 255, 163, 0.25) 0%, rgba(0, 240, 255, 0.25) 100%)',
    globalUnlockPercent: 21.4,
    isUnlocked: false,
    criteria: 'Complete a challenge in record orbital velocity.',
    xpReward: 300
  },
  {
    id: 'trophy_solar_pioneer',
    title: 'Solar Pioneer',
    lore: 'Achieved orbital mastery by completing missions across 5 different categories.',
    category: 'challenge',
    rarity: 'epic',
    icon: '☀️',
    accentColor: '#FFAE00',
    holographicStyle: 'linear-gradient(135deg, rgba(255, 174, 0, 0.3) 0%, rgba(255, 0, 122, 0.3) 100%)',
    globalUnlockPercent: 8.7,
    isUnlocked: false,
    criteria: 'Complete challenges across 5 distinct mission categories.',
    xpReward: 500
  },
  {
    id: 'trophy_viral_architect',
    title: 'Viral Architect',
    lore: 'Crafted a social prompt that resonated across the entire network.',
    category: 'creator',
    rarity: 'epic',
    icon: '🧬',
    accentColor: '#FF007A',
    holographicStyle: 'linear-gradient(135deg, rgba(255, 0, 122, 0.3) 0%, rgba(109, 61, 245, 0.3) 100%)',
    globalUnlockPercent: 5.2,
    isUnlocked: false,
    criteria: 'Have 10+ orbiters accept a challenge you created.',
    xpReward: 600
  },
  {
    id: 'trophy_multiverse_creator',
    title: 'Multiverse Explorer',
    lore: 'Spread verified social proof across 3 or more distinct platforms.',
    category: 'social',
    rarity: 'epic',
    icon: '🌐',
    accentColor: '#00F0FF',
    holographicStyle: 'linear-gradient(135deg, rgba(0, 240, 255, 0.3) 0%, rgba(109, 61, 245, 0.3) 100%)',
    globalUnlockPercent: 4.8,
    isUnlocked: false,
    criteria: 'Verify challenge proofs across 3 distinct social platforms.',
    xpReward: 550
  },
  {
    id: 'trophy_cosmic_sovereign',
    title: 'Cosmic Sovereign',
    lore: 'Ascended beyond the outer rim to achieve legendary status.',
    category: 'challenge',
    rarity: 'cosmic',
    icon: '👑',
    accentColor: '#E0B0FF',
    holographicStyle: 'linear-gradient(135deg, rgba(224, 176, 255, 0.4) 0%, rgba(0, 255, 163, 0.4) 50%, rgba(255, 0, 128, 0.4) 100%)',
    globalUnlockPercent: 1.9,
    isUnlocked: false,
    criteria: 'Accumulate 5,000+ Total Orbit XP.',
    xpReward: 1000
  },
  {
    id: 'trophy_flawless_signal',
    title: 'Flawless Signal',
    lore: 'Verified proof with absolute precision, scoring 95+ in confidence.',
    category: 'social',
    rarity: 'cosmic',
    icon: '💎',
    accentColor: '#00FFA3',
    holographicStyle: 'linear-gradient(135deg, rgba(0, 255, 163, 0.45) 0%, rgba(0, 240, 255, 0.45) 50%, rgba(255, 255, 255, 0.6) 100%)',
    globalUnlockPercent: 0.8,
    isUnlocked: false,
    criteria: 'Achieve a 95+ multi-factor confidence rating on proof submission.',
    xpReward: 1200
  },
  {
    id: 'trophy_podium_champion',
    title: 'Podium Champion',
    lore: 'Scaled the global leaderboard through sheer consistency and high-yield mission proof.',
    category: 'challenge',
    rarity: 'epic',
    icon: '🏅',
    accentColor: '#FF6B00',
    holographicStyle: 'linear-gradient(135deg, rgba(255, 107, 0, 0.35) 0%, rgba(236, 72, 153, 0.35) 100%)',
    globalUnlockPercent: 3.4,
    isUnlocked: false,
    criteria: 'Reach the Top 10 on the Global Leaderboard.',
    xpReward: 500
  },
  {
    id: 'trophy_community_star',
    title: 'Community Star',
    lore: 'Inspired the orbit with verified proof submissions that garnered viral community cheers.',
    category: 'social',
    rarity: 'epic',
    icon: '⭐',
    accentColor: '#6D3DF5',
    holographicStyle: 'linear-gradient(135deg, rgba(109, 61, 245, 0.35) 0%, rgba(0, 240, 255, 0.35) 100%)',
    globalUnlockPercent: 4.1,
    isUnlocked: false,
    criteria: 'Earn 50+ cheers on your verified Community Showcase proofs.',
    xpReward: 500
  }
];

class TrophyService {
  private trophies: CosmicTrophy[] = [];

  constructor() {
    this.init();
  }

  private init() {
    try {
      localStorage.removeItem('socialop_trophies_v1');
      const saved = localStorage.getItem(STORAGE_KEY_TROPHIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        const map = new Map<string, CosmicTrophy>(parsed.map((t: CosmicTrophy) => [t.id, t]));
        this.trophies = INITIAL_TROPHIES.map(initT => map.get(initT.id) || initT);
      } else {
        this.trophies = INITIAL_TROPHIES;
        this.save();
      }
    } catch {
      this.trophies = INITIAL_TROPHIES;
    }
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY_TROPHIES, JSON.stringify(this.trophies));
    } catch {}
  }

  public getAllTrophies(): CosmicTrophy[] {
    return [...this.trophies];
  }

  public getUnlockedTrophies(): CosmicTrophy[] {
    return this.trophies.filter(t => t.isUnlocked);
  }

  public getTrophyById(id: string): CosmicTrophy | undefined {
    return this.trophies.find(t => t.id === id);
  }

  public unlockTrophy(id: string): CosmicTrophy | null {
    const trophy = this.trophies.find(t => t.id === id);
    if (!trophy || trophy.isUnlocked) return null;

    trophy.isUnlocked = true;
    trophy.unlockedAt = new Date().toISOString();
    this.save();
    return trophy;
  }

  public syncWithUserStats(
    user: User,
    options?: {
      squadContributedXp?: number;
      bestConfidenceScore?: number;
      seasonPassTier?: number;
    }
  ): CosmicTrophy[] {
    const newlyUnlocked: CosmicTrophy[] = [];

    // Check First Contact
    if (user.completedChallengesCount >= 1) {
      const t = this.unlockTrophy('trophy_first_contact');
      if (t) newlyUnlocked.push(t);
    }

    // Check Streak 7
    if (user.streakDays >= 7) {
      const t = this.unlockTrophy('trophy_streak_7');
      if (t) newlyUnlocked.push(t);
    }

    // Check Cosmic Sovereign (5000+ XP)
    if (user.xp >= 5000) {
      const t = this.unlockTrophy('trophy_cosmic_sovereign');
      if (t) newlyUnlocked.push(t);
    }

    // Check Creator Viral Architect
    if (user.createdChallengesCount >= 1) {
      // In demo mode unlocked if created
      const t = this.unlockTrophy('trophy_viral_architect');
      if (t) newlyUnlocked.push(t);
    }

    // Check Velocity Orbiter
    if (user.completedChallengesCount >= 2) {
      const t = this.unlockTrophy('trophy_velocity_orbiter');
      if (t) newlyUnlocked.push(t);
    }

    // Check Multiverse Explorer
    if (user.completedChallengesCount >= 3) {
      const t = this.unlockTrophy('trophy_multiverse_creator');
      if (t) newlyUnlocked.push(t);
    }

    // Check Flawless Signal
    if (options?.bestConfidenceScore && options.bestConfidenceScore >= 95) {
      const t = this.unlockTrophy('trophy_flawless_signal');
      if (t) newlyUnlocked.push(t);
    }

    // Check Solar Pioneer (5+ completed challenges)
    if (user.completedChallengesCount >= 5) {
      const t = this.unlockTrophy('trophy_solar_pioneer');
      if (t) newlyUnlocked.push(t);
    }

    return newlyUnlocked;
  }
}

export const trophyService = new TrophyService();
