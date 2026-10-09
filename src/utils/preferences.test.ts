import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getPreference, setPreference } from './preferences';
import type { PreferenceKey } from './preferences';

/**
 * C1's guard — the five keys that used to be owned by nobody.
 *
 * `socialop_haptics`, `socialop_alert_streak`, `socialop_alert_creator`,
 * `socialop_stealth_mode` and `socialop_public_showcase` were each written at one site in
 * `SettingsView` and read at one site in the same file: the lazy initialiser that draws
 * the switch. Nothing else in the repo mentioned them, which is §9's first row stated as
 * a fact about the code.
 *
 * These tests pin the two things a migration like this can silently get wrong: a default
 * that changes for an existing user (their setting would appear to flip on upgrade) and
 * an encoding that changes (a stored `'true'` would stop being read as true).
 */

const ALL_KEYS: PreferenceKey[] = [
  'haptics',
  'streakAlerts',
  'creatorAlerts',
  'stealthMode',
  'publicShowcase'
];

/** The keys and defaults as the code being replaced spelled them. */
const EXPECTED_DEFAULTS: Record<PreferenceKey, { storageKey: string; defaultValue: boolean }> = {
  haptics: { storageKey: 'socialop_haptics', defaultValue: true },
  streakAlerts: { storageKey: 'socialop_alert_streak', defaultValue: true },
  creatorAlerts: { storageKey: 'socialop_alert_creator', defaultValue: true },
  stealthMode: { storageKey: 'socialop_stealth_mode', defaultValue: false },
  publicShowcase: { storageKey: 'socialop_public_showcase', defaultValue: true }
};

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('defaults', () => {
  it.each(ALL_KEYS)('reads %s as its documented default when nothing is stored', key => {
    expect(getPreference(key)).toBe(EXPECTED_DEFAULTS[key].defaultValue);
  });

  it('defaults the three alert-style preferences on and stealth mode off', () => {
    // Named individually rather than only via the table above, because these are the
    // values a user would notice flipping: a haptics or streak-alert user who never
    // touched the toggle must still find it on, and a stealth-mode user is the one case
    // where the default is the visible state.
    expect(getPreference('haptics')).toBe(true);
    expect(getPreference('streakAlerts')).toBe(true);
    expect(getPreference('creatorAlerts')).toBe(true);
    expect(getPreference('stealthMode')).toBe(false);
    expect(getPreference('publicShowcase')).toBe(true);
  });
});

describe('round-trip', () => {
  it.each(ALL_KEYS)('stores and reads back %s', key => {
    const flipped = !EXPECTED_DEFAULTS[key].defaultValue;

    setPreference(key, flipped);
    expect(getPreference(key)).toBe(flipped);

    setPreference(key, !flipped);
    expect(getPreference(key)).toBe(!flipped);
  });

  it.each(ALL_KEYS)('writes %s under the key the old code used', key => {
    // The key strings are the compat surface. An existing install has real values under
    // these names; a rename here would silently reset every one of them.
    setPreference(key, true);
    expect(localStorage.getItem(EXPECTED_DEFAULTS[key].storageKey)).toBe('true');
  });

  it('writes the raw true/false string rather than JSON', () => {
    // `soundEffects.ts` stores `String(bool)` and `confetti.ts` does the same; a JSON
    // encoding would be `"true"` with quotes and no existing reader would match it.
    setPreference('haptics', false);
    expect(localStorage.getItem('socialop_haptics')).toBe('false');
  });
});

describe('unrecognised stored values fall back to the default', () => {
  it.each(ALL_KEYS)('treats garbage in %s as unset', key => {
    localStorage.setItem(EXPECTED_DEFAULTS[key].storageKey, 'yes');

    // Not `true` because it is truthy (which `stealthMode` alone can detect, its default
    // being `false`) and not `false` because it failed a parse (which the default-on keys
    // detect): an unreadable value is answered with the default, exactly as an absent one
    // is. Run across the whole set for the second half, since either answer is defensible
    // for a single key and only the set rules one out.
    expect(getPreference(key)).toBe(EXPECTED_DEFAULTS[key].defaultValue);
  });

  it('does not accept a JSON-encoded boolean', () => {
    // Stealth mode specifically: its default is `false`, so a JSON parser slipping in
    // here would answer true and this assertion could tell the difference. The three
    // default-on keys cannot distinguish a correct read from a fallback.
    localStorage.setItem('socialop_stealth_mode', '"true"');

    expect(getPreference('stealthMode')).toBe(false);
  });
});

describe('storage that throws', () => {
  it('reads the default instead of throwing', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError: storage is not available');
    });

    expect(() => getPreference('streakAlerts')).not.toThrow();
    expect(getPreference('streakAlerts')).toBe(true);

    getItem.mockRestore();
  });

  it('swallows a failed write', () => {
    // Private mode and a full quota both land here. The caller's own `useState` still
    // moves, so the switch responds even though the value did not persist.
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(() => setPreference('stealthMode', true)).not.toThrow();

    setItem.mockRestore();
  });
});

describe('read-through rather than cached', () => {
  it('sees a value written to storage behind its back', () => {
    // The switch this replaces read once in a lazy initialiser. A module-level cache
    // would let this file pass while the app disagreed with a change made in another tab.
    localStorage.setItem('socialop_stealth_mode', 'true');

    expect(getPreference('stealthMode')).toBe(true);
  });
});
