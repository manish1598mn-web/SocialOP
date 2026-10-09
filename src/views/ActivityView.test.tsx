import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { CommunityActivityEvent } from '../types';

/**
 * §10 at the Activity screen: the third simulate control, a count that was not the count
 * it sat under, a toast that reported success without looking, and a tab with nothing to
 * say about being empty.
 *
 * - **"Simulate Action"** drove a manual simulation whose event pool was an empty array,
 *   so every press ended in "No demo community activity available yet".
 * - **"ACTIVE NOW"** printed `activeChallengersCount`, which the feed service set to
 *   `events.length` — always 0 — beside a pulsing green dot. A presence readout for a
 *   presence nothing measured.
 * - **The 🔥 button** rendered `fire + cheer + hype`: three counts summed and printed under
 *   one flame, as the label of the only reaction control on the card.
 * - **`handleReact`** toasted "🔥 Fire reaction sent!" before looking at the result. The
 *   button is a toggle, so a second press removes the reaction, and an event that has left
 *   the feed answers `undefined`.
 *
 * The reaction cases need an event in the feed, which is pushed through
 * `realtimeFeedService.addEvent` — the service's write path, which has no production caller
 * now that the simulation is gone. It is kept for exactly this: the card is still there to
 * render a feed, and there is no other way to put an event in it.
 *
 * `realtimeFeedService` is a module singleton holding its events in memory, which
 * `localStorage.clear()` does not reach, so the feed is rebuilt per test with
 * `vi.resetModules()` — the isolation the service test files already use. The component is
 * imported dynamically alongside it so the two come from the same generation.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error. `CreatorStatsCard.test.tsx` carries the same note.
 */

const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));

vi.mock('../context/AppContext', () => ({
  useApp: () => ({
    activities: [],
    user: { id: 'usr_1', username: 'ada', xp: 1234, streakDays: 6, creatorCredits: 2 },
    navigateTo: vi.fn()
  })
}));

vi.mock('../context/ToastContext', () => ({
  useToast: () => ({ showToast })
}));

/** A view and the feed service it reads, both from a freshly reset module registry. */
async function freshActivityView() {
  vi.resetModules();
  const { realtimeFeedService } = await import('../services/realtimeFeedService');
  const { ActivityView } = await import('./ActivityView');
  return { feed: realtimeFeedService, ActivityView };
}

/** An event in the community feed. The reaction counts are the point of two tests below. */
function feedEvent(overrides: Partial<CommunityActivityEvent> = {}): CommunityActivityEvent {
  return {
    id: 'comm_1',
    type: 'complete',
    challengerName: 'Grace Hopper',
    challengerHandle: '@grace',
    challengerAvatar: 'https://example.test/grace.png',
    challengeId: 'ch_1',
    challengeTitle: 'Ship something',
    platform: 'universal',
    timestamp: new Date().toISOString(),
    reactions: { fire: 2, cheer: 5, hype: 7 },
    ...overrides
  };
}

/** Render the view with one event already in the feed. */
async function renderWithEvent(overrides: Partial<CommunityActivityEvent> = {}) {
  const { feed, ActivityView } = await freshActivityView();
  feed.addEvent(feedEvent(overrides));
  render(<ActivityView />);
  return feed;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  showToast.mockClear();
});

describe('the simulate control is gone', () => {
  it('offers no button that fabricates community activity', async () => {
    const { ActivityView } = await freshActivityView();
    render(<ActivityView />);

    expect(screen.queryByText('Simulate Action')).toBeNull();
  });

  it('never says there is no demo activity, because it no longer asks for any', async () => {
    const { ActivityView } = await freshActivityView();
    render(<ActivityView />);

    // The old button's only possible outcome, on the only path that reached it.
    expect(showToast).not.toHaveBeenCalled();
  });
});

