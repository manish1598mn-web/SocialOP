import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthError } from '@supabase/supabase-js';
import {
  safeAuthError,
  safeAvatarUrl,
  identitiesToLoginMethods,
  mapProfileRowToUser,
  cloudAuthService,
} from './cloudAuthService';
import { supabase } from './supabaseClient';

// The real client is null in the test environment (no env vars), so the reset
// methods are exercised against a stub. Everything else in this file is pure.
vi.mock('./supabaseClient', () => ({
  isCloudConfigured: () => true,
  supabase: {
    auth: {
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn(),
    },
  },
}));

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80';

describe('safeAuthError (H5) — never leaks raw backend messages', () => {
  it('maps invalid-credentials to a generic message (no user enumeration)', () => {
    expect(safeAuthError({ message: 'Invalid login credentials' }, 'fb')).toBe('Incorrect email or password.');
  });

  it('maps already-registered without confirming which field', () => {
    expect(safeAuthError({ message: 'User already registered' }, 'fb'))
      .toBe('An account with this email already exists. Try signing in.');
  });

  it('maps unconfirmed-email and rate-limit cases', () => {
    expect(safeAuthError({ message: 'Email not confirmed' }, 'fb')).toMatch(/confirm your email/i);
    expect(safeAuthError({ message: 'Request rate limit reached' }, 'fb')).toMatch(/too many/i);
  });

  it('falls back to the provided message for unknown errors, not the raw text', () => {
    expect(safeAuthError({ message: 'pg: relation "x" does not exist' }, 'Sign in failed.'))
      .toBe('Sign in failed.');
  });

  it('handles null/undefined errors', () => {
    expect(safeAuthError(null, 'fb')).toBe('fb');
    expect(safeAuthError(undefined, 'fb')).toBe('fb');
  });
});

