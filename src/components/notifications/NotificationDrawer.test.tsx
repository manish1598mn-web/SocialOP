import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';

/**
 * §10's two fabricated controls, at the drawer that shipped them.
 *
 * "Simulate Live Push Notification" wrote a hard-coded event straight into the user's own
 * inbox — *"A member cheered your proof"*, *"+1 Creator Credit Unlocked"* — so a user could
 * manufacture achievements that never happened. Beside it, "Live Feed: Active" was a toggle
 * over a simulation whose event pool was an empty array, so it could not change anything.
 * Both are gone, along with the simulation machinery behind them.
 *
 * The second half of the file is the reason the drawer's own reads were a defect too: it
 * read the notification list in its render body, so a notification written while it was
 * open — the streak check on load, or a report filed from another modal — would not appear
 * until something unrelated re-rendered it.
 *
 * `Modal` renders inline rather than through a portal, so `screen` queries reach the
 * drawer's content directly.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error. `CreatorStatsCard.test.tsx` carries the same note.
 */

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({ navigateTo: vi.fn(), refreshData: vi.fn() })
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: () => ({ showToast: vi.fn() })
}));

import { NotificationDrawer } from './NotificationDrawer';
import { challengeService } from '../../services/challengeService';

function addNotification(title: string): void {
  challengeService.addNotification({
    type: 'completion',
    category: 'challenge',
    title,
    message: 'Written by a test.',
    icon: '🏆'
  });
}

function renderDrawer() {
  const onClose = vi.fn();
  render(<NotificationDrawer isOpen onClose={onClose} />);
  return onClose;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  challengeService.clearAllNotifications();
});

describe('the fabricated controls are gone', () => {
  it('offers no way to write a notification by hand', () => {
    renderDrawer();

    expect(screen.queryByText('Simulate Live Push Notification')).toBeNull();
  });

  it('offers no simulation of a live feed', () => {
    renderDrawer();

    // The toggle's whole label, either way round, and the title it carried.
    expect(screen.queryByText(/Live Feed/)).toBeNull();
    expect(screen.queryByTitle(/live simulation/)).toBeNull();
  });

  it('keeps the controls that act on real notifications', () => {
    addNotification('Something real');
    renderDrawer();

    // The ribbon lost the simulation toggle, not the actions beside it.
    expect(screen.getByText('Mark Read')).toBeTruthy();
    expect(screen.getByTitle('Clear all notifications')).toBeTruthy();
  });

  it('lists only what the store holds', () => {
    addNotification('Something real');
    renderDrawer();

    expect(screen.getByText('Something real')).toBeTruthy();
    expect(screen.getByText(/1 new/)).toBeTruthy();
  });
});

describe('the drawer reads the record, and re-reads it', () => {
  it('shows a notification written while it is open', () => {
    renderDrawer();
    expect(screen.queryByText('Arrived later')).toBeNull();

    // No parent re-render, no refreshData: this is the subscription doing the work.
    act(() => { addNotification('Arrived later'); });

    expect(screen.getByText('Arrived later')).toBeTruthy();
  });

  it('drops a notification the user dismisses', () => {
    addNotification('Dismiss me');
    renderDrawer();

    fireEvent.click(screen.getByTitle('Dismiss'));

    expect(screen.queryByText('Dismiss me')).toBeNull();
  });

  it('empties itself when the user clears all', () => {
    addNotification('Only one');
    renderDrawer();

    fireEvent.click(screen.getByTitle('Clear all notifications'));

    expect(screen.queryByText('Only one')).toBeNull();
    expect(screen.getByText('All Caught Up!')).toBeTruthy();
  });

  it('marks everything read, and the count goes with it', () => {
    addNotification('Only one');
    renderDrawer();
    expect(screen.getByText(/1 new/)).toBeTruthy();

    fireEvent.click(screen.getByText('Mark Read'));

    expect(challengeService.getUnreadNotificationCount()).toBe(0);
    expect(screen.queryByText(/1 new/)).toBeNull();
  });
});
