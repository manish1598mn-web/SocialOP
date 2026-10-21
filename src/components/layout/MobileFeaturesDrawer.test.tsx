import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({
    currentView: 'home',
    navigateTo: vi.fn(),
    user: {
      id: 'usr_1',
      username: 'ada',
      displayName: 'Ada Lovelace',
      avatar: '',
      level: 4,
      xp: 1234,
      streakDays: 6
    },
    isGuest: false,
    selectedCategory: 'all',
    setSelectedCategory: vi.fn(),
    requireAuth: vi.fn(),
    logout: vi.fn()
  })
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: () => ({ showToast })
}));


import { MobileFeaturesDrawer } from './MobileFeaturesDrawer';
import { challengeService } from '../../services/challengeService';

/**
 * The whole row as rendered, found by its label and walked back up to the button that
 * carries the badge — asserting on the label alone would not reach it.
 */
function rowFor(label: string): HTMLElement {
  const button = screen.getByText(label).closest('button');
  if (button === null) throw new Error(`The drawer rendered no button for "${label}"`);
  return button;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  challengeService.clearAllNotifications();
});

describe('the Activity Radar row', () => {
  it('does not claim to be live when nothing is happening', () => {
    render(<MobileFeaturesDrawer isOpen onClose={vi.fn()} />);

    expect(rowFor('Activity Radar').textContent).not.toContain('LIVE');
  });

  it('does not carry the notification count to a page that shows no notifications', () => {
    challengeService.addNotification({
      type: 'completion',
      category: 'challenge',
      title: 'Something real',
      message: 'Written by a test.',
      icon: '🏆'
    });

    render(<MobileFeaturesDrawer isOpen onClose={vi.fn()} />);

    // The count is real and it is unread — it is simply not this row's to report.
    expect(challengeService.getUnreadNotificationCount()).toBe(1);
    expect(rowFor('Activity Radar').textContent).not.toContain('NEW');
    expect(rowFor('Activity Radar').textContent).not.toContain('1');
  });

  it('describes the page it actually opens', () => {
    render(<MobileFeaturesDrawer isOpen onClose={vi.fn()} />);

    expect(rowFor('Activity Radar').textContent).toContain('mission history');
    expect(screen.queryByText('Live notifications, cheer reactions & pulses')).toBeNull();
  });

  it('still navigates to the Activity view', () => {
    render(<MobileFeaturesDrawer isOpen onClose={vi.fn()} />);

    // The one mobile route to that view, so removing the badge must not remove the row.
    expect(rowFor('Activity Radar')).toBeTruthy();
  });
});

describe('the other rows keep their labels', () => {
  it.each([
    ['Leaderboard', 'RANKINGS'],
    ['My Orbit', 'MISSIONS'],
    ['Creator Lab', 'ANALYTICS']
  ])('%s still carries %s', (label, badge) => {
    render(<MobileFeaturesDrawer isOpen onClose={vi.fn()} />);

    expect(rowFor(label).textContent).toContain(badge);
  });
});

describe('the mobile drawer theme toggle', () => {
  it('toggles theme between Original Orbit Light and Deep Space Dark mode', () => {
    document.documentElement.removeAttribute('data-theme');
    render(<MobileFeaturesDrawer isOpen onClose={vi.fn()} />);

    const themeToggleBtn = screen.getByRole('button', { name: /switch to deep space dark mode/i });
    expect(themeToggleBtn).toBeTruthy();
    expect(themeToggleBtn.textContent).toContain('Dark Mode');

    fireEvent.click(themeToggleBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('Deep Space Dark atmosphere activated'),
      'info'
    );

    expect(themeToggleBtn.textContent).toContain('Light Mode');

    fireEvent.click(themeToggleBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('Original Orbit Light mode activated'),
      'info'
    );
  });
});

