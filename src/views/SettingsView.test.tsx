import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';

/**
 * The guard for §9 at the screen itself.
 *
 * The section's through-line was that Settings asserted a state the record did not have.
 * Two of those assertions are about the screen rather than about a preference, and they are
 * the two this file pins:
 *
 * - The status pill read **"SYSTEMS OPERATIONAL"** in green with no input of any kind, and
 *   the device row beside it printed a browser string under "ACTIVE DEVICE … Active
 *   Session". A local-first single-page app can observe exactly one thing about the
 *   network — whether the browser says it has one — so that is what the pill reports now,
 *   and the tests below check both that the measured value is drawn and that the old
 *   claim is gone.
 * - The storage panel floored its figure and its bar so a fresh profile still looked
 *   occupied. The register's guarantee (an empty store reports **0**, not 1) is asserted in
 *   `src/utils/storageUsage.test.ts`; here it is asserted where a person reads it.
 *
 * The five preference switches are checked at the DOM, because the defect was that the key
 * string was typed in two places and owned by neither: the `id` → storage-key mapping below
 * is the same mapping `utils/preferences.ts` holds, so a rename there without a rename here
 * fails rather than silently orphaning a switch.
 *
 * `navigator.onLine` in jsdom is `true` and the environment fires no events, so the offline
 * case is driven through the `offline` event the component actually subscribes to — which
 * is also the thing worth testing, since a pill that only read `navigator.onLine` at mount
 * would pass a value assertion and still be stale by the time anyone looked at it.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error. `CreatorStatsCard.test.tsx` carries the same note.
 */

// `vi.mock` is hoisted above every top-level declaration, so the mock functions are built
// with `vi.hoisted` rather than declared as consts below — the factory runs before those
// would be initialised.
const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));

vi.mock('../context/AppContext', () => ({
  useApp: () => ({
    // Only the fields the view reads during render: the rest of the screen's work happens
    // in handlers this file does not exercise.
    user: {
      id: 'usr_1',
      username: 'ada',
      displayName: 'Ada Lovelace',
      avatar: 'https://example.test/ada.png',
      bio: '',
      level: 4,
      xp: 1234,
      streakDays: 6,
      creatorCredits: 2,
      creatorScore: 40,
      completedChallengesCount: 5,
      createdChallengesCount: 1,
      connectedAccounts: []
    },
    isGuest: false,
    navigateTo: vi.fn(),
    refreshData: vi.fn(),
    updateUserProfile: vi.fn(),
    blockedUsers: [],
    unblockUser: vi.fn(),
    deleteAccount: vi.fn(),
    resetAllData: vi.fn()
  })
}));

vi.mock('../context/ToastContext', () => ({
  useToast: () => ({ showToast })
}));

vi.mock('../hooks/usePwaInstall', () => ({
  usePwaInstall: () => ({ isInstallable: false, isInstalled: false, installApp: vi.fn() })
}));

// The three modals are rendered unconditionally (each gated by its own `isOpen`), so they
// are stubbed rather than mounted: this file is about the panel behind them.
vi.mock('../components/safety/ModerationCenterModal', () => ({
  ModerationCenterModal: () => null
}));

vi.mock('../components/common/PersonaSelectorModal', () => ({
  PersonaSelectorModal: () => null
}));

vi.mock('../components/common/ConfirmationDialog', () => ({
  ConfirmationDialog: () => null
}));

// Imported after the mocks so the view picks up the mocked modules.
import { SettingsView } from './SettingsView';

/**
 * Each preference switch, the storage key it owns, and the value that key takes when
 * nothing has been set. The defaults are the same ones `utils/preferences.ts` declares —
 * they were carried over from the lazy initialisers they replaced, so that no existing
 * install's setting flips on upgrade.
 */
const TOGGLES = [
  { id: 'toggle-haptics', key: 'socialop_haptics', whenUnset: true },
  { id: 'toggle-streak-alerts', key: 'socialop_alert_streak', whenUnset: true },
  { id: 'toggle-creator-alerts', key: 'socialop_alert_creator', whenUnset: true },
  { id: 'toggle-stealth-mode', key: 'socialop_stealth_mode', whenUnset: false },
  { id: 'toggle-public-showcase', key: 'socialop_public_showcase', whenUnset: true }
] as const;

/** `getElementById` under `strict`, without a non-null assertion. */
function switchFor(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (el === null) throw new Error(`The view did not render a switch with id "${id}"`);
  return el;
}

beforeEach(() => {
  // The store must be empty before the view mounts, because the panel measures it in an
  // effect on mount. `challengeService` writes its own keys when the module is first
  // imported, which happens above — before this runs.
  localStorage.clear();
  vi.restoreAllMocks();
  showToast.mockClear();
});

