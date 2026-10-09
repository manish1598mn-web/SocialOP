import { describe, it, expect, beforeEach } from 'vitest';
import { preferenceProfileService, ALL_CATEGORIES } from './preferenceProfileService';
import { INTEREST_CHIPS } from '../../utils/interestChips';
import type { User } from '../../types';

/**
 * The regression guard for §2/B6.
 *
 * Onboarding collected interests as chip *labels* and stored them verbatim, but
 * `initializeProfile` looks each one up as a lowercased `ChallengeCategory`. Five of
 * the nine labels — "Funny", "Social Media", "Challenges", "Photography", "Music" —
 * were therefore never found, and the `if (creatorStyles[key] !== undefined)` guard
 * dropped them without a word.
 *
 * The consequence was not cosmetic: two of the three default selections were among
 * the dropped ones, so a brand-new user's feed was ranked on two interests instead
 * of three. Nothing failed, nothing logged — the affinity was simply absent.
 *
 * The chips now carry an explicit `category`, and this file proves the mapping is
 * total rather than partial.
 */

const COLD_START: Record<string, number> = {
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

const makeUser = (interests: string[]): User => ({
  id: 'usr_test',
  username: 'tester',
  displayName: 'Tester',
  avatar: '',
  bio: '',
  xp: 0,
  level: 1,
  streakDays: 1,
  nextLevelXp: 100,
  creatorCredits: 0,
  creatorScore: 0,
  creatorUnlocked: false,
  completedChallengesCount: 0,
  createdChallengesCount: 0,
  totalParticipantsSum: 0,
  interests
} as User);

beforeEach(() => {
  localStorage.clear();
});

describe('INTEREST_CHIPS categories are real categories', () => {
  it('every chip maps to a ChallengeCategory the ranking engine knows', () => {
    for (const chip of INTEREST_CHIPS) {
      expect(
        ALL_CATEGORIES.includes(chip.category),
        `chip "${chip.label}" maps to "${chip.category}", which is not a real category`
      ).toBe(true);
    }
  });

  it('covers all nine categories, so no chip selection is a no-op', () => {
    const mapped = new Set(INTEREST_CHIPS.map(c => c.category));
    expect([...ALL_CATEGORIES].sort()).toEqual([...mapped].sort());
  });
});

describe('every chip raises its category affinity (§2/B6)', () => {
  it.each(INTEREST_CHIPS.map(c => [c.label, c.category] as const))(
    '"%s" boosts %s above the cold-start baseline',
    (_label, category) => {
      const profile = preferenceProfileService.initializeProfile(makeUser([category]));

      expect(profile.creatorStyles[category]).toBeGreaterThan(COLD_START[category]);
    }
  );
});

describe('the labels would not have worked — why the mapping is explicit', () => {
  it('drops a bare label, which is what the wizard used to send', () => {
    // The exact value onboarding stored before this change. It is not a category, so
    // the boost is skipped and the affinity stays at its cold-start value.
    const profile = preferenceProfileService.initializeProfile(makeUser(['Funny']));

    expect(profile.creatorStyles.fun).toBe(COLD_START.fun);
  });

  it('the two defaults that were dropped would have left the feed under-ranked', () => {
    // Onboarding defaulted to ['Funny', 'Creative', 'Video']. Under the old labels
    // only 'creative' and 'video' landed, so this is the real shape of the bug: two
    // of three selections doing nothing.
    const asSentThen = preferenceProfileService.initializeProfile(makeUser(['Funny', 'Creative', 'Video']));
    expect(asSentThen.creatorStyles.fun).toBe(COLD_START.fun);
    expect(asSentThen.creatorStyles.creative).toBeGreaterThan(COLD_START.creative);
    expect(asSentThen.creatorStyles.video).toBeGreaterThan(COLD_START.video);

    // What it sends now: all three land.
    const asSent = preferenceProfileService.initializeProfile(makeUser(['fun', 'creative', 'video']));
    expect(asSent.creatorStyles.fun).toBeGreaterThan(COLD_START.fun);
    expect(asSent.creatorStyles.creative).toBeGreaterThan(COLD_START.creative);
    expect(asSent.creatorStyles.video).toBeGreaterThan(COLD_START.video);
  });
});