describe('the presence readout is gone', () => {
  it('does not report an audience it cannot observe', async () => {
    const { ActivityView } = await freshActivityView();
    render(<ActivityView />);

    // `activeChallengersCount` was `events.length` — the events *this session observed*,
    // always zero here — printed under a pulsing green dot as "ACTIVE NOW".
    expect(screen.queryByText('ACTIVE NOW')).toBeNull();
  });

  it('keeps the figures it does have', async () => {
    const { ActivityView } = await freshActivityView();
    render(<ActivityView />);

    expect(screen.getByText('SOCIAL XP')).toBeTruthy();
    expect(screen.getByText('STREAK')).toBeTruthy();
    expect(screen.getByText('CREDITS')).toBeTruthy();
  });
});

describe('each tab explains its own emptiness', () => {
  it('says what the community feed is and why it is quiet', async () => {
    const { ActivityView } = await freshActivityView();
    render(<ActivityView />);

    expect(screen.getByText('No community pulse yet')).toBeTruthy();
    expect(screen.getByText(/no connection to other players/)).toBeTruthy();
  });

  it('does not claim to be live', async () => {
    const { ActivityView } = await freshActivityView();
    render(<ActivityView />);

    expect(screen.queryByText(/Live Community Pulse/)).toBeNull();
    expect(screen.getByText('Community Pulse (0)')).toBeTruthy();
  });

  it('shows the log-shaped empty state on the history tab, and only there', async () => {
    const { ActivityView } = await freshActivityView();
    render(<ActivityView />);
    expect(screen.queryByText('Your activity log is empty')).toBeNull();

    fireEvent.click(screen.getByText('Your History (0)'));

    // The two used to render together on the default tab: a blank column plus a message
    // about a different list.
    expect(screen.getByText('Your activity log is empty')).toBeTruthy();
    expect(screen.queryByText('No community pulse yet')).toBeNull();
  });

  it('renders the event when the feed has one', async () => {
    await renderWithEvent();

    expect(screen.getByText('Community Pulse (1)')).toBeTruthy();
    expect(screen.queryByText('No community pulse yet')).toBeNull();
    expect(screen.getByText('Grace Hopper')).toBeTruthy();
    expect(screen.getByText('"Ship something"')).toBeTruthy();
  });
});

describe('the fire count is the fire count', () => {
  it('shows the fire reactions alone, not the sum of every reaction type', async () => {
    await renderWithEvent({ reactions: { fire: 2, cheer: 5, hype: 7 } });

    // 14 was the old rendering: three counts added together under one flame.
    expect(screen.getByTitle('Send Fire').textContent).toBe('🔥2');
  });

  it('moves by one when the user reacts', async () => {
    await renderWithEvent({ reactions: { fire: 0, cheer: 0, hype: 0 } });

    fireEvent.click(screen.getByTitle('Send Fire'));

    expect(screen.getByTitle('Send Fire').textContent).toBe('🔥1');
  });
});

describe('the reaction reports what happened', () => {
  it('confirms a reaction that was added', async () => {
    await renderWithEvent({ reactions: { fire: 0, cheer: 0, hype: 0 } });

    fireEvent.click(screen.getByTitle('Send Fire'));

    expect(showToast).toHaveBeenCalledWith('🔥 Fire reaction sent!', 'info', { duration: 1800 });
  });

  it('says the reaction was removed when it toggles off', async () => {
    await renderWithEvent({ reactions: { fire: 0, cheer: 0, hype: 0 } });
    fireEvent.click(screen.getByTitle('Send Fire'));
    showToast.mockClear();

    // The button is a toggle. The old code announced "sent!" for this press too.
    fireEvent.click(screen.getByTitle('Send Fire'));

    expect(showToast).toHaveBeenCalledWith('Reaction removed', 'info', { duration: 1800 });
    expect(screen.getByTitle('Send Fire').textContent).toBe('🔥0');
  });

  it('admits when the event is no longer in the feed', async () => {
    const feed = await renderWithEvent();

    // The only branch whose trigger the public API cannot produce: the app has no way to
    // remove an event, so it can only leave the list by being dropped. Emptied directly to
    // reach the guard. §14 owns whether this service keeps its events at all.
    (feed as unknown as { events: CommunityActivityEvent[] }).events.length = 0;

    fireEvent.click(screen.getByTitle('Send Fire'));

    expect(showToast).toHaveBeenCalledWith('That activity is no longer in the feed.', 'warning');
  });
});
