import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * The guard for §8.3's Pause button.
 *
 * `Challenge.status` was declared, set to `'published'` at creation, and never written
 * again — while `challengeRankingEngine.ts:109` already dropped `'paused'` from
 * discovery. So the rule existed with no state to test, and the Pause button in
 * `CreatorStatsCard` moved a `useState` and toasted "Challenge paused ⏸" without
 * touching the record. Its `onToggleStatus` prop was optional and neither call site
 * passed it.
 *
 * `setChallengeStatus` is that missing write path. These tests cover the three things it
 * has to be true of: it persists, it refuses challenges the user does not own, and it
 * connects to the rule the ranking engine already implemented.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

/**
 * A guest who has earned the right to publish: one completion, one credit, then a
 * challenge of their own.
 */
function createOwnChallenge(svc: Awaited<ReturnType<typeof freshService>>) {
  svc.completeChallenge(svc.getAllChallenges()[0].id, 'https://instagram.com/p/first');

  return svc.createChallenge({
    title: 'A challenge of my own',
    description: 'Do the thing.',
    platform: 'universal',
    category: 'fun'
  }).challenge;
}

describe('challengeService.setChallengeStatus', () => {
  it('changes the status and the change survives a reload', async () => {
    const svc = await freshService();
    const mine = createOwnChallenge(svc);
    expect(mine.status).toBe('published');

    svc.setChallengeStatus(mine.id, 'paused');

    // The point of the fix: the record changed, not just the component.
    expect(svc.getChallengeById(mine.id)?.status).toBe('paused');

    const reloaded = await freshService();
    expect(reloaded.getChallengeById(mine.id)?.status).toBe('paused');
  });

  it('resumes a paused challenge', async () => {
    const svc = await freshService();
    const mine = createOwnChallenge(svc);

    svc.setChallengeStatus(mine.id, 'paused');
    svc.setChallengeStatus(mine.id, 'published');

    expect(svc.getChallengeById(mine.id)?.status).toBe('published');
  });

  it('does not bump the data version when nothing changes', async () => {
    const svc = await freshService();
    const mine = createOwnChallenge(svc);
    const before = svc.getDataVersion();

    // The button only ever offers a status the challenge is not in, but a no-op request
    // must not invalidate every memo keyed to the version.
    expect(svc.setChallengeStatus(mine.id, 'published')).not.toBeNull();

    expect(svc.getDataVersion()).toBe(before);
  });

  it('refuses a challenge the user did not create, and writes nothing', async () => {
    const svc = await freshService();
    const notMine = svc.getAllChallenges().find(c => c.creatorId !== svc.getUser().id);
    expect(notMine).toBeDefined();
    const statusBefore = notMine!.status;
    const versionBefore = svc.getDataVersion();

    // Someone else's challenge cannot be retitled by a local write.
    expect(svc.setChallengeStatus(notMine!.id, 'paused')).toBeNull();

    expect(svc.getChallengeById(notMine!.id)?.status).toBe(statusBefore);
    expect(svc.getDataVersion()).toBe(versionBefore);
  });

  it('returns null for a challenge that does not exist', async () => {
    const svc = await freshService();

    expect(svc.setChallengeStatus('ch_nonexistent', 'paused')).toBeNull();
  });
});

describe('a paused challenge leaves the ranking', () => {
  it('is dropped from discovery, which is what the rule was always for', async () => {
    const svc = await freshService();
    const mine = createOwnChallenge(svc);

    // Imported after `freshService()` so this is the same engine instance the service
    // itself holds — the arrangement the real discovery feed uses.
    const { challengeRankingEngine } = await import('./rankingEngine/challengeRankingEngine');
    // The limit is deliberately far above the catalogue size (the seeds are ~175
    // challenges). This asserts *eligibility*, not position: with a realistic limit a
    // brand-new challenge with no engagement would be truncated out of the feed on score
    // and the `toContain` below would fail for a reason that has nothing to do with pausing.
    const ranked = () => challengeRankingEngine
      .rankChallenges(svc.getAllChallenges(), svc.getUser(), svc.getUserChallenges(), null, { limit: 10_000 })
      .map(entry => entry.challenge.id);

    expect(ranked()).toContain(mine.id);

    svc.setChallengeStatus(mine.id, 'paused');
    expect(ranked()).not.toContain(mine.id);

    svc.setChallengeStatus(mine.id, 'published');
    expect(ranked()).toContain(mine.id);
  });
});
