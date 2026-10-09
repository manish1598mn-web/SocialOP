import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  prefersReducedMotion,
  getReducedMotionPreference,
  setReducedMotionPreference,
} from './confetti';

/**
 * The guard for §7's reduced-motion fix.
 *
 * The register read this backwards. It described `prefersReducedMotion()` as the broken
 * half; the function has always read a real OS media query and `CompletionCelebration`
 * has always consulted it. The broken half was the **Settings toggle**: it wrote
 * `socialop_reduced_motion` and read it straight back to draw its own switch, and
 * nothing else in the repo mentioned the key — so the accessibility control the product
 * offers did nothing at all.
 *
 * The fix is an OR in the one function every motion path already calls, which makes
 * these two honest states into one: a user whose OS asks for reduced motion gets it
 * without touching Settings, and a user whose OS does not can still ask for it here.
 *
 * jsdom's `matchMedia` does not evaluate media queries — it returns `matches: false`
 * for everything — so the OS half is stubbed rather than simulated.
 */

function stubOsPreference(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduce && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('prefersReducedMotion reads both signals', () => {
  it('honours the OS preference on its own', () => {
    stubOsPreference(true);
    expect(prefersReducedMotion()).toBe(true);
  });

  it('honours the in-app toggle on its own — the half that never worked', () => {
    stubOsPreference(false);
    setReducedMotionPreference(true);

    // This is the assertion the old code could not have passed: the value Settings
    // wrote was stored correctly and read by nothing, so turning the toggle on left
    // confetti running.
    expect(prefersReducedMotion()).toBe(true);
  });

  it('is off when neither signal is set', () => {
    stubOsPreference(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it('goes back off when the toggle is turned off', () => {
    stubOsPreference(false);
    setReducedMotionPreference(true);
    expect(prefersReducedMotion()).toBe(true);

    setReducedMotionPreference(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it('stays on via the OS preference even if the toggle is off', () => {
    stubOsPreference(true);
    setReducedMotionPreference(false);

    // The OR, stated as the case that distinguishes it from a plain override: the OS
    // setting cannot be switched off from inside the app.
    expect(prefersReducedMotion()).toBe(true);
  });
});

describe('getReducedMotionPreference reads only the in-app override', () => {
  it('ignores the OS preference', () => {
    stubOsPreference(true);

    // What the Settings switch reflects. If it returned the effective state, an OS-level
    // preference would draw the switch as ON, and turning it off would appear to fail —
    // motion would still be suppressed by the very signal the switch does not control.
    expect(getReducedMotionPreference()).toBe(false);
  });

  it('round-trips what the toggle writes', () => {
    stubOsPreference(false);
    setReducedMotionPreference(true);
    expect(getReducedMotionPreference()).toBe(true);

    setReducedMotionPreference(false);
    expect(getReducedMotionPreference()).toBe(false);
  });
});
