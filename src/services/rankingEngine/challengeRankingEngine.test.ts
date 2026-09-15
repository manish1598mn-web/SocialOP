import { describe, it, expect, beforeEach } from 'vitest';
import { challengeRankingEngine } from './challengeRankingEngine';
import type { Challenge, User, UserChallenge } from '../../types';

function makeUser(): User {
  return {
    id: 'u1', username: 'u1', displayName: 'U1', avatar: '', bio: '',
    level: 1, xp: 0, nextLevelXp: 100, streakDays: 0,
    creatorCredits: 0, creatorScore: 0, creatorUnlocked: false,
    completedChallengesCount: 0, createdChallengesCount: 0, totalParticipantsSum: 0,
    connectedAccounts: [], loginMethods: [],
    interests: ['fun'],
  };
}

let seq = 0;
function makeChallenge(overrides: Partial<Challenge> = {}): Challenge {
  seq += 1;
  return {
    id: `ch_${seq}`,
    title: `Challenge ${seq}`,
    description: '',
    platform: 'universal',
    contentType: 'post',
    category: 'fun',
    difficulty: 'easy',
    estimatedTime: '5 min',
    creatorId: 'creator',
    creatorName: 'Creator',
    creatorHandle: '@creator',
    status: 'published',
    acceptedCount: 0, activeCount: 0, completedCount: 0, dumpedCount: 0,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
  seq = 0;
});

describe('challengeRankingEngine.rankChallenges (Phase 6 fixes)', () => {
  it('returns up to the limit and never drops candidates below the available count (A41)', () => {
    const challenges = Array.from({ length: 12 }, () =>
      makeChallenge({ category: (['fun', 'social', 'creative', 'video'] as const)[seq % 4] }),
    );
    const ranked = challengeRankingEngine.rankChallenges(challenges, makeUser(), [], null, { limit: 10 });
    expect(ranked.length).toBe(10);
    // No duplicates were emitted (a dropped-then-refilled bug can duplicate).
    const ids = ranked.map(r => r.challenge.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('is deterministic — same inputs yield the same order (A43)', () => {
    const challenges = Array.from({ length: 8 }, () => makeChallenge());
    const a = challengeRankingEngine.rankChallenges(challenges, makeUser(), [], null, { limit: 8 });
    const b = challengeRankingEngine.rankChallenges(challenges, makeUser(), [], null, { limit: 8 });
    expect(a.map(r => r.challenge.id)).toEqual(b.map(r => r.challenge.id));
  });

  it('excludes the active challenge and the excludeId', () => {
    const [a, b, c] = [makeChallenge(), makeChallenge(), makeChallenge()];
    const ranked = challengeRankingEngine.rankChallenges([a, b, c], makeUser(), [], a.id, { excludeId: b.id });
    const ids = ranked.map(r => r.challenge.id);
    expect(ids).not.toContain(a.id);
    expect(ids).not.toContain(b.id);
    expect(ids).toContain(c.id);
  });

  it('no candidate carries a chain bucket (chains cut, A40)', () => {
    const challenges = Array.from({ length: 5 }, () => makeChallenge());
    const ranked = challengeRankingEngine.rankChallenges(challenges, makeUser(), [], null, {});
    expect(ranked.every(r => r.bucket !== ('chain' as unknown))).toBe(true);
  });

  it('getNextHeroChallenge returns the top-ranked challenge deterministically (A43)', () => {
    const challenges = Array.from({ length: 6 }, () => makeChallenge());
    const uc: UserChallenge[] = [];
    const first = challengeRankingEngine.getNextHeroChallenge(challenges, makeUser(), uc, null);
    const second = challengeRankingEngine.getNextHeroChallenge(challenges, makeUser(), uc, null);
    expect(first?.id).toBe(second?.id);
  });
});
