/**
 * How much this app has actually put in `localStorage`.
 *
 * The Settings screen used to compute this inline and then round it up with
 * `Math.max(1, …)`, so a store holding nothing reported "1 KB used" — a fabricated
 * figure with a comment above it promising the opposite (register D16, §9's third row).
 * The comment is now a test in `storageUsage.test.ts` and the floor is gone.
 *
 * Only this app's own keys are counted. `socialop_` is the current prefix and `chally_`
 * is the one older builds wrote under, which `soundEffects.ts` still reads from; counting
 * anything else would attribute another tab's or another app's data on the same origin to
 * this one.
 */

/** One entry's cost, in bytes. */
export interface StorageUsage {
  /** Whole kilobytes, rounded. Under half a kilobyte this is `0` — see `items`. */
  kb: number;
  /** How many of this app's keys are stored. Distinguishes "empty" from "tiny". */
  items: number;
}

/** The prefixes this app has written under: the current one, and the one before it. */
const OWNED_KEY_PREFIXES = ['socialop_', 'chally_'];

function isOwnedKey(key: string): boolean {
  return OWNED_KEY_PREFIXES.some(prefix => key.startsWith(prefix));
}

/**
 * Measure the store.
 *
 * Each entry is charged `(key.length + value.length) * 2` bytes: `localStorage` holds
 * UTF-16 code units, and browsers count quota that way too. It is an estimate of the
 * string payload only — the spec allows implementations to add overhead, and none expose
 * it — which is why the number is presented as usage rather than as a fraction of a
 * quota the app can read.
 *
 * An unreadable store reports zero rather than throwing, and that is a measurement, not a
 * fallback: when `localStorage` is inaccessible (private mode, sandboxed frame, storage
 * disabled) writes throw too, so nothing this app persists is there to count.
 */
export function readLocalStorageUsage(): StorageUsage {
  try {
    let totalBytes = 0;
    let items = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key === null || !isOwnedKey(key)) continue;

      const value = localStorage.getItem(key) ?? '';
      totalBytes += (key.length + value.length) * 2;
      items++;
    }

    return { kb: Math.round(totalBytes / 1024), items };
  } catch {
    return { kb: 0, items: 0 };
  }
}

/**
 * The reference scale the usage bar is drawn against, in KB.
 *
 * The browsers' long-standing `localStorage` allowance is 5 MB per origin, and they
 * denominate it in UTF-16 code units — 5,242,880 characters. This module measures bytes,
 * charging 2 per code unit, so the comparable figure is 10,240 KB. (The old code divided
 * by 5000, which was "5 MB" read as bytes: it made every bar roughly twice as full as the
 * usage it claimed to show.)
 *
 * It is **not** a quota the app reads or enforces — no API reports the real one, and
 * browsers differ. It is the scale behind the bar, which is why the panel also prints the
 * measured figure in KB rather than a percentage.
 */
export const STORAGE_REFERENCE_KB = 10240;
