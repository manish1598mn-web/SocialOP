import { describe, it, expect, beforeEach, vi } from 'vitest';
import { calculateLevel } from './gamificationService';

/**
 * The regression guard for §7's completion and reward guards.
 *
 * Two register rows were marked 🔴, both the same shape: a path that could be walked
 * twice and paid twice. `acceptChallenge` had no already-accepted guard, so a repeat
 * accept awarded the accept bonus again and pushed a second `user_challenges` row;
 * `completeChallenge` had no already-completed guard, so a repeat completion awarded
 * 100 XP and a creator credit again, bumped `completedCount` and `completedChallengesCount`
 * a second time, re-derived `creatorScore`, and published a duplicate proof.
 *
 * The reason these are client-side fixes rather than a migration is the thing worth
 * remembering about this section: **the server already refuses both.** `xp_grants` is
 * `UNIQUE (user_id, reason, ref)` (20260923_grant_xp.sql:55) and `award_completion`
 * returns `alreadyAwarded` when a completed row exists (20260917_award_xp.sql:73-86).
 * So the client was the only half paying twice — and because the local total is
 * optimistic, a repeat click did not even show as extra XP for long: the next server
 * read took it back, leaving the duplicate rows and the inflated counters behind.
 *
 * The other load-bearing property here is `getDataVersion()` on `leaderboardService`.
 * It exists because quest state does not live in `challengeService`, so its version
 * does not move when a quest advances — see the tests at the bottom, which pin the
 * exact conditions the quest card's memo depends on.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

async function freshLeaderboardService() {
  vi.resetModules();
  const mod = await import('./leaderboardService');
  return mod.leaderboardService;
}

// The service builds ids with `crypto.randomUUID()`. jsdom's crypto surface varies by
// version, so it is stubbed only when absent — a real implementation is left alone.
let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

describe('acceptChallenge pays once per challenge', () => {
  it('still awards for a DIFFERENT challenge, so the guard is not a global one-shot', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    const firstResult = svc.acceptChallenge(first.id);
    const xpAfterFirst = svc.getUser().xp;
    const secondResult = svc.acceptChallenge(second.id);

    expect(firstResult.xpAwarded).toBeGreaterThan(0);
    expect(secondResult.xpAwarded).toBeGreaterThan(0);
    expect(svc.getUser().xp).toBe(xpAfterFirst + secondResult.xpAwarded);
    expect(svc.getUserChallenges().filter(uc => uc.challengeId === second.id)).toHaveLength(1);
  });

  it('refreshes acceptedAt on a genuine re-accept, so the mission timer restarts', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-09-24T09:00:00.000Z'));
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    const firstAcceptedAt = svc.getUserChallenge(first.id)?.acceptedAt;
    expect(firstAcceptedAt).toBeTruthy();

    // Nine hours later the user walks away and comes back. The row is reused, so the
    // timer would otherwise report time served on a mission that had been dumped.
    vi.setSystemTime(new Date('2026-09-24T18:00:00.000Z'));
    svc.dumpChallenge(first.id);
    svc.acceptChallenge(first.id);

    const reAcceptedAt = svc.getUserChallenge(first.id)?.acceptedAt;
    expect(new Date(reAcceptedAt!).getTime()).toBeGreaterThan(new Date(firstAcceptedAt!).getTime());
  });

  it('does not reactivate a challenge that is already completed', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.completeChallenge(first.id, 'https://www.instagram.com/p/abc123/');
    const xpAfterCompletion = svc.getUser().xp;
    expect(svc.getActiveChallenge()).toBeNull();

    const reAccept = svc.acceptChallenge(first.id);

    // Succeeds so callers navigate normally, but changes nothing: a finished challenge
    // is not the active one, no counters move, and no XP is paid.
    expect(reAccept.success).toBe(true);
    expect(reAccept.xpAwarded).toBe(0);
    expect(svc.getUser().xp).toBe(xpAfterCompletion);
    expect(svc.getActiveChallenge()).toBeNull();
    expect(svc.getUserChallenges().filter(uc => uc.challengeId === first.id)).toHaveLength(1);
  });
});

describe('completeChallenge pays once per challenge', () => {
  it('refuses a second completion and grants nothing for it', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();
    const url = 'https://www.instagram.com/p/abc123/';

    svc.acceptChallenge(first.id);
    const creditsAfterAccept = svc.getUser().creatorCredits;

    const firstResult = svc.completeChallenge(first.id, url);
    const xpAfterCompletion = svc.getUser().xp;
    const creditsAfterCompletion = svc.getUser().creatorCredits;
    const completedCountAfterFirst = svc.getChallengeById(first.id)?.completedCount;

    expect(firstResult.success).toBe(true);
    expect(firstResult.xpEarned).toBeGreaterThan(0);
    expect(creditsAfterCompletion).toBe(creditsAfterAccept + 1);

    const secondResult = svc.completeChallenge(first.id, url);

    expect(secondResult.success).toBe(false);
    expect(secondResult.xpEarned).toBe(0);
    expect(secondResult.creatorCreditEarned).toBe(0);
    expect(secondResult.creatorModeUnlocked).toBe(false);

    // Nothing moved on the second attempt: not the XP, not the credit, not the
    // challenge counter, and not the proof feed.
    expect(svc.getUser().xp).toBe(xpAfterCompletion);
    expect(svc.getUser().creatorCredits).toBe(creditsAfterCompletion);
    expect(svc.getChallengeById(first.id)?.completedCount).toBe(completedCountAfterFirst);
    expect(svc.getCommunityProofs(first.id)).toHaveLength(1);
    expect(svc.getUserChallenges().filter(uc => uc.challengeId === first.id)).toHaveLength(1);
  });

  it('still completes a different challenge after one is finished', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.completeChallenge(first.id, 'https://www.instagram.com/p/abc123/');

    svc.acceptChallenge(second.id);
    const secondResult = svc.completeChallenge(second.id, 'https://www.tiktok.com/@someone/video/123');

    expect(secondResult.success).toBe(true);
    expect(secondResult.xpEarned).toBeGreaterThan(0);
    expect(svc.getCommunityProofs(second.id)).toHaveLength(1);
  });
});

describe('addXp reports whether the award levelled the user up', () => {
  it('returns true when the award crosses the threshold and false when it does not', async () => {
    const svc = await freshService();

    const xpBefore = svc.getUser().xp;
    const xpToNextLevel = calculateLevel(xpBefore).nextLevelXp - xpBefore;
    expect(xpToNextLevel).toBeGreaterThan(0);

    expect(svc.addXp(xpToNextLevel)).toBe(true);
    // Exactly on the threshold now, so the next single point cannot cross it.
    expect(svc.addXp(1)).toBe(false);
  });

  it('returns false for a small award that stays inside the current level', async () => {
    const svc = await freshService();

    expect(svc.addXp(1)).toBe(false);
    expect(svc.addXp(1)).toBe(false);
  });
});

describe('leaderboardService.getDataVersion', () => {
  it('moves for quest progress, which challengeService cannot see', async () => {
    const leaderboard = await freshLeaderboardService();
    const before = leaderboard.getDataVersion();

    leaderboard.recordQuestSignal('quest_03');

    // This is the whole reason the accessor exists: `recordQuestSignal` writes to the
    // leaderboard's own storage key and never calls into `challengeService`, so
    // `challengeService.getDataVersion()` is unchanged by it.
    expect(leaderboard.getDataVersion()).toBeGreaterThan(before);
  });

  it('moves when a quest is claimed', async () => {
    const leaderboard = await freshLeaderboardService();
    leaderboard.recordQuestSignal('quest_03', 3);
    const beforeClaim = leaderboard.getDataVersion();

    const claim = leaderboard.claimQuestReward('quest_03');

    expect(claim.success).toBe(true);
    expect(leaderboard.getDataVersion()).toBeGreaterThan(beforeClaim);
  });

  it('does not move on a read', async () => {
    const leaderboard = await freshLeaderboardService();
    const before = leaderboard.getDataVersion();

    leaderboard.getDailyQuests();
    leaderboard.getDailyQuests();

    // A version that ticked on read would make every consumer that calls it in the
    // render body and memoises on it re-render forever.
    expect(leaderboard.getDataVersion()).toBe(before);
  });
});
