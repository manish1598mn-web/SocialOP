import { describe, it, expect } from 'vitest';
import { computeCreatorScore, type CreatorScoreInputs } from './creatorScore';

/**
 * The guard for §8.1's headline row: the score that could not go below 80.
 *
 * `creatorScore` used to be `Math.min(100, Math.max(80, ...))` — a floor nothing could
 * pass through, so no amount of dumped challenges or safety reports could lower it, while
 * the Creator Terms promised both would. A test of the *service* would have to build up
 * state through several public methods to reach each case; the formula is a pure function
 * precisely so the whole curve can be stated here.
 *
 * The numbers asserted below are the calibration table in the plan. They are meant to be
 * brittle: if a weight changes, these fail, and whoever changes it should have to say what
 * the new curve is.
 */

/** Every field defaults to a user with nothing to their name. */
function score(overrides: Partial<CreatorScoreInputs> = {}): number {
  return computeCreatorScore({
    completedChallengesCount: 0,
    streakDays: 0,
    ownChallenges: [],
    reportsAgainstMyChallenges: 0,
    reportsAgainstMe: 0,
    ...overrides
  });
}

describe('a new account starts at the bottom', () => {
  it('scores 0 with no activity at all', () => {
    expect(score()).toBe(0);
  });

  it('scores 1 on the day the account is created', () => {
    // `signup()` grants streakDays: 1 and 100 Welcome XP. The welcome bounty is not a
    // creator achievement, so it does not appear in the score — and 80, the old default,
    // is now unreachable from here.
    expect(score({ streakDays: 1 })).toBe(1);
  });
});

describe('the score can fall', () => {
  const established = {
    completedChallengesCount: 25,
    streakDays: 20,
    ownChallenges: [{ completedCount: 25, dumpedCount: 2 }]
  };

  it('is not pinned to a floor the way it used to be', () => {
    // The regression this file exists for. Under `Math.max(80, ...)` every assertion in
    // this describe would fail against the same inputs.
    expect(score(established)).toBeGreaterThan(80);
    expect(score({ ...established, reportsAgainstMyChallenges: 1 })).toBeLessThan(80);
  });

  it('costs exactly 20 per report against the creator\'s work', () => {
    const base = score(established);

    expect(score({ ...established, reportsAgainstMyChallenges: 1 })).toBe(base - 20);
    expect(score({ ...established, reportsAgainstMyChallenges: 2 })).toBe(base - 40);
  });

  it('counts a report against the account the same as one against a challenge', () => {
    const base = score(established);

    expect(score({ ...established, reportsAgainstMe: 1 })).toBe(score({ ...established, reportsAgainstMyChallenges: 1 }));
    expect(score({ ...established, reportsAgainstMe: 1 })).toBe(base - 20);
  });

  it('reaches 0 on five reports, which is the end of the scale', () => {
    expect(score({ ...established, reportsAgainstMyChallenges: 5 })).toBe(0);
    expect(score({ ...established, reportsAgainstMyChallenges: 50 })).toBe(0);
  });

  it('drops to 0 on a challenge abandoned more often than it was finished', () => {
    // 5 people finished it; 40 walked away. This is the "high dump rate" the Creator
    // Terms name, and it outweighs everything else this creator has.
    const dumped = score({
      completedChallengesCount: 25,
      streakDays: 20,
      ownChallenges: Array.from({ length: 10 }, () => ({ completedCount: 5, dumpedCount: 40 }))
    });

    expect(dumped).toBe(0);
  });
});