describe('safeAvatarUrl (H6) — only trusts well-formed http(s) URLs', () => {
  it('accepts valid https/http URLs', () => {
    expect(safeAvatarUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png');
    expect(safeAvatarUrl('http://example.com/a.png')).toBe('http://example.com/a.png');
  });

  it('rejects javascript:, data:, and malformed values -> default', () => {
    expect(safeAvatarUrl('javascript:alert(1)')).toBe(DEFAULT_AVATAR);
    expect(safeAvatarUrl('data:image/png;base64,AAAA')).toBe(DEFAULT_AVATAR);
    expect(safeAvatarUrl('not a url')).toBe(DEFAULT_AVATAR);
  });

  it('rejects non-string / empty values -> default', () => {
    expect(safeAvatarUrl(undefined)).toBe(DEFAULT_AVATAR);
    expect(safeAvatarUrl(null)).toBe(DEFAULT_AVATAR);
    expect(safeAvatarUrl('')).toBe(DEFAULT_AVATAR);
    expect(safeAvatarUrl(42)).toBe(DEFAULT_AVATAR);
  });
});

describe('identitiesToLoginMethods — the sign-in list reports what the server says', () => {
  it('maps each linked identity, using the identity creation time not "now"', () => {
    const methods = identitiesToLoginMethods({
      id: 'usr_1',
      email: 'me@example.com',
      identities: [
        { provider: 'email', identity_data: { email: 'me@example.com' }, created_at: '2026-01-02T03:04:05Z' },
        { provider: 'google', identity_data: { email: 'me@gmail.com' }, created_at: '2026-02-03T04:05:06Z' },
      ],
    });

    expect(methods.map(m => m.provider)).toEqual(['email', 'google']);
    expect(methods[0].emailOrIdentifier).toBe('me@example.com');
    expect(methods[1].emailOrIdentifier).toBe('me@gmail.com');
    expect(methods[1].linkedAt).toBe('2026-02-03T04:05:06Z');
  });

  it('falls back to app_metadata.providers when identities are absent', () => {
    const methods = identitiesToLoginMethods({
      id: 'usr_1',
      email: 'me@example.com',
      app_metadata: { providers: ['google'] },
    });

    expect(methods).toHaveLength(1);
    expect(methods[0].provider).toBe('google');
    // No per-identity timestamp exists on this path, so it reports none rather
    // than inventing one.
    expect(methods[0].linkedAt).toBe('');
  });

  it('returns an empty list rather than inventing an entry', () => {
    expect(identitiesToLoginMethods({ id: 'usr_1', email: 'me@example.com' })).toEqual([]);
    expect(identitiesToLoginMethods({ id: 'usr_1', identities: [] })).toEqual([]);
  });

  it('keeps a provider this app offers no button for', () => {
    // A GitHub identity linked in the dashboard is real; dropping it would make
    // the list wrong in the other direction.
    const methods = identitiesToLoginMethods({
      id: 'usr_1',
      identities: [{ provider: 'github', identity_data: {} }],
    });
    expect(methods[0].provider).toBe('github');
  });

  it('gives rows stable ids so they do not remount on every sign-in', () => {
    const user = { id: 'usr_1', identities: [{ provider: 'email', identity_data: {} }] };
    expect(identitiesToLoginMethods(user)[0].id).toBe(identitiesToLoginMethods(user)[0].id);
  });
});

describe('mapProfileRowToUser — honest new-user defaults, and local state is not clobbered', () => {
  const bareRow = { id: 'usr_1', username: 'newbie', display_name: 'Newbie' };

  it('defaults every progression column for a row that predates them', () => {
    const user = mapProfileRowToUser(bareRow);

    expect(user.xp).toBe(0);
    expect(user.creatorCredits).toBe(0);
    expect(user.creatorScore).toBe(0);
    expect(user.creatorUnlocked).toBe(false);
    expect(user.completedChallengesCount).toBe(0);
    expect(user.createdChallengesCount).toBe(0);
    expect(user.totalParticipantsSum).toBe(0);
  });

  it('does not silently hand a new account creator unlock (A50)', () => {
    expect(mapProfileRowToUser(bareRow).creatorUnlocked).toBe(false);
    // ...even when the row carries truthy-looking junk.
    expect(mapProfileRowToUser({ ...bareRow, creator_unlocked: undefined }).creatorUnlocked).toBe(false);
  });

  it('omits connectedAccounts entirely, so a sign-in cannot wipe them', () => {
    // The regression this guards: a present-but-empty array overwrote the
    // handles the user had connected, on every sign-in and every reload.
    expect('connectedAccounts' in mapProfileRowToUser(bareRow)).toBe(false);
    expect('connectedAccounts' in mapProfileRowToUser(bareRow, { id: 'usr_1' })).toBe(false);
  });

  it('omits loginMethods when no auth user was supplied, and fills it from identities when it was', () => {
    expect('loginMethods' in mapProfileRowToUser(bareRow)).toBe(false);

    const withIdentities = mapProfileRowToUser(bareRow, {
      id: 'usr_1',
      identities: [{ provider: 'email', identity_data: { email: 'me@example.com' } }],
    });
    expect(withIdentities.loginMethods?.map(m => m.provider)).toEqual(['email']);
  });
});

describe('requestPasswordReset — the response does not reveal whether an account exists', () => {
  const resetMock = () => vi.mocked(supabase!.auth.resetPasswordForEmail);

  beforeEach(() => {
    resetMock().mockReset();
  });

  it('returns the same message for a registered and an unregistered address', async () => {
    resetMock().mockResolvedValue({ data: {}, error: null } as never);

    const known = await cloudAuthService.requestPasswordReset('real@example.com');
    const unknown = await cloudAuthService.requestPasswordReset('nobody@example.com');

    expect(known.success).toBe(true);
    expect(unknown.success).toBe(true);
    const normalise = (msg: string | undefined, addr: string) => (msg ?? '').replace(addr, '<addr>');
    expect(normalise(known.message, 'real@example.com')).toBe(normalise(unknown.message, 'nobody@example.com'));
    expect(known.message).toContain('If an account exists');
  });

  it('still reports a real transport failure as a failure', async () => {
    resetMock().mockRejectedValue(new AuthError('Request rate limit reached', 429));

    const res = await cloudAuthService.requestPasswordReset('real@example.com');

    expect(res.success).toBe(false);
    expect(res.error).toMatch(/too many/i);
  });
});

describe('completePasswordReset — acts on the recovery session', () => {
  it('updates the password with no user id, because the link established the session', async () => {
    const updateMock = vi.mocked(supabase!.auth.updateUser);
    updateMock.mockReset();
    updateMock.mockResolvedValue({ data: { user: null }, error: null } as never);

    const res = await cloudAuthService.completePasswordReset('new-secret');

    expect(res.success).toBe(true);
    expect(updateMock).toHaveBeenCalledWith({ password: 'new-secret' });
  });

  it('surfaces a rejection as a failure, never as success', async () => {
    const updateMock = vi.mocked(supabase!.auth.updateUser);
    updateMock.mockReset();
    updateMock.mockRejectedValue(new AuthError('Password should be at least 6 characters', 422));

    const res = await cloudAuthService.completePasswordReset('x');

    expect(res.success).toBe(false);
    expect(res.error).toBeTruthy();
  });
});
