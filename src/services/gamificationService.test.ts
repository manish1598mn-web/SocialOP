import { describe, it, expect } from 'vitest';
import type { Achievement, User } from '../types';
import { calculateLevel, getLevelRankTitle, checkAchievements } from './gamificationService';

/**
 * CHARACTERISATION TESTS — Phase 0.
 *
 * These lock in the CURRENT behaviour of gamificationService so later phases can
 * see exactly what a change alters. Where the current behaviour is a known bug
 * (tracked in the Defect & Gap Register), the test asserts the buggy output and
 * is labelled so; when that defect is fixed the test is expected to fail and the
 * assertion should be updated deliberately.
 */

describe('calculateLevel — level curve', () => {
  it('level 1 at 0 XP, with the first requirement of 100', () => {
    const info = calculateLevel(0);
    expect(info.level).toBe(1);
    expect(info.currentXp).toBe(0);
    expect(info.nextLevelXp).toBe(100); // accumulated(0) + requirement(100)
    expect(info.progressPercent).toBe(0);
  });

  it('stays level 1 at 99 XP', () => {
    expect(calculateLevel(99).level).toBe(1);
  });

  it('reaches level 2 exactly at 100 XP', () => {
    const info = calculateLevel(100);
    expect(info.level).toBe(2);
    // requirement after level-up: floor(100 * 1.15 + 50) = 165
    expect(info.nextLevelXp).toBe(100 + 165);
  });

  it('follows the documented curve 100, 165, 239, 324 for early thresholds', () => {
    // A new level begins once xp REACHES accumulated + requirement.
    // Cumulative start-of-level thresholds: L2=100, L3=265, L4=504, L5=828.
    expect(calculateLevel(99).level).toBe(1);
    expect(calculateLevel(100).level).toBe(2);
    expect(calculateLevel(264).level).toBe(2); // one below the L3 threshold
    expect(calculateLevel(265).level).toBe(3); // 100 + 165
    expect(calculateLevel(504).level).toBe(4); // 100 + 165 + 239
    expect(calculateLevel(828).level).toBe(5); // 100 + 165 + 239 + 324
  });

  it('progressPercent is clamped to 0..100 and rounded', () => {
    const info = calculateLevel(150); // level 2, currentLevelXp = 50, requirement = 165
    expect(info.progressPercent).toBe(Math.round((50 / 165) * 100));
    expect(info.progressPercent).toBeGreaterThanOrEqual(0);
    expect(info.progressPercent).toBeLessThanOrEqual(100);
  });
});

describe('getLevelRankTitle — tier thresholds', () => {
  it.each([
    [1, 'Social Scout ⚡'],
    [4, 'Social Scout ⚡'],
    [5, 'Vibe Catalyst ✨'],
    [9, 'Vibe Catalyst ✨'],
    [10, 'Trend Setter ⭐'],
    [19, 'Trend Setter ⭐'],
    [20, 'Viral Maven 🔥'],
    [29, 'Viral Maven 🔥'],
    [30, 'Challenge Legend 👑'],
  ])('level %i -> %s', (level, title) => {
    expect(getLevelRankTitle(level).title).toBe(title);
  });
});

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 'u1',
    username: 'tester',
    displayName: 'Tester',
    avatar: '',
    bio: '',
    level: 1,
    xp: 0,
    nextLevelXp: 100,
    streakDays: 0,
    creatorCredits: 0,
    creatorScore: 0,
    creatorUnlocked: false,
    completedChallengesCount: 0,
    createdChallengesCount: 0,
    totalParticipantsSum: 0,
    connectedAccounts: [],
    loginMethods: [],
    ...overrides,
  };
}

function ach(id: string, maxProgress: number): Achievement {
  return {
    id,
    title: id,
    description: '',
    icon: '',
    progress: 0,
    maxProgress,
    isUnlocked: false,
    rewardXp: 0,
  };
}

describe('checkAchievements — progress mapping', () => {
  it('ach_01 tracks completedChallengesCount and unlocks at threshold', () => {
    const { updatedAchievements, newlyUnlocked } = checkAchievements(
      makeUser({ completedChallengesCount: 1 }),
      [ach('ach_01', 1)],
    );
    expect(updatedAchievements[0].isUnlocked).toBe(true);
    expect(newlyUnlocked.map(a => a.id)).toEqual(['ach_01']);
  });

  it('ach_02 and ach_08 both track streakDays', () => {
    const user = makeUser({ streakDays: 14 });
    const { updatedAchievements } = checkAchievements(user, [ach('ach_02', 7), ach('ach_08', 14)]);
    expect(updatedAchievements.every(a => a.isUnlocked)).toBe(true);
  });

  it('ach_06 now progresses from distinct platforms completed (A38 fixed)', () => {
    const { updatedAchievements, newlyUnlocked } = checkAchievements(
      makeUser(),
      [ach('ach_06', 4)],
      { distinctPlatformsCompleted: 4 },
    );
    expect(updatedAchievements[0].progress).toBe(4);
    expect(updatedAchievements[0].isUnlocked).toBe(true);
    expect(newlyUnlocked.map(a => a.id)).toEqual(['ach_06']);
  });

  it('ach_04 (participants) and ach_07 (own-challenge completions) now use distinct sources (A39 fixed)', () => {
    const user = makeUser({ totalParticipantsSum: 1000 });
    const { updatedAchievements } = checkAchievements(
      user,
      [ach('ach_04', 1000), ach('ach_07', 5000)],
      { maxCreatedChallengeCompletions: 5000 },
    );
    // ach_04 from totalParticipantsSum
    expect(updatedAchievements[0].progress).toBe(1000);
    expect(updatedAchievements[0].isUnlocked).toBe(true);
    // ach_07 from the separate created-challenge-completions stat
    expect(updatedAchievements[1].progress).toBe(5000);
    expect(updatedAchievements[1].isUnlocked).toBe(true);
  });

  it('already-unlocked achievements are returned untouched', () => {
    const unlocked: Achievement = { ...ach('ach_01', 1), isUnlocked: true, progress: 1 };
    const { newlyUnlocked, updatedAchievements } = checkAchievements(
      makeUser({ completedChallengesCount: 5 }),
      [unlocked],
    );
    expect(newlyUnlocked).toHaveLength(0);
    expect(updatedAchievements[0]).toBe(unlocked);
  });
});
