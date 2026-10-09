import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * The regression guard for §5's dump/undo and progress-persistence fixes.
 *
 * The three register rows this covers (2, 4 and 5) all describe the same tangle from
 * different angles, so the tests are grouped by the invariant each one actually
 * protects rather than by row number.
 *
 * The load-bearing property is that `undoDumpChallenge` is now the exact inverse of
 * `dumpChallenge`. `dumpChallenge` clears `activeChallengeId` and decrements
 * `activeCount`, but only when the dumped challenge was the active one; the inverse
 * previously restored neither. That asymmetry was not inert: the mission screen
 * worked around it by re-accepting the challenge in its undo callback, which — since
 * `acceptChallenge` had no already-accepted guard at the time — awarded +10 XP a second
 * time and pushed a duplicate `user_challenges` row. So the "undo does not steal a newer
 * active challenge" case below is not a nicety; it is what makes removing that
 * workaround safe. §7 has since added the guard, so the re-accept is now harmless as
 * well; the last case in this file asserts that.
 *
 * Row 5 is covered at the bottom, where the register's claim is wrong in both
 * directions: `progressStage` IS persisted (locally), and it is never sent to the
 * cloud — no cloud service mentions `user_challenges` at all, so that half of the
 * row is §0.2's single-player limitation rather than a broken write. There is no
 * assertion for the second half, because a unit test cannot see an absence in
 * another module; it is documented here so the row is not re-litigated from scratch.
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

describe('dumpChallenge on the active challenge', () => {
  it('clears the active slot and decrements activeCount', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    expect(svc.getActiveChallenge()?.id).toBe(first.id);
    expect(first.activeCount).toBe(1);

    svc.dumpChallenge(first.id);

    // This is the shape the inverse has to mirror. Both fields move together, and
    // only for a dump of the challenge that actually held the slot.
    expect(svc.getActiveChallenge()).toBeNull();
    expect(first.activeCount).toBe(0);
    expect(first.dumpedCount).toBe(1);
  });

  it('leaves both alone when the dumped challenge was not the active one', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.dumpChallenge(second.id);

    expect(svc.getActiveChallenge()?.id).toBe(first.id);
    expect(second.activeCount).toBe(0);
    expect(second.dumpedCount).toBe(1);
  });
});

describe('undoDumpChallenge is the inverse of dumpChallenge', () => {
  it('restores the active slot and activeCount for a dump that cleared them', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.dumpChallenge(first.id);
    svc.undoDumpChallenge(first.id);

    // Register row 4. `activeChallengeId` is the one the row names; `activeCount`
    // is the half it omits, and leaving it behind is what made the mission screen's
    // re-accept look correct.
    expect(svc.getActiveChallenge()?.id).toBe(first.id);
    expect(first.activeCount).toBe(1);
    expect(first.dumpedCount).toBe(0);
  });

  it('does not steal an active challenge accepted after the dump', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.dumpChallenge(first.id);

    // Inside the six-second undo-toast window the user takes a different challenge.
    svc.acceptChallenge(second.id);

    svc.undoDumpChallenge(first.id);

    // The undo must not take the slot back. Silently discarding `second` here is the
    // exact data loss `useAcceptChallenge` confirms before allowing a replacement,
    // and an undo button is not a place to smuggle one in.
    expect(svc.getActiveChallenge()?.id).toBe(second.id);
    expect(second.activeCount).toBe(1);

    // `first` is un-dumped — the dump record is gone and its counter reverted — but
    // it is not resurrected as the active challenge, and its participant count is
    // not inflated by one for a role it does not hold.
    expect(first.dumpedCount).toBe(0);
    expect(first.activeCount).toBe(0);
  });

  it('does not activate a challenge that was never active', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.dumpChallenge(second.id);

    // The case `DumpRecord.wasActive` exists for. The slot is free only in the sense
    // that nothing holds it — but `second` never held it either, so an undo that
    // inferred "the slot is empty, therefore put this back" would invent an active
    // challenge and a phantom participant.
    svc.undoDumpChallenge(second.id);

    expect(svc.getActiveChallenge()?.id).toBe(first.id);
    expect(second.activeCount).toBe(0);
    expect(second.dumpedCount).toBe(0);
  });

  it('removes the newest dump record for that challenge', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.dumpChallenge(first.id);
    svc.dumpChallenge(first.id);
    expect(first.dumpedCount).toBe(2);

    svc.undoDumpChallenge(first.id);

    // One undo undoes one dump, not all of them: the count and the stored history
    // both step back by exactly one.
    expect(first.dumpedCount).toBe(1);
    const stored = JSON.parse(localStorage.getItem('socialop_dump_history_v2') || '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].challengeId).toBe(first.id);

    // Which of the two records survived, asserted rather than assumed. The first
    // dump cleared the active slot (`wasActive: true`), the second did not — so
    // "the newest was spliced" means the `true` record is the one still here. A
    // length check alone would pass if the wrong end had been removed.
    expect(stored[0].wasActive).toBe(true);
  });

  it('records wasActive on the dump, so the inverse can be exact', async () => {
    const svc = await freshService();
    const [first, second] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.dumpChallenge(first.id);
    svc.dumpChallenge(second.id);

    const stored = JSON.parse(localStorage.getItem('socialop_dump_history_v2') || '[]');
    const byId = Object.fromEntries(stored.map((d: { challengeId: string }) => [d.challengeId, d]));

    // Without this flag on the record, by undo time the slot is already null and
    // there is no way to tell which of these two dumps cleared it.
    expect(byId[first.id].wasActive).toBe(true);
    expect(byId[second.id].wasActive).toBe(false);
  });

  it('is a no-op for an unknown challenge id', async () => {
    const svc = await freshService();

    expect(svc.undoDumpChallenge('ch_does_not_exist')).toEqual({});
  });
});

