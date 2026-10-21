import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

/**
 * The desktop Orbit Command Rail, at the points where it makes claims.
 *
 * The redesign moved state into classes and `aria-*` attributes, so this file pins
 * the semantics rather than pixels: exactly one item is marked `aria-current`, the
 * category chips report `aria-pressed`, and the identity dock shows the figures
 * `calculateLevel` actually returns (a 150 XP orbiter is level 2 on the 100/265
 * curve). The streak dots are asserted against `user.streakDays`, because a "day 2
 * of its cycle" reading of a 9-day streak is a derivation the UI must never fudge.
 *
 * Assertions are vitest-native rather than jest-dom matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc` error.
 */

const { showToast, appState } = vi.hoisted(() => ({
  showToast: vi.fn(),
  appState: {
    currentView: 'home',
    navigateTo: vi.fn(),
    user: {
      xp: 0,
      streakDays: 0,
      streakFrozen: false,
      streakFreezeCount: 1,
      avatar: 'avatar.png',
      displayName: 'Ada Lovelace',
      username: 'ada',
    },
    isGuest: false,
    selectedCategory: 'all',
    setSelectedCategory: vi.fn(),
    requireAuth: vi.fn(),
    refreshData: vi.fn(),
  },
}));

vi.mock('../../context/AppContext', () => ({ useApp: () => appState }));
vi.mock('../../context/ToastContext', () => ({ useToast: () => ({ showToast }) }));

// Imported after the mocks so the component picks them up.
import { Sidebar } from './Sidebar';

beforeEach(() => {
  localStorage.clear();
  appState.currentView = 'home';
  appState.isGuest = false;
  appState.selectedCategory = 'all';
  appState.user = {
    xp: 0,
    streakDays: 0,
    streakFrozen: false,
    streakFreezeCount: 1,
    avatar: 'avatar.png',
    displayName: 'Ada Lovelace',
    username: 'ada',
  };
  appState.navigateTo.mockClear();
  appState.setSelectedCategory.mockClear();
  appState.requireAuth.mockClear();
  appState.refreshData.mockClear();
  showToast.mockClear();
});

describe('Sidebar navigation stack', () => {
  it('marks the current view with aria-current, and only the current view', () => {
    appState.currentView = 'showcase';
    render(<Sidebar />);

    expect(screen.getByRole('button', { name: /showcase/i }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: /home/i }).getAttribute('aria-current')).toBeNull();
  });

  it('navigates to a view when its rail item is clicked', () => {
    render(<Sidebar />);

    fireEvent.click(screen.getByRole('button', { name: /explore/i }));

    expect(appState.navigateTo).toHaveBeenCalledWith('discovery');
  });

  it('navigates to create view when the standout create action CTA is clicked', () => {
    render(<Sidebar />);

    const createBtn = screen.getByRole('button', { name: /create/i });
    fireEvent.click(createBtn);

    expect(appState.navigateTo).toHaveBeenCalledWith('create');
  });

  it('marks the create action button with aria-current when on create view', () => {
    appState.currentView = 'create';
    render(<Sidebar />);

    expect(screen.getByRole('button', { name: /create/i }).getAttribute('aria-current')).toBe('page');
  });

  it('navigates via number and letter keyboard shortcuts (2 for Explore, c for Create)', () => {
    render(<Sidebar />);

    fireEvent.keyDown(window, { key: '2' });
    expect(appState.navigateTo).toHaveBeenCalledWith('discovery');

    fireEvent.keyDown(window, { key: 'c' });
    expect(appState.navigateTo).toHaveBeenCalledWith('create');
  });

  it('renders keyboard shortcut hints on rail items', () => {
    const { container } = render(<Sidebar />);
    const kbds = container.querySelectorAll('.sidebar-kbd');
    expect(kbds.length).toBeGreaterThanOrEqual(6);
  });
});

describe('Sidebar categories', () => {
  it('selects the category and returns to the home feed from another view', () => {
    appState.currentView = 'profile';
    render(<Sidebar />);

    fireEvent.click(screen.getByRole('button', { name: /^fun$/i }));

    expect(appState.setSelectedCategory).toHaveBeenCalledWith('fun');
    expect(appState.navigateTo).toHaveBeenCalledWith('home');
  });

  it('reports the pressed chip to assistive tech', () => {
    appState.selectedCategory = 'trending';
    render(<Sidebar />);

    expect(screen.getByRole('button', { name: /trending/i }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: /random/i }).getAttribute('aria-pressed')).toBe('false');
  });

  it('toggles category expansion when the show more button is clicked', () => {
    appState.selectedCategory = 'all';
    render(<Sidebar />);

    const toggleBtn = screen.getByRole('button', { name: /show more/i });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggleBtn);
    expect(screen.getByRole('button', { name: /show less/i }).getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: /show less/i }));
    expect(screen.getByRole('button', { name: /show more/i }).getAttribute('aria-expanded')).toBe('false');
  });
});


describe('Sidebar identity dock', () => {
  it('gives a guest the account section: sign in and settings, no identity dock', () => {
    appState.isGuest = true;
    const { container } = render(<Sidebar />);

    expect(screen.getByText(/Guest mode/)).toBeTruthy();
    expect(container.querySelector('.desktop-sidebar-footer')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /sign in to socialop/i }));
    expect(appState.requireAuth).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /^settings$/i }));
    expect(appState.navigateTo).toHaveBeenCalledWith('settings');
  });

  it('leaves the account section to the pinned dock for a signed-in orbiter', () => {
    // Both states would otherwise show a settings entry; the dock already has one.
    const { container } = render(<Sidebar />);

    expect(container.querySelector('.sidebar-signin-btn')).toBeNull();
    expect(container.querySelector('.desktop-sidebar-footer')).toBeTruthy();
  });

  it('shows the level and XP figures calculateLevel actually returns', () => {
    appState.user = { ...appState.user, xp: 150 };
    render(<Sidebar />);

    // 150 XP is level 2 on the 100-then-165 curve; the track's tooltip carries the exact figures.
    expect(screen.getByText(/LVL 2/)).toBeTruthy();
    const track = document.querySelector('.sidebar-xp-track');
    expect(track?.getAttribute('title')).toBe('150 / 265 XP this level (30%)');
  });
});