describe('the connection pill', () => {
  it('no longer claims to be watching a system it cannot see', () => {
    render(<SettingsView />);

    // The words were the defect: a green light and a health claim, sourced from nothing.
    expect(screen.queryByText('SYSTEMS OPERATIONAL')).toBeNull();
  });

  it('reports the connection the browser reports', () => {
    render(<SettingsView />);

    expect(screen.getByText('ONLINE')).toBeTruthy();
    expect(screen.queryByText('OFFLINE')).toBeNull();
  });

  it('follows the connection when the browser changes its mind', () => {
    render(<SettingsView />);

    // Subscribing is the half that matters. Reading `navigator.onLine` once at mount would
    // pass the assertion above and still be wrong the moment a laptop closes its lid.
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText('OFFLINE')).toBeTruthy();
    expect(screen.queryByText('ONLINE')).toBeNull();

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.getByText('ONLINE')).toBeTruthy();
  });

  it('drops the session it never had', () => {
    render(<SettingsView />);

    // "ACTIVE DEVICE … Active Session / Active Orbiter" asserted a presence and an activity
    // that nothing in this client tracks.
    expect(screen.queryByText(/Active Session/)).toBeNull();
    expect(screen.queryByText(/Active Orbiter/)).toBeNull();
    // `navigator.platform` is deprecated and reports the browser, not the device, so the
    // row is labelled as the browser's own report.
    expect(screen.getByText('BROWSER PLATFORM')).toBeTruthy();
  });
});

describe('the storage readout', () => {
  it('reports an empty store as zero rather than flooring it to one', () => {
    render(<SettingsView />);

    expect(screen.getByText(/0 KB used \(0 cached datasets\)/)).toBeTruthy();
    expect(screen.queryByText(/1 KB used/)).toBeNull();
  });

  it('measures what is really in the store', () => {
    localStorage.setItem('socialop_test_blob', 'x'.repeat(4096));

    render(<SettingsView />);

    // The arithmetic is `storageUsage.test.ts`'s job; this asserts the panel is reading the
    // real store rather than a constant — one dataset, and not the empty readout.
    expect(screen.getByText(/KB used \(1 cached datasets\)/)).toBeTruthy();
    expect(screen.queryByText(/0 KB used/)).toBeNull();
  });
});

describe('the preference switches', () => {
  it.each(TOGGLES)('$id starts at the default for its key', ({ id, key, whenUnset }) => {
    render(<SettingsView />);

    expect(switchFor(id).getAttribute('aria-checked')).toBe(String(whenUnset));
    // Nothing is written by merely drawing the switch: an untouched install must not
    // acquire a stored opinion it never expressed.
    expect(localStorage.getItem(key)).toBeNull();
  });

  it.each(TOGGLES)('$id writes $key through the shared owner', ({ id, key, whenUnset }) => {
    render(<SettingsView />);

    fireEvent.click(switchFor(id));

    expect(switchFor(id).getAttribute('aria-checked')).toBe(String(!whenUnset));
    // The exact key, hand-typed here on purpose: this is the string both `preferences.ts`
    // and the view must agree on, and the reason the module exists is that they were
    // previously typed in two places with nothing tying them together.
    expect(localStorage.getItem(key)).toBe(String(!whenUnset));
  });

  it.each(TOGGLES)('$id draws itself from $key rather than a private copy', ({ id, key, whenUnset }) => {
    // The opposite of the default, deliberately: for the four keys whose default is `true`,
    // storing `true` would let a switch that ignored storage entirely pass by coincidence.
    const stored = !whenUnset;
    localStorage.setItem(key, String(stored));

    render(<SettingsView />);

    expect(switchFor(id).getAttribute('aria-checked')).toBe(String(stored));
  });
});

describe('the reworded descriptions', () => {
  it('states the streak trigger that exists rather than a scheduler that does not', () => {
    render(<SettingsView />);

    expect(screen.getByText(/Adds a one-a-day streak-risk alert/)).toBeTruthy();
    // The 4-hours-before-midnight timer described a process the client cannot run while it
    // is closed, which is why nothing ever generated the notification it promised.
    expect(screen.queryByText(/4 hours before/)).toBeNull();
  });

  it('names the milestone thresholds the trigger actually compares against', () => {
    render(<SettingsView />);

    expect(screen.getByText(/reaches 1, 10, or 50 completions/)).toBeTruthy();
    expect(screen.queryByText(/1,000 orbiter completions/)).toBeNull();
  });

  it('says what the two privacy switches can and cannot do', () => {
    render(<SettingsView />);

    // Both promised an effect on other people's views that a client-only build cannot
    // produce, so each now names the local effect it does have — and, for stealth, the
    // shared board it does not reach.
    expect(screen.getByText(/Hides your row from the leaderboard you see here/)).toBeTruthy();
    expect(screen.getByText(/is served from the database and is not affected/)).toBeTruthy();
    expect(screen.getByText(/turning this off empties your Showcase/)).toBeTruthy();
  });
});
