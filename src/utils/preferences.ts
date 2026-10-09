/**
 * The app's stored boolean preferences, and the only place their keys are spelled.
 *
 * Five Settings toggles used to write a `localStorage` key and read it straight back to
 * draw their own switch — the key string hand-typed at the write site and again at the
 * read site, and owned by neither (D26 and §9's first row). So the control the product
 * offers changed nothing: `socialop_haptics`, `socialop_alert_streak`,
 * `socialop_alert_creator`, `socialop_stealth_mode` and `socialop_public_showcase`
 * appeared nowhere else in the repo.
 *
 * Each key now has one definition and typed accessors. `confetti.ts` set the pattern for
 * `socialop_reduced_motion` — the module that owns a key defines it and exports a reader
 * and a writer — and this generalizes it to the five that were left behind. A caller now
 * asks `getPreference('streakAlerts')` and cannot misspell the key, and the switch that
 * draws the toggle and the code that acts on it read the same value by construction.
 *
 * `soundEffects.ts` is the same idea at its simplest: one owner for
 * `socialop_audio_muted`, cached at construction because it is consulted on every sound.
 * These are read through instead, because they are consulted a handful of times per
 * interaction at most and a cache would go stale against another tab.
 */

export type PreferenceKey =
  | 'haptics'
  | 'streakAlerts'
  | 'creatorAlerts'
  | 'stealthMode'
  | 'publicShowcase';

/**
 * Storage key and default for each preference.
 *
 * Both are copied from the code this replaces rather than chosen here: the defaults are
 * the values the old lazy initialisers produced when nothing was stored (`!== 'false'`
 * for the three that default on, `=== 'true'` for stealth mode), so no existing
 * installation sees a setting flip on upgrade, and the encodings are the raw `'true'` /
 * `'false'` strings the old handlers wrote, so nothing already stored is misread.
 */
const PREFERENCES: Record<PreferenceKey, { storageKey: string; defaultValue: boolean }> = {
  haptics: { storageKey: 'socialop_haptics', defaultValue: true },
  streakAlerts: { storageKey: 'socialop_alert_streak', defaultValue: true },
  creatorAlerts: { storageKey: 'socialop_alert_creator', defaultValue: true },
  stealthMode: { storageKey: 'socialop_stealth_mode', defaultValue: false },
  publicShowcase: { storageKey: 'socialop_public_showcase', defaultValue: true }
};

/**
 * Read a preference.
 *
 * Anything other than the exact string `'true'` or `'false'` reads as the default, which
 * matters for a key that was never written (nothing to read) and for one holding
 * something a previous build or another tool left there. `localStorage` itself is
 * wrapped because it throws in private mode and sandboxed frames — a boolean preference
 * is not worth an exception on a settings screen, and the default is a truthful answer
 * to "what is this set to" when nothing could be read.
 */
export function getPreference(key: PreferenceKey): boolean {
  const { storageKey, defaultValue } = PREFERENCES[key];
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return defaultValue;
  } catch {
    return defaultValue;
  }
}

/**
 * Write a preference.
 *
 * No notification and no cache to invalidate: every consumer reads through, so the next
 * call sees the change. Failing to store is swallowed for the same reason as above — the
 * in-memory `useState` a caller keeps alongside this still moves, so the switch responds
 * even when the value cannot be persisted.
 */
export function setPreference(key: PreferenceKey, value: boolean): void {
  try {
    localStorage.setItem(PREFERENCES[key].storageKey, String(value));
  } catch {
    // Storage unavailable or full. The caller's own state carries the change for this
    // session; nothing else can be done and nothing is worth throwing over.
  }
}
