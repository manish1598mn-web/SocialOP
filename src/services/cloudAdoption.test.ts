import { describe, it, expect, beforeEach, vi } from 'vitest';
import { challengeService } from './challengeService';
import { mapProfileRowToUser } from './cloudAuthService';
import { INITIAL_USER, freshGuestUser } from './mockData';

/**
 * The regression guard for the data-loss bug behind §1/A4.
 *
 * `adoptCloudUser` adopts a cloud session by calling
 * `challengeService.updateUserProfile({ ...cloudUser, isGuest: false })`, and
 * `updateUserProfile` merges — but a *present* key still wins. The row mapper used
 * to emit `connectedAccounts: []`, so every sign-in and every page reload silently
 * erased the handles the user had added. Both halves matter: that the mapper omits
 * the key, and that the merge then preserves it.
 *
 * This composes the same two calls the context makes, without needing React. That
 * is the whole mechanism — the rest of `adoptCloudUser` is cloud-only XP
 * reconciliation that no-ops when the backend is unconfigured.
 */

const row = {
  id: 'usr_cloud_1',
  username: 'orbiter',
  display_name: 'Orbiter',
  xp: 100,
};

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  challengeService.resetDatabase();
});

describe('freshGuestUser — a reset must not hand back the shared arrays', () => {
  it('copies the arrays themselves, not just the outer object', () => {
    const fresh = freshGuestUser();

    // `{ ...INITIAL_USER }` would pass the first check and fail the second: the
    // outer object is new but both array references are still the constant's.
    expect(fresh).not.toBe(INITIAL_USER);
    expect(fresh.connectedAccounts).not.toBe(INITIAL_USER.connectedAccounts);
    expect(fresh.loginMethods).not.toBe(INITIAL_USER.loginMethods);
    expect(fresh.connectedAccounts?.[0]).not.toBe(INITIAL_USER.connectedAccounts?.[0]);

    // Mutating the copy must leave the constant untouched.
    fresh.connectedAccounts![0].username = '@mutated';
    fresh.connectedAccounts![0].isConnected = true;
    expect(INITIAL_USER.connectedAccounts?.[0].username).toBe('');
    expect(INITIAL_USER.connectedAccounts?.[0].isConnected).toBe(false);
  });
});

describe('cloud adoption preserves local-only state (§1/A4)', () => {
  it('keeps connected handles across an adoption', () => {
    // The service normalises a social handle to a leading '@' (youtube excepted).
    challengeService.connectSocialAccount('instagram', 'my_handle');
    const before = challengeService.getUser().connectedAccounts ?? [];
    expect(before.some(a => a.platform === 'instagram' && a.username === '@my_handle')).toBe(true);

    challengeService.updateUserProfile({
      ...mapProfileRowToUser(row, { id: row.id }),
      isGuest: false,
    });

    const after = challengeService.getUser().connectedAccounts ?? [];
    expect(after.some(a => a.platform === 'instagram' && a.username === '@my_handle')).toBe(true);
  });

  it('does not resurrect the shared INITIAL_USER handles either', () => {
    // Fresh guest state starts with the default (disconnected) platform entries and
    // nothing connected. `freshGuestUser()` deep-copies them, so connecting one must
    // not mutate a module constant that the *next* guest session would inherit.
    challengeService.connectSocialAccount('tiktok', 'guest_handle');
    expect(challengeService.getUser().connectedAccounts?.find(a => a.platform === 'tiktok')?.username)
      .toBe('@guest_handle');

    challengeService.logout();

    const afterLogout = challengeService.getUser();
    expect(afterLogout.connectedAccounts?.find(a => a.platform === 'tiktok')?.username).toBe('');
    expect(afterLogout.connectedAccounts?.find(a => a.platform === 'tiktok')?.isConnected).toBe(false);
  });
});

/**
 * The guard for §2/A1 — the wizard must edit an account, never replace it.
 *
 * `OnboardingView.handleComplete` used to call `challengeService.signup()`, which
 * assigns `this.user = { id: 'usr_' + crypto.randomUUID(), xp: 100, ... }`. Reached
 * from the always-visible footer link by an already-signed-in user, that discarded
 * their local progression AND left `user.id` disagreeing with their cloud session —
 * so `award_completion`, `grant_xp` and `claim_local_xp` were all pointed at an
 * account that was not theirs.
 *
 * The wizard now saves through `updateUserProfile`. These pin the two properties
 * that make that safe, so a future refactor cannot quietly reintroduce the old call.
 */
describe('edit-mode saves preserve identity and progression (§2/A1)', () => {
  it('updateUserProfile never mints a new id and never resets XP', () => {
    challengeService.signup('email', { username: 'orbiter', displayName: 'Orbiter', interests: ['fun'] });
    const before = challengeService.getUser();

    // The payload the wizard sends in edit mode, field for field.
    challengeService.updateUserProfile({
      username: 'renamed',
      displayName: 'Renamed',
      age: 22,
      gender: 'non-binary',
      interests: ['fun', 'photo'],
      avatar: 'https://example.com/a.png',
      bio: 'hello there',
      dailyGoal: 'streak_beast'
    });

    const after = challengeService.getUser();
    expect(after.id).toBe(before.id);
    expect(after.xp).toBe(before.xp);

    // …while the edited fields really did land.
    expect(after.username).toBe('renamed');
    expect(after.displayName).toBe('Renamed');
    expect(after.age).toBe(22);
    expect(after.interests).toEqual(['fun', 'photo']);
    expect(after.dailyGoal).toBe('streak_beast');
  });

  it('signup() is the only thing that mints a fresh id — which is why edit mode must not call it', () => {
    challengeService.signup('email', { username: 'first', displayName: 'First', interests: ['fun'] });
    const firstId = challengeService.getUser().id;

    challengeService.signup('email', { username: 'second', displayName: 'Second', interests: ['fun'] });

    expect(challengeService.getUser().id).not.toBe(firstId);
  });
});
