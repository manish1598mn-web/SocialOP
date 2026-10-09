import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readLocalStorageUsage, STORAGE_REFERENCE_KB } from './storageUsage';

/**
 * C7's guard, and §9 row 3's actual guarantee.
 *
 * The register asked for an empty store to report zero. The code could not: it rounded
 * up with `Math.max(1, …)` so that a store holding nothing read "1 KB used", under a
 * comment claiming it reported unknown rather than a confident fake figure. The comment
 * was the intent and the arithmetic contradicted it, so the assertion lives here now.
 *
 * What is measurable is asserted exactly; what is not (the real per-origin quota) is not
 * asserted at all.
 */

/** Charge an entry the way the module does, so the expected figure is derived not guessed. */
function expectedKb(entries: Record<string, string>): number {
  const bytes = Object.entries(entries).reduce(
    (sum, [key, value]) => sum + (key.length + value.length) * 2,
    0
  );
  return Math.round(bytes / 1024);
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('an empty store', () => {
  it('reports zero, not one', () => {
    // The whole point of the extraction. The old `Math.max(1, …)` made this impossible to
    // assert, which is why it survived as a comment the code disagreed with.
    expect(readLocalStorageUsage()).toEqual({ kb: 0, items: 0 });
  });

  it('draws an empty bar — nothing to floor at 3%', () => {
    // The bar's own `Math.max(3, …)` was the same instinct one line below the number. The
    // component rounds it off; what this module owes is a zero to round.
    const { kb } = readLocalStorageUsage();
    expect((kb / STORAGE_REFERENCE_KB) * 100).toBe(0);
  });
});

describe('what is counted', () => {
  it('counts only this app\'s own keys', () => {
    localStorage.setItem('socialop_user', 'a'.repeat(100));
    localStorage.setItem('chally_quests', 'b'.repeat(100));
    localStorage.setItem('some_other_app_key', 'c'.repeat(10_000));
    localStorage.setItem('supabase.auth.token', 'd'.repeat(10_000));

    const usage = readLocalStorageUsage();

    expect(usage.items).toBe(2);
    expect(usage.kb).toBe(expectedKb({
      socialop_user: 'a'.repeat(100),
      chally_quests: 'b'.repeat(100)
    }));
  });

  it('measures the key name as well as the value', () => {
    localStorage.setItem('socialop_x', '');

    // 'socialop_x' is 10 characters. Charging only the value would report 0 items' worth
    // of bytes for a key that still occupies space, and enough long keys would drift.
    expect(readLocalStorageUsage().kb).toBe(expectedKb({ socialop_x: '' }));
  });

  it('adds up across several entries', () => {
    const entries = {
      socialop_a: 'x'.repeat(2048),
      socialop_b: 'y'.repeat(2048),
      socialop_c: 'z'.repeat(2048)
    };
    Object.entries(entries).forEach(([key, value]) => localStorage.setItem(key, value));

    expect(readLocalStorageUsage()).toEqual({ kb: expectedKb(entries), items: 3 });
  });
});

describe('rounding', () => {
  it('rounds to whole kilobytes', () => {
    // An 11-character key plus 1024 characters of value is 1035 code units — 2070 bytes,
    // or 2.02 KB, which rounds to 2.
    localStorage.setItem('socialop_ab', 'x'.repeat(1024));

    expect(readLocalStorageUsage().kb).toBe(2);
  });

  it('reports a sub-kilobyte store as 0 KB but still counts its entries', () => {
    localStorage.setItem('socialop_tiny', 'x');

    // Not rounded up to 1 — that is the floor this extraction removed. `items` is what
    // keeps "0 KB" from reading as "nothing is stored": the panel shows both, and a
    // non-zero count with a zero size is a real state (a few hundred bytes).
    expect(readLocalStorageUsage()).toEqual({ kb: 0, items: 1 });
  });
});

describe('storage that throws', () => {
  it('reports zero rather than propagating', () => {
    // Private mode and sandboxed frames. This is a measurement rather than a fallback:
    // when `localStorage` is inaccessible, writes throw too, so nothing this app persists
    // is there to count.
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError: storage is not available');
    });

    expect(() => readLocalStorageUsage()).not.toThrow();
    expect(readLocalStorageUsage()).toEqual({ kb: 0, items: 0 });

    getItem.mockRestore();
  });

  it('reports zero when even reading the length throws', () => {
    const length = vi.spyOn(Storage.prototype, 'length', 'get').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(readLocalStorageUsage()).toEqual({ kb: 0, items: 0 });

    length.mockRestore();
  });
});