describe('updateChallengeProgress persistence', () => {
  it('writes progressStage and the stage timestamp to storage', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.updateChallengeProgress(first.id, 'creating');
    svc.updateChallengeProgress(first.id, 'posted');

    // Register row 5 claims this is "never persisted … advancing a stage can be a
    // no-op". It is persisted — in memory and in localStorage — so this assertion is
    // here to make a future change that stops writing it fail loudly rather than
    // quietly turning the row's claim into the truth.
    const stored = JSON.parse(localStorage.getItem('socialop_user_challenges_v2') || '[]');
    const record = stored.find((uc: { challengeId: string }) => uc.challengeId === first.id);

    expect(record.progressStage).toBe('posted');
    expect(record.progressTimestamps.accepted).toBeTruthy();
    expect(record.progressTimestamps.creating).toBeTruthy();
    expect(record.progressTimestamps.posted).toBeTruthy();
  });

  it('marks the record verified when the verified stage is written', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    svc.acceptChallenge(first.id);
    svc.updateChallengeProgress(first.id, 'verified');

    // This is the write the pipeline used to let a user trigger with four clicks and
    // no proof. The service behaviour is deliberate — VerificationView calls it after
    // a real check — so what changed is who can reach it, not what it does.
    expect(svc.getUserChallenge(first.id)?.status).toBe('verified');
  });
});

describe('acceptChallenge is idempotent per challenge (§7 landed this)', () => {
  it('reuses the record instead of duplicating it when the same challenge is accepted twice', async () => {
    const svc = await freshService();
    const [first] = svc.getAllChallenges();

    const xpBefore = svc.getUser().xp;
    const firstAccept = svc.acceptChallenge(first.id);
    const rowId = svc.getUserChallenge(first.id)?.id;
    const xpAfterFirst = svc.getUser().xp;
    const activeAfterFirst = svc.getChallengeById(first.id)?.activeCount;

    svc.dumpChallenge(first.id);
    const secondAccept = svc.acceptChallenge(first.id);

    // CHARACTERISATION, now of the fixed behaviour. This test used to assert the
    // opposite — that the second accept pushed a SECOND row and that `getUserChallenge`'s
    // `.find` therefore surfaced the older one — and §5 left a note saying exactly what
    // to do about it: "If §7 lands and this assertion starts failing, the duplicate is
    // gone and the note above can go too."
    //
    // The mission timer's concern goes with it. It reads `acceptedAt` from
    // `getUserChallenge`, and with one row per challenge there is no older row for it to
    // read by mistake. `acceptChallenge` additionally refreshes that field on a genuine
    // re-accept; that refresh is asserted in
    // `challengeService.completionGuards.test.ts`, where fake timers make the comparison
    // meaningful — two accepts in the same millisecond cannot be told apart by timestamp,
    // which is why this test uses row identity instead.
    const rows = svc.getUserChallenges().filter(uc => uc.challengeId === first.id);
    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe(rowId);

    // Paid once. The second accept reports 0, so no caller can print a second "+10 XP".
    expect(firstAccept.xpAwarded).toBeGreaterThan(0);
    expect(xpAfterFirst - xpBefore).toBe(firstAccept.xpAwarded);
    expect(secondAccept.xpAwarded).toBe(0);
    expect(svc.getUser().xp).toBe(xpAfterFirst);

    // `dumpChallenge` decrements `activeCount` for the active challenge; the re-accept
    // has to put it back, or the counter would say the challenge is not active while it
    // is the active one.
    expect(svc.getChallengeById(first.id)?.activeCount).toBe(activeAfterFirst);
  });
});
