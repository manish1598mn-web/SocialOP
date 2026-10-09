import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * The wiring half of §8.1 — `creatorScore.test.ts` covers the curve, this covers the
 * claim that the score is *derived on every write* rather than asserted at one call site.
 *
 * That distinction is the whole of the register's row. The score used to be recomputed in
 * exactly one place, `completeChallenge`, so accepting, creating, dumping and reporting
 * all left it where it was — the number on screen described a user who had not done the
 * things they had done. It is now brought up to date centrally, in `saveToStorage`, which
 * every mutation already funnels through.
 *
 * The tests below are chosen to be paths the old code did *not* recompute on, plus the
 * two ways a stale value could survive: an explicit set, and a value already on disk.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

/**
 * `STORAGE_KEYS.USER`. The service keeps its key table private, and this is the only test
 * that has to write a key rather than go through a method — the point being to prove the
 * load path replaces a stored figure.
 */
const USER_KEY = 'socialop_user_v2';

let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

/** Complete `count` distinct challenges, the way a participant earns standing. */
function completeSome(svc: Awaited<ReturnType<typeof freshService>>, count: number) {
  svc.getAllChallenges()
    .slice(0, count)
    .forEach((challenge, idx) => {
      svc.completeChallenge(challenge.id, `https://instagram.com/p/proof-${idx}`);
    });
}

/** Two completions, a 20-day streak and one published challenge — a base of 26. */
function establishedCreator(svc: Awaited<ReturnType<typeof freshService>>) {
  svc.applyServerProgress({ streak: 20 });
  completeSome(svc, 2);
  return svc.createChallenge({
    title: 'A challenge of my own',
    description: 'Do the thing.',
    platform: 'universal',
    category: 'fun'
  }).challenge;
}

describe('a new account starts at the bottom', () => {
  it('gives a guest with no activity a score of 0', async () => {
    const svc = await freshService();

    expect(svc.getUser().creatorScore).toBe(0);
  });

  it('lands a new signup on 1, not the old literal 80', async () => {
    const svc = await freshService();

    // `signup` grants streakDays: 1 and 100 Welcome XP. The welcome bounty is not a
    // creator achievement, so the score is 1 — and 80, which every account used to be
    // handed, is now something a user has to earn.
    svc.signup('google', { username: 'ada', displayName: 'Ada Lovelace' });

    expect(svc.getUser().creatorScore).toBe(1);
    expect(svc.getUser().creatorScore).not.toBe(80);
  });
});

describe('the score follows the actions that change it', () => {
  it('rises when the user completes a challenge', async () => {
    const svc = await freshService();
    const before = svc.getUser().creatorScore;

    svc.completeChallenge(svc.getAllChallenges()[0].id, 'https://instagram.com/p/first');

    expect(svc.getUser().creatorScore).toBe(before + 1);
  });

  it('rises when the user publishes a challenge', async () => {
    const svc = await freshService();
    svc.completeChallenge(svc.getAllChallenges()[0].id, 'https://instagram.com/p/first');
    const before = svc.getUser().creatorScore;

    svc.createChallenge({
      title: 'A challenge of my own',
      description: 'Do the thing.',
      platform: 'universal',
      category: 'fun'
    });

    expect(svc.getUser().creatorScore).toBe(before + 4);
  });

  it('falls by 20 when a challenge the user created is reported', async () => {
    const svc = await freshService();
    const mine = establishedCreator(svc);
    const before = svc.getUser().creatorScore;

    // The register's row, stated as the behaviour it wanted: a safety report on the
    // creator's own work costs, and the old `Math.max(80, ...)` made this impossible.
    svc.reportChallenge(mine.id, 'Unsafe');

    expect(before - svc.getUser().creatorScore).toBe(20);
  });

  it('falls when a challenge the user created is dumped past its completions', async () => {
    const svc = await freshService();
    const mine = establishedCreator(svc);
    const before = svc.getUser().creatorScore;

    // `dumpChallenge` is a path the old code never recomputed on, and one of its two
    // counters is the "high dump rate" the Creator Terms name.
    for (let i = 0; i < 5; i += 1) {
      svc.dumpChallenge(mine.id, 'Too difficult');
    }

    // Five dumps against zero completions: five excess dumps at 3 points each.
    expect(before - svc.getUser().creatorScore).toBe(15);
  });

  it('restores the score exactly when the dump is undone', async () => {
    const svc = await freshService();
    const mine = establishedCreator(svc);
    const before = svc.getUser().creatorScore;

    // The inverse path is a separate mutation, so it is a separate chance for the score
    // to be left describing a state that no longer exists.
    svc.dumpChallenge(mine.id, 'Too difficult');
    expect(svc.getUser().creatorScore).toBe(before - 3);

    svc.undoDumpChallenge(mine.id);
    expect(svc.getUser().creatorScore).toBe(before);
  });
});

describe('a score the user did not earn does not survive', () => {
  it('replaces a hand-set score on the next write', async () => {
    const svc = await freshService();

    // `updateUserProfile` is the general "write these fields" entry point, used by the
    // profile and onboarding forms. The derived value wins, because deriving it centrally
    // is the only thing that keeps it true — a stored 80 is exactly what §8.1 removes.
    svc.updateUserProfile({ creatorScore: 80 });

    expect(svc.getUser().creatorScore).toBe(0);
  });

  it('replaces a stored score on load', async () => {
    // The value an existing user is carrying in localStorage today. This replaces the
    // special case that used to live in `loadFromStorage` (`if guest && no creations →
    // 0`), which reached the right answer for guests only; the general rule reaches the
    // same answer for a guest and the correct one for everyone else.
    localStorage.setItem(USER_KEY, JSON.stringify({
      id: 'usr_legacy',
      username: 'legacy',
      displayName: 'Legacy Orbiter',
      isGuest: true,
      creatorScore: 80,
      completedChallengesCount: 0,
      createdChallengesCount: 0,
      streakDays: 0
    }));

    const svc = await freshService();

    expect(svc.getUser().creatorScore).toBe(0);
  });
});
