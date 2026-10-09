import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setPreference } from '../utils/preferences';
import type { User } from '../types';

/**
 * C6's first half — the "Stealth mode" preference.
 *
 * The row promised to "hide your profile avatar, username, and level ranking from global
 * leaderboard podiums". This client cannot do that for anyone else: `profiles` SELECT is
 * world-readable, the board other users load is assembled from it server-side, and nothing
 * here writes a visibility flag — adding one would need a migration plus a column-level
 * `GRANT`, because 20260922's grant list is an allowlist. What it can do is hide the
 * reader's own row from the board they are looking at, and the description now says
 * exactly that (§9).
 *
 * The offline board is the ideal place to assert it: its demo pools are empty by design,
 * so the only row it has is the current user's, and hiding it is observable as an empty
 * board rather than as a missing needle.
 */

async function freshLeaderboardService() {
  vi.resetModules();
  const mod = await import('./leaderboardService');
  return mod.leaderboardService;
}

/** A minimal user for the ranking — only the fields the board reads. */
function candidateUser(overrides: Partial<User> = {}): User {
  return {
    id: 'usr_me',
    username: 'me',
    displayName: 'Me',
    avatar: 'avatar',
    level: 3,
    xp: 300,
    streakDays: 4,
    creatorScore: 12,
    isGuest: false,
    ...overrides
  } as unknown as User;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('the offline board', () => {
  it('carries your row by default', async () => {
    const service = await freshLeaderboardService();
    const me = candidateUser();

    const entries = service.getLeaderboard('xp', 'all-time', me);

    expect(entries).toHaveLength(1);
    expect(entries[0].isCurrentUser).toBe(true);
    expect(entries[0].rank).toBe(1);
  });

  it('drops your row under stealth mode', async () => {
    const service = await freshLeaderboardService();
    const me = candidateUser();
    setPreference('stealthMode', true);

    // The demo pools are deliberately empty, so this is genuinely an empty board — which
    // is why `LeaderboardView` explains the absence rather than letting it read as a
    // loading failure.
    expect(service.getLeaderboard('xp', 'all-time', me)).toHaveLength(0);
  });

  it('brings the row back when stealth is turned off', async () => {
    const service = await freshLeaderboardService();
    const me = candidateUser();

    setPreference('stealthMode', true);
    expect(service.getLeaderboard('xp', 'all-time', me)).toHaveLength(0);

    setPreference('stealthMode', false);
    expect(service.getLeaderboard('xp', 'all-time', me)).toHaveLength(1);
  });

  it('reads the preference at call time rather than caching it', async () => {
    const service = await freshLeaderboardService();
    const me = candidateUser();

    // The toggle happens on another screen without a reload, so a value captured when
    // the service was constructed would leave the board stale until the next visit.
    expect(service.getLeaderboard('creators', 'all-time', me)).toHaveLength(1);
    setPreference('stealthMode', true);
    expect(service.getLeaderboard('creators', 'all-time', me)).toHaveLength(0);
  });
});

describe('isHiddenByStealth', () => {
  it('hides only the current user', async () => {
    const { isHiddenByStealth } = await import('./leaderboardService');
    setPreference('stealthMode', true);

    // A view setting about yourself, not moderation of anyone else: another user's row
    // is never affected, whoever is looking.
    expect(isHiddenByStealth('usr_me', 'usr_me')).toBe(true);
    expect(isHiddenByStealth('usr_someone_else', 'usr_me')).toBe(false);
  });

  it('hides nobody when the preference is off', async () => {
    const { isHiddenByStealth } = await import('./leaderboardService');
    setPreference('stealthMode', false);

    expect(isHiddenByStealth('usr_me', 'usr_me')).toBe(false);
  });

  it('hides nobody when there is no signed-in user to hide', async () => {
    const { isHiddenByStealth } = await import('./leaderboardService');
    setPreference('stealthMode', true);

    // A signed-out caller has no row of their own; matching `null` against an id would
    // hide an arbitrary user's row from them.
    expect(isHiddenByStealth('usr_me', null)).toBe(false);
  });
});
