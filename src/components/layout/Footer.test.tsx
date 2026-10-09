import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

/**
 * The footer's bottom utility bar, at the point where it makes claims.
 *
 * Each chip reports something real and is asserted against its real source: the
 * Online/Offline chip mirrors window connectivity events, the mode chip reads
 * `isCloudConfigured()` (pinned to local here so the assertion does not depend on
 * whatever .env the checkout happens to carry), Back to top scrolls the window and
 * honours the in-app reduced-motion override, and the Search chip re-emits the
 * Header's Ctrl+K shortcut instead of pretending to own search state it cannot reach.
 *
 * The five dialogs the footer hosts are stubbed to null: they have their own opening
 * paths elsewhere and none of the assertions below concerns them.
 *
 * Assertions are vitest-native rather than jest-dom matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error. `CreatorStatsCard.test.tsx` and others carry the same note.
 */

const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({
    user: { id: 'usr_1', username: 'ada', displayName: 'Ada Lovelace', avatar: '' },
    isGuest: false,
    navigateTo: vi.fn(),
    requireAuth: vi.fn(),
    refreshData: vi.fn(),
    updateUserProfile: vi.fn(),
  }),
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: () => ({ showToast }),
}));

// The mode chip must be deterministic regardless of the environment this suite runs in.
vi.mock('../../services/supabaseClient', () => ({
  isCloudConfigured: () => false,
  supabase: null,
}));

vi.mock('../safety/ModerationCenterModal', () => ({ ModerationCenterModal: () => null }));
vi.mock('../creator/CreatorTermsModal', () => ({ CreatorTermsModal: () => null }));
vi.mock('../common/PersonaSelectorModal', () => ({ PersonaSelectorModal: () => null }));
vi.mock('../gamification/TrophyRoomModal', () => ({ TrophyRoomModal: () => null }));
vi.mock('../common/ConfirmationDialog', () => ({ ConfirmationDialog: () => null }));

// Imported after the mocks so the component picks up the stubbed modules.
import { Footer } from './Footer';

// jsdom implements neither matchMedia (used by usePwaInstall) nor scrollTo.
function stubBrowserGaps() {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
}

beforeEach(() => {
  localStorage.clear();
  stubBrowserGaps();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Footer bottom utility bar', () => {
  it('prints the exact build version beside the wordmark', () => {
    render(<Footer />);

    expect(screen.getByTitle('Build version').textContent).toBe(`v${__APP_VERSION__}`);
  });

  it('reports local storage mode when no backend is configured', () => {
    render(<Footer />);

    expect(screen.getByText('Local Mode')).toBeTruthy();
    expect(screen.getByText('Online')).toBeTruthy();
  });

  it('tracks connectivity events instead of assuming a status', () => {
    render(<Footer />);

    fireEvent(window, new Event('offline'));
    expect(screen.getByText('Offline')).toBeTruthy();

    fireEvent(window, new Event('online'));
    expect(screen.getByText('Online')).toBeTruthy();
  });

  it('scrolls the window back to the top', () => {
    render(<Footer />);

    fireEvent.click(screen.getByRole('button', { name: /back to top/i }));

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('honours the reduced-motion override by scrolling without animation', () => {
    localStorage.setItem('socialop_reduced_motion', 'true');
    render(<Footer />);

    fireEvent.click(screen.getByRole('button', { name: /back to top/i }));

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });

  it('opens universal search by re-emitting the Header\'s Ctrl+K shortcut', () => {
    render(<Footer />);
    const listener = vi.fn();
    window.addEventListener('keydown', listener);

    fireEvent.click(screen.getByRole('button', { name: /open universal search/i }));

    expect(listener).toHaveBeenCalledTimes(1);
    const event = listener.mock.calls[0][0] as KeyboardEvent;
    expect(event.key).toBe('k');
    expect(event.ctrlKey).toBe(true);
    window.removeEventListener('keydown', listener);
  });
});
