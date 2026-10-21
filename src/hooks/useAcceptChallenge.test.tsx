import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAcceptChallenge } from './useAcceptChallenge';
import { challengeService } from '../services/challengeService';

const mockNavigateTo = vi.fn();
const mockRequireAuth = vi.fn();

vi.mock('../context/AppContext', () => ({
  useApp: () => ({
    user: { id: 'usr_guest', username: 'guest', isGuest: true, xp: 0, level: 1 },
    isGuest: true,
    activeChallenge: challengeService.getActiveChallenge(),
    navigateTo: mockNavigateTo,
    requireAuth: mockRequireAuth,
    currentView: 'home',
    acceptChallenge: (id: string) => {
      const res = challengeService.acceptChallenge(id);
      return Promise.resolve(res.success);
    }
  })
}));

describe('useAcceptChallenge - Guest User Access', () => {
  beforeEach(() => {
    localStorage.clear();
    const active = challengeService.getActiveChallenge();
    if (active) challengeService.dumpChallenge(active.id);
    challengeService.logout();
    mockNavigateTo.mockClear();
    mockRequireAuth.mockClear();
  });

  it('allows guest users to accept challenge directly without auth screen redirect', async () => {
    const challenges = challengeService.getAllChallenges();
    const targetChallenge = challenges[0];

    const { result } = renderHook(() => useAcceptChallenge());

    let accepted = false;
    await act(async () => {
      accepted = await result.current.confirmAccept(targetChallenge.id);
    });

    // Acceptance succeeded
    expect(accepted).toBe(true);
    // requireAuth was NOT called
    expect(mockRequireAuth).not.toHaveBeenCalled();
    // Challenge is recorded active in challengeService
    expect(challengeService.getActiveChallenge()?.id).toBe(targetChallenge.id);
  });

  it('navigates to active mission on requestAccept for guest users', async () => {
    const challenges = challengeService.getAllChallenges();
    const targetChallenge = challenges[1] || challenges[0];

    const { result } = renderHook(() => useAcceptChallenge());

    await act(async () => {
      result.current.requestAccept(targetChallenge.id);
      // Wait for nested Promise chain in requestAccept -> confirmAccept -> .then()
      await new Promise(resolve => setTimeout(resolve, 10));
    });

    expect(mockRequireAuth).not.toHaveBeenCalled();
    expect(mockNavigateTo).toHaveBeenCalledWith('active');
  });
});
