import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setPreference } from '../utils/preferences';

/**
 * C6's second half — the "Community Showcase" preference.
 *
 * The row promised that turning it off kept your proofs out of the public proof feed. It
 * wrote a key and read it back to draw its own switch, and `getCommunityProofs` — which
 * *is* the feed, backing `ShowcaseView`, the Home strip, the per-challenge proof panels
 * and the Home proof count — never consulted it (§9).
 *
 * The cost of the setting is asserted here too, deliberately: this build's feed contains
 * only the user's own submissions, so turning the preference off empties it. That is the
 * honest behaviour and the row's description says so; a test that only checked the filter
 * would hide the consequence.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

type Service = Awaited<ReturnType<typeof freshService>>;

let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

/** One completed challenge, which publishes exactly one proof. */
function submitOneProof(svc: Service) {
  const challenge = svc.getAllChallenges()[0];
  svc.completeChallenge(challenge.id, 'https://instagram.com/p/one');
  return challenge.id;
}

describe('by default the proofs are in the feed', () => {
  it('includes the user\'s own submission', async () => {
    const svc = await freshService();
    submitOneProof(svc);

    const feed = svc.getCommunityProofs();
    expect(feed).toHaveLength(1);
    expect(feed[0].submittedUrl).toBe('https://instagram.com/p/one');
  });

  it('stamps the proof with the author id, which is what the filter matches on', async () => {
    const svc = await freshService();
    submitOneProof(svc);

    // `CommunityProof.userId` existed and was never written, so the feed had no stable
    // way to identify the reader's own submissions — only a display name they can change.
    expect(svc.getCommunityProofs()[0].userId).toBe(svc.getUser().id);
  });
});

describe('with the preference off', () => {
  it('withholds the user\'s own proofs', async () => {
    const svc = await freshService();
    submitOneProof(svc);
    setPreference('publicShowcase', false);

    expect(svc.getCommunityProofs()).toHaveLength(0);
  });

  it('empties the per-challenge panel as well as the main feed', async () => {
    const svc = await freshService();
    const challengeId = submitOneProof(svc);
    setPreference('publicShowcase', false);

    // Both go through the same accessor, which is the point of filtering there: one
    // rule, so the Showcase and a challenge's proof panel cannot disagree.
    expect(svc.getCommunityProofs(challengeId)).toHaveLength(0);
  });

  it('still counts the proofs it is hiding, so the empty state can explain itself', async () => {
    const svc = await freshService();
    submitOneProof(svc);
    setPreference('publicShowcase', false);

    // "You have not submitted anything" and "your submissions are withheld" look
    // identical on screen and mean opposite things; this is what tells them apart.
    expect(svc.getOwnProofCount()).toBe(1);
  });

  it('re-reads the preference at call time rather than at load', async () => {
    const svc = await freshService();
    submitOneProof(svc);

    // The toggle in Settings changes this without reloading the app, so a value captured
    // at module load would leave the feed stale until the next visit.
    expect(svc.getCommunityProofs()).toHaveLength(1);
    setPreference('publicShowcase', false);
    expect(svc.getCommunityProofs()).toHaveLength(0);
    setPreference('publicShowcase', true);
    expect(svc.getCommunityProofs()).toHaveLength(1);
  });

  it('does not delete anything — turning it back on restores the feed', async () => {
    const svc = await freshService();
    submitOneProof(svc);
    setPreference('publicShowcase', false);
    setPreference('publicShowcase', true);

    // Withholding a row from a view is not a deletion, and the proofs survive a reload
    // either way.
    const reloaded = await freshService();
    expect(reloaded.getCommunityProofs()).toHaveLength(1);
  });
});
