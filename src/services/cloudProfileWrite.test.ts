import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  cloudAuthService,
  normalizeUsername,
  usernameCandidates,
} from './cloudAuthService';

/**
 * Coverage for the two profile-write methods §2/A3–A4 added, plus the two helpers
 * the availability check and the collision retry share.
 *
 * The load-bearing assertions here are not the happy paths — they are:
 *
 *  - `updateCloudProfile` never names a progression column. `20260922` revoked client
 *    write on all of them, and a statement naming even one is rejected as a whole, so
 *    the display name and bio would go down with it. That is a server-side invariant
 *    that only shows up in production, which is exactly why it is asserted here.
 *  - `isUsernameAvailable` returns `null` — not `false`, not `true` — when it cannot
 *    ask. Treating an unreachable backend as "available" is how a collision becomes a
 *    failed write at save time.
 */

const { fromMock } = vi.hoisted(() => ({ fromMock: vi.fn() }));

vi.mock('./supabaseClient', () => ({
  isCloudConfigured: () => true,
  supabase: { from: fromMock, auth: {} },
}));

/** A chainable stand-in for the Supabase query builder. Every method returns the
 *  same object, and the two terminal calls resolve to whatever the test queued.
 *  Typed as mocks rather than `Record<string, unknown>` so the assertions can read
 *  `chain.update.mock.calls`. */
type QueryChain = {
  select: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  insert: ReturnType<typeof vi.fn>;
  maybeSingle: ReturnType<typeof vi.fn>;
  single: ReturnType<typeof vi.fn>;
};

function queryReturning(result: { data?: unknown; error?: unknown }): QueryChain {
  const chain = {} as QueryChain;
  const self = () => chain;
  chain.select = vi.fn(self);
  chain.eq = vi.fn(self);
  chain.update = vi.fn(self);
  chain.insert = vi.fn(self);
  chain.maybeSingle = vi.fn(async () => result);
  chain.single = vi.fn(async () => result);
  return chain;
}

const PROFILE_ROW = {
  id: 'usr_1',
  username: 'orbiter',
  display_name: 'Orbiter',
  avatar_url: null,
  bio: '',
  xp: 100,
  streak: 1,
  level: 1,
};

beforeEach(() => {
  fromMock.mockReset();
});

describe('normalizeUsername', () => {
  it('lowercases, trims and strips anything outside [a-z0-9_]', () => {
    expect(normalizeUsername('  Orbiter_99!  ')).toBe('orbiter_99');
    expect(normalizeUsername('Mixed.Case-Name')).toBe('mixedcasename');
  });

  it('returns the empty string for a name with nothing usable in it — callers must not confuse that with a free name', () => {
    expect(normalizeUsername('!!!')).toBe('');
    expect(normalizeUsername('   ')).toBe('');
  });
});

describe('usernameCandidates', () => {
  it('tries the requested name first', () => {
    expect(usernameCandidates('orbiter')[0]).toBe('orbiter');
  });

  it('offers a suffixed retry that still starts with the requested name', () => {
    const [, retry] = usernameCandidates('orbiter');
    expect(retry).not.toBe('orbiter');
    expect(retry.startsWith('orbiter')).toBe(true);
    expect(retry.length).toBeGreaterThan('orbiter'.length);
  });
});

describe('isUsernameAvailable (§2/A4) — a real lookup, not a length check', () => {
  it('reports a miss as available', async () => {
    fromMock.mockReturnValue(queryReturning({ data: null, error: null }));
    await expect(cloudAuthService.isUsernameAvailable('orbiter')).resolves.toBe(true);
  });

  it('reports a hit as taken', async () => {
    fromMock.mockReturnValue(queryReturning({ data: { id: 'usr_other' }, error: null }));
    await expect(cloudAuthService.isUsernameAvailable('orbiter')).resolves.toBe(false);
  });

  it('asks about the NORMALISED name, so "  Orbiter  " and "orbiter" cannot disagree', async () => {
    const chain = queryReturning({ data: null, error: null });
    fromMock.mockReturnValue(chain);

    await cloudAuthService.isUsernameAvailable('  Orbiter  ');

    expect(chain.eq).toHaveBeenCalledWith('username', 'orbiter');
  });

  it('returns null — not true — when the query fails', async () => {
    fromMock.mockReturnValue(queryReturning({ data: null, error: { message: 'network down' } }));
    await expect(cloudAuthService.isUsernameAvailable('orbiter')).resolves.toBeNull();
  });

  it('returns null without querying when the name is unusable', async () => {
    await expect(cloudAuthService.isUsernameAvailable('!!!')).resolves.toBeNull();
    expect(fromMock).not.toHaveBeenCalled();
  });
});

describe('updateCloudProfile (§2/A3)', () => {
  it('returns the server row, not an optimistic echo of the patch', async () => {
    fromMock.mockReturnValue(queryReturning({ data: PROFILE_ROW, error: null }));

    const res = await cloudAuthService.updateCloudProfile('usr_1', { displayName: 'Orbiter' });

    expect(res.success).toBe(true);
    expect(res.user?.username).toBe('orbiter');
    expect(res.user?.xp).toBe(100);
  });

  it('NEVER names a progression column (the 20260922 revoke would reject the whole statement and take the display name and bio down with it)', async () => {
    const chain = queryReturning({ data: PROFILE_ROW, error: null });
    fromMock.mockReturnValue(chain);

    await cloudAuthService.updateCloudProfile('usr_1', {
      username: 'orbiter',
      displayName: 'Orbiter',
      avatarUrl: 'https://example.com/a.png',
      bio: 'hello',
    });

    const payload = chain.update.mock.calls[0][0] as Record<string, unknown>;
    expect(Object.keys(payload).sort()).toEqual(['avatar_url', 'bio', 'display_name', 'username']);

    for (const guarded of ['xp', 'streak', 'level', 'role', 'creator_credits', 'creator_score', 'creator_unlocked']) {
      expect(payload).not.toHaveProperty(guarded);
    }
  });

  it('retries with a suffixed username when the requested one collides', async () => {
    const collision = queryReturning({ data: null, error: { code: '23505', message: 'duplicate key' } });
    const success = queryReturning({ data: { ...PROFILE_ROW, username: 'orbiter4821' }, error: null });
    fromMock.mockReturnValueOnce(collision).mockReturnValueOnce(success);

    const res = await cloudAuthService.updateCloudProfile('usr_1', { username: 'orbiter' });

    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(res.success).toBe(true);
    // The username that was actually written, which is what the UI must show.
    expect(res.user?.username).toBe('orbiter4821');
  });

  it('does NOT retry on an unrelated failure — that would hide a real error', async () => {
    fromMock.mockReturnValue(queryReturning({ data: null, error: { code: '42501', message: 'permission denied' } }));

    const res = await cloudAuthService.updateCloudProfile('usr_1', { displayName: 'Orbiter' });

    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(res.success).toBe(false);
    expect(res.error).toBeTruthy();
  });

  it('scopes the statement to the caller and no one else', async () => {
    const chain = queryReturning({ data: PROFILE_ROW, error: null });
    fromMock.mockReturnValue(chain);

    await cloudAuthService.updateCloudProfile('usr_1', { bio: 'hi' });

    expect(chain.eq).toHaveBeenCalledWith('id', 'usr_1');
  });
});