describe('a dump only costs when it outnumbers the completions', () => {
  const healthy = { completedChallengesCount: 25, streakDays: 20 };

  it('charges nothing for a handful of skips on a busy challenge', () => {
    // The distinction the per-challenge rule exists for: subtracting raw dumps would
    // penalise a challenge that 40 people finished, which is a success.
    const withSkips = score({ ...healthy, ownChallenges: [{ completedCount: 40, dumpedCount: 3 }] });
    const withoutSkips = score({ ...healthy, ownChallenges: [{ completedCount: 40, dumpedCount: 0 }] });

    expect(withSkips).toBe(withoutSkips);
  });

  it('charges only for the dumps past one per completion', () => {
    // 12 dumps against 10 completions: 2 excess, at 3 points each.
    const excess = score({ ...healthy, ownChallenges: [{ completedCount: 10, dumpedCount: 12 }] });
    const clean = score({ ...healthy, ownChallenges: [{ completedCount: 10, dumpedCount: 10 }] });

    expect(clean - excess).toBe(6);
  });

  it('bounds completions per challenge so one hit cannot carry a score to 100', () => {
    // A single challenge with 1,000 completions contributes 50, not 2,000.
    const oneHit = score({ ownChallenges: [{ completedCount: 1000, dumpedCount: 0 }] });
    const capped = score({ ownChallenges: [{ completedCount: 25, dumpedCount: 0 }] });

    expect(oneHit).toBe(capped);
  });
});

describe('earning a tier requires publishing', () => {
  it('caps a pure participant at 45 — Bronze — however long they have played', () => {
    // The property that gives the tier table meaning. Completing challenges forever is a
    // 45-point activity, so Silver and above are reached by creating, matching each
    // tier's own benefit copy.
    for (const completed of [0, 1, 25, 100, 10_000]) {
      for (const streak of [0, 20, 500]) {
        expect(score({ completedChallengesCount: completed, streakDays: streak })).toBeLessThanOrEqual(45);
      }
    }

    expect(score({ completedChallengesCount: 25, streakDays: 20 })).toBe(45);
  });

  it('crosses into Silver by publishing', () => {
    const participant = score({ completedChallengesCount: 25, streakDays: 20 });
    const creator = score({
      completedChallengesCount: 25,
      streakDays: 20,
      ownChallenges: [{ completedCount: 0, dumpedCount: 0 }, { completedCount: 0, dumpedCount: 0 }]
    });

    expect(participant).toBe(45);
    expect(creator).toBe(53);
  });

  it('reaches Diamond only with an audience, not with output alone', () => {
    const prolific = score({
      completedChallengesCount: 25,
      streakDays: 20,
      ownChallenges: Array.from({ length: 10 }, () => ({ completedCount: 0, dumpedCount: 0 }))
    });

    // 45 participation + 40 for ten challenges = 85: Gold, and short of Diamond's 90.
    expect(prolific).toBe(85);

    // The same ten challenges, with three people having finished one of them:
    // 45 + 40 + 6 = 91.
    const withAudience = score({
      completedChallengesCount: 25,
      streakDays: 20,
      ownChallenges: Array.from({ length: 10 }, (_, idx) =>
        idx === 0 ? { completedCount: 3, dumpedCount: 0 } : { completedCount: 0, dumpedCount: 0 }
      )
    });

    expect(withAudience).toBe(91);
  });
});

describe('the result is always a score out of 100', () => {
  it('clamps absurd inputs at both ends', () => {
    expect(score({
      completedChallengesCount: 10_000,
      streakDays: 10_000,
      ownChallenges: Array.from({ length: 100 }, () => ({ completedCount: 1000, dumpedCount: 0 }))
    })).toBe(100);

    expect(score({
      ownChallenges: Array.from({ length: 100 }, () => ({ completedCount: 0, dumpedCount: 10_000 }))
    })).toBe(0);
  });

  it('never returns a fraction, a negative or a NaN', () => {
    const inputs: Array<Partial<CreatorScoreInputs>> = [
      {},
      { completedChallengesCount: -50, streakDays: -5 },
      { reportsAgainstMyChallenges: -3, reportsAgainstMe: -3 },
      { ownChallenges: [{ completedCount: -10, dumpedCount: -10 }] },
      { completedChallengesCount: 3, streakDays: 4, ownChallenges: [{ completedCount: 7, dumpedCount: 2 }] }
    ];

    for (const input of inputs) {
      const result = score(input);
      expect(Number.isInteger(result)).toBe(true);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(100);
    }
  });
});
