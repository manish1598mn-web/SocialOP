import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * The regression guard for §6's proof-outcome threading.
 *
 * The proof a completion publishes used to carry `isVerified: false` and
 * `confidenceScore: 0` hardcoded, with the comment "Self-attested in this build".
 * That was true of the local pipeline and false of the cloud one, where the edge
 * function really has fetched the post and returned a 60–90 score — so the same
 * hardcoded pair was both an honest default and a discarded result.
 *
 * `completeChallenge` now takes an optional third argument carrying what actually
 * happened. The load-bearing property is the *default*: a second of these tests
 * pins `false`/0 for callers that pass nothing, because the tempting "fix" for the
 * badge in `ProofCard` is to make it always render, and this is the assertion that
 * would then fail. The other direction — a caller that passes an outcome gets it
 * stored — is tested because the value is otherwise computed and thrown away.
 *
 * What this file cannot see is that the *only* caller passing an outcome is the
 * cloud branch of `VerificationView`. That is a fact about one call site, and it is
 * the reason the local pipeline deliberately passes nothing: `simulateVerificationPipeline`
 * simulates its result, so a proof it blessed must not claim verification.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

// The service builds proof ids with `crypto.randomUUID()`. jsdom's crypto surface
// varies by version, so it is stubbed only when absent — a real implementation is
// left alone. Nothing here asserts on id values.
let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

describe('completeChallenge proof outcome', () => {
  it('stores a self-attested proof as unverified when the caller reports no outcome', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.completeChallenge(first.id, 'https://www.instagram.com/p/abc123/');

    const [proof] = svc.getCommunityProofs(first.id);

    // The default every non-cloud caller relies on. If a future change gives
    // unverified submissions a badge, it fails here first.
    expect(proof.isVerified).toBe(false);
    expect(proof.confidenceScore).toBe(0);
  });

  it('stores the outcome the caller reports', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.completeChallenge(first.id, 'https://www.instagram.com/p/abc123/', {
      confidenceScore: 74,
      isVerified: true
    });

    const [proof] = svc.getCommunityProofs(first.id);

    // 74 is the shape the edge function produces (60 base + 25 for a successful
    // oEmbed, capped at 90) and what ProofCard's badge prints.
    expect(proof.isVerified).toBe(true);
    expect(proof.confidenceScore).toBe(74);
  });

  it('honours an explicit false from a caller that checked and could not verify', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.completeChallenge(first.id, 'https://www.instagram.com/p/abc123/', {
      confidenceScore: 0,
      isVerified: false
    });

    const [proof] = svc.getCommunityProofs(first.id);

    // Distinct from passing nothing only in intent, but worth pinning: the code
    // uses `??`, not `||`, so an explicit `false` must survive rather than be
    // treated as absent.
    expect(proof.isVerified).toBe(false);
    expect(proof.confidenceScore).toBe(0);
  });

  it('writes the outcome to storage, so it survives a reload', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.completeChallenge(first.id, 'https://www.instagram.com/p/abc123/', {
      confidenceScore: 90,
      isVerified: true
    });

    // `CommunityProof` already declares both fields, and `isArrayOf` is a shallow
    // `Array.isArray` check, so older stored proofs without a meaningful score stay
    // readable — this asserts the new values round-trip rather than that the shape
    // changed.
    const stored = JSON.parse(localStorage.getItem('socialop_community_proofs_v2') || '[]');
    const record = stored.find((p: { challengeId: string }) => p.challengeId === first.id);

    expect(record.isVerified).toBe(true);
    expect(record.confidenceScore).toBe(90);

    const reloaded = await freshService();
    expect(reloaded.getCommunityProofs(first.id)[0].confidenceScore).toBe(90);
  });

  it('does not let the outcome leak onto a second, unrelated completion', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.completeChallenge(first.id, 'https://www.instagram.com/p/abc123/', {
      confidenceScore: 88,
      isVerified: true
    });

    svc.acceptChallenge(second.id);
    svc.completeChallenge(second.id, 'https://www.tiktok.com/@someone/video/123');

    // Two proofs, each with its own outcome — the argument is a parameter, not
    // state that persists between calls. `getCommunityProofs()` returns newest
    // first, so index 0 is `second`.
    const forSecond = svc.getCommunityProofs(second.id)[0];
    const forFirst = svc.getCommunityProofs(first.id)[0];

    expect(forSecond.isVerified).toBe(false);
    expect(forFirst.isVerified).toBe(true);
    expect(forFirst.confidenceScore).toBe(88);
  });
});
