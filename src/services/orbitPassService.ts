import type { OrbitPassTier, SeasonInfo } from '../types';

// DEAD PENDING PHASE 6 (complete-or-cut): zero importers since OrbitPassModal
// was deleted in Phase 2. Kept as the tier/season logic reference for the
// Phase 6 decision on the Orbit Pass feature. Tree-shaken while unused.
const STORAGE_KEY = 'socialop_orbit_pass_v1';

// A fixed season end date so the countdown is a real, moving value rather than
// a hardcoded constant. Update this each season (or source it from the backend
// in Phase 5). daysRemaining is computed from it in getSeasonInfo().
const SEASON_END = new Date('2026-10-15T00:00:00Z');

const SEASON_META = {
  seasonNumber: 1,
  seasonName: 'Solar Flare',
  tagline: 'Ignite your social orbit with cosmic rewards & seasonal tiers',
  totalTiers: 10
} as const;

const BASE_TIERS: Omit<OrbitPassTier, 'isUnlocked' | 'isClaimed'>[] = [
  {
    tier: 1,
    requiredXp: 100,
    rewardType: 'xp',
    rewardTitle: '50 Bonus Orbit XP',
    rewardValue: 50,
    icon: '⚡'
  },
  {
    tier: 2,
    requiredXp: 250,
    rewardType: 'freeze_token',
    rewardTitle: 'Streak Freeze Shield',
    rewardValue: 1,
    icon: '🛡️'
  },
  {
    tier: 3,
    requiredXp: 450,
    rewardType: 'creator_credits',
    rewardTitle: '200 Creator Credits',
    rewardValue: 200,
    icon: '💎'
  },
  {
    tier: 4,
    requiredXp: 700,
    rewardType: 'aura',
    rewardTitle: 'Neon Flare Profile Aura',
    rewardValue: 'neon_flare',
    icon: '🌟'
  },
  {
    tier: 5,
    requiredXp: 1000,
    rewardType: 'title',
    rewardTitle: 'Title: Orbit Pioneer',
    rewardValue: 'Orbit Pioneer',
    icon: '🎖️'
  },
  {
    tier: 6,
    requiredXp: 1400,
    rewardType: 'xp',
    rewardTitle: '250 Bonus Orbit XP',
    rewardValue: 250,
    icon: '⚡'
  },
  {
    tier: 7,
    requiredXp: 1900,
    rewardType: 'badge',
    rewardTitle: 'Supernova Badge',
    rewardValue: 'supernova_badge',
    icon: '🪐'
  },
  {
    tier: 8,
    requiredXp: 2500,
    rewardType: 'creator_credits',
    rewardTitle: '500 Creator Credits',
    rewardValue: 500,
    icon: '💎'
  },
  {
    tier: 9,
    requiredXp: 3200,
    rewardType: 'freeze_token',
    rewardTitle: 'Dual Streak Freezes',
    rewardValue: 2,
    icon: '🛡️'
  },
  {
    tier: 10,
    requiredXp: 4000,
    rewardType: 'title',
    rewardTitle: 'Legendary: Master of Orbit',
    rewardValue: 'Master of Orbit',
    icon: '👑'
  }
];

class OrbitPassService {
  private claimedTiers: number[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.claimedTiers = Array.isArray(parsed) ? parsed : [];
      } else {
        this.claimedTiers = [];
      }
    } catch {
      this.claimedTiers = [];
    }
  }

  private saveToStorage() {
    try {
      const safe = Array.isArray(this.claimedTiers) ? this.claimedTiers : [];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    } catch (e) {
      console.error('Failed to save orbit pass state', e);
    }
  }

  public getSeasonInfo(): SeasonInfo {
    const msRemaining = SEASON_END.getTime() - Date.now();
    const daysRemaining = Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
    return {
      ...SEASON_META,
      daysRemaining
    };
  }

  public getTiers(userXp: number = 0): OrbitPassTier[] {
    const xp = typeof userXp === 'number' && !isNaN(userXp) ? userXp : 0;
    const claimed = Array.isArray(this.claimedTiers) ? this.claimedTiers : [];
    return BASE_TIERS.map(base => ({
      ...base,
      isUnlocked: xp >= base.requiredXp,
      isClaimed: claimed.includes(base.tier)
    }));
  }

  public getClaimableCount(userXp: number = 0): number {
    const tiers = this.getTiers(userXp);
    return tiers.filter(t => t.isUnlocked && !t.isClaimed).length;
  }

  public claimReward(tierNumber: number, userXp: number = 0): { success: boolean; tier?: OrbitPassTier; message: string } {
    const tierConfig = BASE_TIERS.find(t => t.tier === tierNumber);
    if (!tierConfig) {
      return { success: false, message: 'Tier not found' };
    }

    const xp = typeof userXp === 'number' && !isNaN(userXp) ? userXp : 0;
    if (xp < tierConfig.requiredXp) {
      return { success: false, message: `Reach ${tierConfig.requiredXp} XP to unlock this tier!` };
    }

    if (!Array.isArray(this.claimedTiers)) {
      this.claimedTiers = [];
    }

    if (this.claimedTiers.includes(tierNumber)) {
      return { success: false, message: 'Reward already claimed!' };
    }

    this.claimedTiers.push(tierNumber);
    this.saveToStorage();

    const claimedTier: OrbitPassTier = {
      ...tierConfig,
      isUnlocked: true,
      isClaimed: true
    };

    return {
      success: true,
      tier: claimedTier,
      message: `Claimed ${tierConfig.rewardTitle}! 🎉`
    };
  }
}

export const orbitPassService = new OrbitPassService();
