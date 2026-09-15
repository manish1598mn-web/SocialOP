import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * Verifies the storage-migration behaviour in ChallengeService's load path
 * (Phase 3b task 4). The service is a module singleton constructed on import,
 * so each case seeds localStorage then imports a fresh module instance.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('challengeService storage migration', () => {
  it('removes superseded legacy keys (v1 / chally_*) on load', async () => {
    localStorage.setItem('socialop_challenges_v1', '[]');
    localStorage.setItem('chally_user_v1', '{}');
    localStorage.setItem('socialop_notifications_v1', '[]');

    await freshService();

    expect(localStorage.getItem('socialop_challenges_v1')).toBeNull();
    expect(localStorage.getItem('chally_user_v1')).toBeNull();
    expect(localStorage.getItem('socialop_notifications_v1')).toBeNull();
  });

  it('recovers user-created challenges from an older version key (_v4)', async () => {
    const userChallenge = {
      id: 'ch_custom_1',
      title: 'My Custom Challenge',
      creatorId: 'usr_me',
      creatorName: 'Me',
      category: 'fun',
      platform: 'universal',
      contentType: 'post',
      status: 'published',
      acceptedCount: 0, activeCount: 0, completedCount: 0, dumpedCount: 0,
      createdAt: new Date().toISOString(),
    };
    // Only the older _v4 key exists (no current _v5 yet).
    localStorage.setItem('socialop_challenges_v4', JSON.stringify([userChallenge]));

    const svc = await freshService();
    const all = svc.getAllChallenges();

    // The user-created one is preserved, alongside the re-prepended seed set.
    expect(all.some(c => c.id === 'ch_custom_1')).toBe(true);
    expect(all.length).toBeGreaterThan(1);
  });

  it('a corrupt user record falls back to the initial user rather than throwing', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('socialop_user_v2', '{ this is not valid json');

    const svc = await freshService();
    // Does not throw; returns a usable user object.
    expect(svc.getUser()).toBeTruthy();
    expect(typeof svc.getUser().username).toBe('string');
  });

  it('a non-array proofs value is rejected in favour of the default', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('socialop_community_proofs_v2', JSON.stringify({ not: 'an array' }));

    const svc = await freshService();
    expect(Array.isArray(svc.getCommunityProofs())).toBe(true);
  });
});
