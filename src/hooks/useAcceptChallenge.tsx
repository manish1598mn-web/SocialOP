import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';

interface UseAcceptChallengeResult {
  /** Guards, accepts, and navigates to the mission on success. For the common
   *  fire-and-forget case: feed grids, the spotlight card, recommendation rails. */
  requestAccept: (challengeId: string) => void;
  /** The same guards without the navigation, so a caller that owns its own
   *  transition (the hero's accept animation) can drive it. Resolves true only if
   *  the challenge was actually accepted — false covers a guest sent to sign-in, a
   *  replace awaiting confirmation, and a genuine failure alike, so a caller must
   *  treat false as "do not continue", never as "it broke". */
  confirmAccept: (challengeId: string) => Promise<boolean>;
  /**
   * The replace confirmation. Must be rendered inside the caller's tree — a hook
   * cannot render it, so a caller that never includes this node can silently lose
   * the guard on that screen.
   */
  replaceDialog: ReactNode;
}

/**
 * The one way a challenge gets accepted from a feed.
 *
 * Three things have to happen and only the first is obvious.
 *
 * 1. `acceptChallenge` returns a `boolean`, and three of the four original call
 *    sites discarded it and navigated to the mission screen unconditionally — so a
 *    failed accept still moved the user onto an empty screen. Nothing navigates
 *    here unless the accept reported success.
 *
 * 2. Accepting a second challenge silently replaces the first.
 *    `challengeService.acceptChallenge` assigns `activeChallengeId` with no check
 *    and pushes a fresh `UserChallenge` without closing the previous one, which is
 *    left at status `'accepted'` with no route back to it from the UI. That is data
 *    loss triggered by an ordinary-looking button, so it is confirmed first. This
 *    hook guards the loss; it does not repair it — closing the old record is a
 *    service-level change, deliberately not made here.
 *
 * 3. Guests must not reach step 2 at all. That gate is enforced in
 *    `AppContext.acceptChallenge`, because a call site could bypass this hook. The
 *    check here is a UX short-circuit: without it, a guest who already has an
 *    active challenge from an earlier build would be asked to confirm replacing it
 *    and only then be sent to sign in.
 */
export function useAcceptChallenge(): UseAcceptChallengeResult {
  const { isGuest, activeChallenge, navigateTo, acceptChallenge, requireAuth, currentView } = useApp();
  const [pendingReplaceId, setPendingReplaceId] = useState<string | null>(null);

  const confirmAccept = useCallback(async (challengeId: string): Promise<boolean> => {
    if (isGuest) {
      requireAuth(currentView);
      return false;
    }
    if (activeChallenge && activeChallenge.id !== challengeId) {
      setPendingReplaceId(challengeId);
      return false;
    }
    // Re-accepting the challenge already active is not a replacement — it is the
    // duplicate-accept case. The service has no idempotency guard for it (out of
    // scope here) but it must not be dressed up as a replace confirmation.
    return acceptChallenge(challengeId);
  }, [isGuest, activeChallenge, requireAuth, currentView, acceptChallenge]);

  const requestAccept = useCallback((challengeId: string) => {
    void confirmAccept(challengeId).then(accepted => {
      if (accepted) navigateTo('active');
    });
  }, [confirmAccept, navigateTo]);

  // Deliberately does not go through `confirmAccept`: the user has just answered
  // the replace question, so re-running the guard would reopen the same dialog.
  const replaceConfirmed = useCallback(() => {
    const challengeId = pendingReplaceId;
    setPendingReplaceId(null);
    if (!challengeId) return;
    void acceptChallenge(challengeId).then(accepted => {
      if (accepted) navigateTo('active');
    });
  }, [pendingReplaceId, acceptChallenge, navigateTo]);

  const replaceDialog = (
    <ConfirmationDialog
      isOpen={pendingReplaceId !== null}
      variant="warning"
      title="Replace your active challenge?"
      message={
        activeChallenge
          ? `You are part-way through "${activeChallenge.title}". Accepting this one ends it, and you will not be able to go back to it.`
          : ''
      }
      confirmLabel="Replace it"
      cancelLabel="Keep going"
      onConfirm={replaceConfirmed}
      onCancel={() => setPendingReplaceId(null)}
      onClose={() => setPendingReplaceId(null)}
    />
  );

  return { requestAccept, confirmAccept, replaceDialog };
}
