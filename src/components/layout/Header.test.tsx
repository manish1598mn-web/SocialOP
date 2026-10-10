import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';

/**
 * §10's stale badge, at the bell.
 *
 * The header read `getUnreadNotificationCount()` in its render body and nothing ever
 * told it to render again. The count therefore moved only when something unrelated
 * re-rendered the header, and three of the notification writers never call
 * `refreshData()`: `checkStreakRisk` runs on load, and `reportChallenge` / `reportUser`
 * run from a modal. A real unread alert could sit behind a badge reading 0.
 *
 * The load-bearing case is the third one below — a notification written straight to the
 * service, with `refreshData` mocked out and asserted not to have been called. `act()`
 * flushes React work that has been scheduled; it does not invent work that was never
 * scheduled, so that test fails against the old render-time read and passes only when
 * the component actually subscribes.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error. `CreatorStatsCard.test.tsx` carries the same note.
 */

const { refreshData, requireAuth, navigateTo, mockAppState } = vi.hoisted(() => ({
  refreshData: vi.fn(),
  requireAuth: vi.fn(),
  navigateTo: vi.fn(),
  mockAppState: {
    isGuest: false
  }
}));
const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({
    user: {
      id: 'usr_1',
      username: 'ada',
      displayName: 'Ada Lovelace',
      avatar: 'https://example.test/ada.png',
      level: 4,
      xp: 1234,
      streakDays: 6
    },
    isGuest: mockAppState.isGuest,
    currentView: 'home',
    navigateTo,
    requireAuth,
    logout: vi.fn(),
    refreshData
  })
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: () => ({ showToast })
}));

import { Header } from './Header';
import { challengeService } from '../../services/challengeService';

/** The number the bell is showing, or '' when it is showing no badge. */
function bellBadge(): string {
  return screen.getByTitle('Notifications').textContent ?? '';
}

function addNotification(title: string): void {
  challengeService.addNotification({
    type: 'completion',
    category: 'challenge',
    title,
    message: 'Written by a test.',
    icon: '🏆'
  });
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  refreshData.mockClear();
  requireAuth.mockClear();
  navigateTo.mockClear();
  mockAppState.isGuest = false;
  challengeService.clearAllNotifications();
});

describe('the bell badge reports the record', () => {
  it('shows nothing when nothing is unread', () => {
    render(<Header />);

    expect(bellBadge()).toBe('');
  });

  it('shows the real unread count', () => {
    addNotification('First');
    addNotification('Second');

    render(<Header />);

    expect(bellBadge()).toBe('2');
  });

  it('does not count what has already been read', () => {
    addNotification('First');
    addNotification('Second');
    const [newest] = challengeService.getNotifications();
    challengeService.markNotificationRead(newest.id);

    render(<Header />);

    expect(bellBadge()).toBe('1');
  });
});

describe('the badge follows the service rather than the render tree', () => {
  it('appears when a notification is written without refreshData', () => {
    render(<Header />);
    expect(bellBadge()).toBe('');

    // The new notification is written where the old code could not see it: no
    // `refreshData()`, no navigation, no other state change. The bell is the only thing
    // that learns about it.
    act(() => { addNotification('Streak at risk'); });

    expect(bellBadge()).toBe('1');
    expect(refreshData).not.toHaveBeenCalled();
  });

  it('keeps up across several writes', () => {
    render(<Header />);

    act(() => { addNotification('First'); });
    act(() => { addNotification('Second'); });
    act(() => { addNotification('Third'); });

    expect(bellBadge()).toBe('3');
  });

  it('clears when everything is marked read', () => {
    addNotification('First');
    render(<Header />);
    expect(bellBadge()).toBe('1');

    act(() => { challengeService.markAllNotificationsRead(); });

    expect(bellBadge()).toBe('');
  });

  it('empties when the drawer is cleared', () => {
    addNotification('First');
    render(<Header />);
    expect(bellBadge()).toBe('1');

    act(() => { challengeService.clearAllNotifications(); });

    expect(bellBadge()).toBe('');
  });
});

describe('visual theme toggle in header', () => {
  it('renders theme switcher and toggles between Deep Space Dark and Original Light mode', () => {
    document.documentElement.removeAttribute('data-theme');
    render(<Header />);

    const toggleBtn = screen.getByRole('button', { name: /switch to original light mode/i });
    expect(toggleBtn).toBeDefined();

    // Click to toggle to Light Mode
    fireEvent.click(toggleBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('Original Orbit Light mode activated'),
      'info'
    );

    // Click again to toggle back to Deep Space Dark Mode
    fireEvent.click(toggleBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('Deep Space Dark atmosphere activated'),
      'info'
    );
  });
});

describe('guest mode sign in in header', () => {
  it('renders the Sign In button when isGuest is true and invokes requireAuth on click', () => {
    mockAppState.isGuest = true;
    render(<Header />);

    const signInBtn = screen.getByRole('button', { name: /sign in/i });
    expect(signInBtn).toBeDefined();

    fireEvent.click(signInBtn);
    expect(navigateTo).toHaveBeenCalledWith('auth');
  });
});

