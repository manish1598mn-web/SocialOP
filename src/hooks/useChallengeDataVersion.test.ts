import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { challengeService } from '../services/challengeService';
import { useChallengeDataVersion } from './useChallengeDataVersion';
import type { NotificationItem } from '../types';

/**
 * §10's one structural fix: the bell's badge could not update.
 *
 * `Header` read `getUnreadNotificationCount()` in its render body and nothing told it
 * when to render again, so the count only ever moved when something unrelated happened
 * to re-render the header. Three writers never call `refreshData()` — `checkStreakRisk`
 * on load, `reportChallenge` and `reportUser` from a modal — so a real unread alert
 * could sit behind a badge reading 0.
 *
 * The subscription is fired from `saveToStorage`, the choke point every mutation already
 * passes through, rather than from a list of mutators: `resetAllData` replaces the
 * notification list from 1,400 lines away, and `checkStreakRisk` writes through
 * `addNotification` during module construction.
 *
 * The snapshot is the version counter, not the notification array, and the test that
 * matters most here is the mark-as-read one. `markNotificationRead` mutates a
 * notification **in place**, so an array snapshot comes back with the same identity and
 * React skips the update — the exact bug this exists to prevent, reintroduced by a
 * plausible-looking implementation.
 *
 * The singleton is used directly rather than a `vi.resetModules()` reload, because the
 * hook imports React and re-evaluating React mid-file would be the hazard, not the fix.
 * State is reset by clearing the store instead.
 */

let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
  // The module ships with three seed notifications; every case below counts from zero.
  challengeService.clearAllNotifications();
});

function addOne(title = 'A real notification'): NotificationItem {
  challengeService.addNotification({
    type: 'completion',
    category: 'challenge',
    title,
    message: 'Written by a test.',
    icon: '🏆'
  });
  const [added] = challengeService.getNotifications();
  return added;
}

describe('the hook reports the service version', () => {
  it('starts at the version the service holds', () => {
    const { result } = renderHook(() => useChallengeDataVersion());

    expect(result.current).toBe(challengeService.getDataVersion());
  });

  it('does not move when only reads happen', () => {
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => {
      challengeService.getNotifications();
      challengeService.getUnreadNotificationCount();
    });

    // A version that ticked on read would re-render every subscriber forever.
    expect(result.current).toBe(before);
  });

  it('does not move when nothing happens at all', () => {
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => {});

    expect(result.current).toBe(before);
  });
});

describe('every notification mutation wakes the subscriber', () => {
  it('on add', () => {
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => { addOne(); });

    expect(result.current).toBeGreaterThan(before);
  });

  it('on mark one read, which mutates the record in place', () => {
    const added = addOne();
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => { challengeService.markNotificationRead(added.id); });

    // The case an array snapshot would miss: `getNotifications()` hands back the same
    // array, mutated, so React would bail out of the update and the badge would keep the
    // number it had before the user cleared it.
    expect(result.current).toBeGreaterThan(before);
  });

  it('on mark all read', () => {
    addOne();
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => { challengeService.markAllNotificationsRead(); });

    expect(result.current).toBeGreaterThan(before);
  });

  it('on remove one', () => {
    const added = addOne();
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => { challengeService.removeNotification(added.id); });

    expect(result.current).toBeGreaterThan(before);
  });

  it('on clear all', () => {
    addOne();
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => { challengeService.clearAllNotifications(); });

    expect(result.current).toBeGreaterThan(before);
  });

  it('on a reset, which replaces the list from far away', () => {
    addOne();
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => { challengeService.resetAllData(); });

    // `resetAllData` swaps `notifications` for the seed list 1,400 lines from the
    // notification block. Firing from `saveToStorage` is what makes this one covered
    // without anyone remembering to add it to a list.
    expect(result.current).toBeGreaterThan(before);
  });

  it('on a mutation that has nothing to do with notifications', () => {
    const { result } = renderHook(() => useChallengeDataVersion());
    const before = result.current;

    act(() => {
      challengeService.addActivity({
        id: 'act_1',
        type: 'milestone',
        title: 'Something else changed',
        description: 'Written by a test.',
        timestamp: new Date().toISOString(),
        icon: '🏆'
      });
    });

    // Broader than the badge needs, and deliberately: the alternative is a list of
    // mutators to keep in step, which is the defect this replaces.
    expect(result.current).toBeGreaterThan(before);
  });
});

describe('the subscription is torn down', () => {
  it('delivers to every listener, and stops after unsubscribe', () => {
    const probe = vi.fn();
    const unsubscribe = challengeService.subscribeToChanges(probe);

    act(() => { addOne(); });
    expect(probe).toHaveBeenCalledTimes(1);

    unsubscribe();
    act(() => { addOne(); });

    expect(probe).toHaveBeenCalledTimes(1);
  });

  it('leaves no listener behind when the component unmounts', () => {
    const probe = vi.fn();
    challengeService.subscribeToChanges(probe);

    const { unmount } = renderHook(() => useChallengeDataVersion());
    unmount();
    probe.mockClear();

    act(() => { addOne(); });

    // Exactly one, from the probe. Two would mean the hook's own listener outlived the
    // component that owns it, which is how a store leaks a render into an unmounted tree.
    expect(probe).toHaveBeenCalledTimes(1);
  });
});
