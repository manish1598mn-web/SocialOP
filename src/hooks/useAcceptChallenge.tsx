import { useCallback } from 'react';
import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';

interface UseAcceptChallengeResult {
  /** Accepts the challenge and navigates directly to the mission view. */
  requestAccept: (challengeId: string) => void;
  /** Direct accept returning a boolean promise. */
  confirmAccept: (challengeId: string) => Promise<boolean>;
  /** Left as null for backwards compatibility with call sites (no replace modal shown). */
  replaceDialog: ReactNode;
}

/**
 * Direct challenge acceptance flow (simple, frictionless style).
 * Accepting any challenge immediately sets it as active and navigates to the active mission.
 */
export function useAcceptChallenge(): UseAcceptChallengeResult {
  const { navigateTo, acceptChallenge } = useApp();

  const confirmAccept = useCallback(async (challengeId: string): Promise<boolean> => {
    return acceptChallenge(challengeId);
  }, [acceptChallenge]);

  const requestAccept = useCallback((challengeId: string) => {
    void acceptChallenge(challengeId).then(accepted => {
      if (accepted) navigateTo('active');
    });
  }, [acceptChallenge, navigateTo]);

  return { requestAccept, confirmAccept, replaceDialog: null };
}
