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

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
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
