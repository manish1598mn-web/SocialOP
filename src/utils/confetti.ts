import type confettiType from 'canvas-confetti';

type ConfettiOptions = Parameters<typeof confettiType>[0];

/**
 * Lazy wrapper around `canvas-confetti` (Phase 10 code-splitting).
 *
 * The library (~7 kB gzipped, plus its own canvas machinery) is only needed for
 * celebratory moments (quest claim, mission completion), so it is loaded on
 * demand via dynamic import instead of being bundled into the main chunk. The
 * module-level promise memoizes the import so repeated bursts reuse it.
 *
 * It also centralizes the prefers-reduced-motion guard (register F12): when the
 * user opts out of non-essential motion, confetti is skipped entirely.
 */

let confettiPromise: Promise<typeof confettiType> | null = null;

/**
 * Storage key for the in-app reduced-motion override.
 *
 * Defined here, next to the function that reads it, and imported by the Settings toggle
 * that writes it — writer and reader share one string rather than agreeing by hand,
 * which is how the toggle came to be written and never read at all.
 */
const REDUCED_MOTION_STORAGE_KEY = 'socialop_reduced_motion';

/** Read only the in-app override, ignoring the OS preference (for the Settings switch,
 *  which controls that override and nothing else). */
export function getReducedMotionPreference(): boolean {
  try {
    return typeof localStorage !== 'undefined' &&
      localStorage.getItem(REDUCED_MOTION_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Set the in-app reduced-motion override.
 *
 * No notification is needed: `prefersReducedMotion()` reads the stored value directly
 * and every motion path calls it, so the very next burst honours the change.
 */
export function setReducedMotionPreference(enabled: boolean): void {
  try {
    localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, String(enabled));
  } catch {
    // Storage unavailable (private mode, sandboxed frame). The OS preference is still
    // honoured, so motion is suppressed for whoever needs it most.
  }
}

/**
 * Load (and memoize) the canvas-confetti function. Returns null if the dynamic
 * import fails. Use this when you need the raw function for a custom loop (e.g.
 * a requestAnimationFrame side-cannon); otherwise prefer fireConfetti.
 */
export async function loadConfetti(): Promise<typeof confettiType | null> {
  try {
    if (!confettiPromise) {
      confettiPromise = import('canvas-confetti').then(m => m.default);
    }
    return await confettiPromise;
  } catch {
    return null;
  }
}

/**
 * Whether the user has asked for reduced motion.
 *
 * Two signals, OR'd, because they are two different users. The OS media query is the
 * system-level preference and needs no app involvement; the stored flag is the in-app
 * Settings toggle. Until §7 only the first was read: `SettingsView` wrote
 * `socialop_reduced_motion` and read it back to draw its own switch, and nothing else
 * in the repo mentioned it, so the control the product offers did nothing (D26).
 *
 * `localStorage` is wrapped because it throws in sandboxed and private-mode contexts,
 * and a decorative preference is not worth an exception during a celebration.
 */
export function prefersReducedMotion(): boolean {
  const osPreference =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let storedPreference = false;
  try {
    storedPreference = typeof localStorage !== 'undefined' &&
      localStorage.getItem(REDUCED_MOTION_STORAGE_KEY) === 'true';
  } catch {
    storedPreference = false;
  }

  return osPreference || storedPreference;
}

/**
 * Fire a confetti burst. Resolves once the burst has been dispatched (or
 * immediately, as a no-op, when reduced motion is preferred). Never throws:
 * a failed dynamic import is swallowed so a celebration cannot break the UI.
 */
export async function fireConfetti(options: ConfettiOptions): Promise<void> {
  if (prefersReducedMotion()) return;
  const confetti = await loadConfetti();
  // Confetti is purely decorative; a failed load is a silent no-op.
  confetti?.(options);
}
