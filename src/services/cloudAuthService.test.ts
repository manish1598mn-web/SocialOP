import { describe, it, expect } from 'vitest';
import { safeAuthError, safeAvatarUrl } from './cloudAuthService';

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
