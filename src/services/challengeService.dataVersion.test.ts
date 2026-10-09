import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * Covers the accessor §3 added and the service behaviour it exists to work around.
 *
 * `getDataVersion()` is exposed so render-layer memos can depend on *data*
 * changing. They previously depended on the identity of the `user` object that
 * `refreshData()` rebuilds on every call, which changed on refreshes where nothing
 * the ranking reads had moved — and, worse, would not have changed for a data
 * mutation that bypassed `refreshData()`.
 *
 * The second case documents finding B: accepting a second challenge silently
 * replaces the first. That is why `useAcceptChallenge` confirms a replacement
 * rather than letting the button do it. The test is written to FAIL if someone
 * later adds the cleanup to the service — at which point the confirmation is no
 * longer guarding data loss and should be reconsidered.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

// The service builds UserChallenge ids with `crypto.randomUUID()`. jsdom's crypto
// surface varies by version, so it is stubbed only when absent — a real
// implementation is left alone. Nothing here asserts on id values.
let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

describe('challengeService.getDataVersion', () => {
  it('does not change when nothing but reads happen', async () => {
    const svc = await freshService();
    const before = svc.getDataVersion();

    svc.getAllChallenges();
    svc.getAllChallenges();
    svc.getUser();
    svc.getActiveChallenge();

    expect(svc.getDataVersion()).toBe(before);
  });

  it('is the same version getAllChallenges caches against', async () => {
    const svc = await freshService();

    // The cache must hand back a stable reference while the version is unchanged —
    // this is the property that lets a memo depend on the version and still keep
    // reference equality between renders (C14).
    const first = svc.getAllChallenges();
    expect(svc.getAllChallenges()).toBe(first);

    svc.acceptChallenge(svc.getAllChallenges()[0].id);

    expect(svc.getAllChallenges()).not.toBe(first);
  });

  it('increments on a persisted mutation', async () => {
    const svc = await freshService();
    const before = svc.getDataVersion();

    svc.acceptChallenge(svc.getAllChallenges()[0].id);

    // Greater-than rather than exactly one: `acceptChallenge` persists more than
    // once (`addActivity` saves on its own, and a level-up adds another), so the
    // counter can advance by several. Only its *movement* is contractual — memos
    // invalidate on any change.
    expect(svc.getDataVersion()).toBeGreaterThan(before);
  });
});

describe('challengeService.acceptChallenge replacement (finding B)', () => {
  it('replaces the active challenge without closing the previous one', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.acceptChallenge(second.id);

    // The second accept took over...
    expect(svc.getActiveChallenge()?.id).toBe(second.id);

    // ...and the first was left dangling: its user_challenge is still 'accepted'
    // with no route back to it, and its activeCount still counts a participant who
    // has moved on. THIS IS THE BEHAVIOUR useAcceptChallenge CONFIRMS BEFORE
    // ALLOWING — if a future change closes the old record here, this assertion is
    // the signal that the confirmation dialog has become unnecessary.
    expect(svc.getUserChallenge(first.id)?.status).toBe('accepted');
    expect(first.activeCount).toBe(1);

    // Both challenges keep the accept they were given, which is why the counts
    // are not simply wrong — the first one's is just no longer true of anyone.
    expect(second.activeCount).toBe(1);
  });
});
