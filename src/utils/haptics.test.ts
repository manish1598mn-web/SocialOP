import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { pulseHaptics } from './haptics';
import { setPreference } from './preferences';

/**
 * C2's guard — the haptics toggle's promise, made true.
 *
 * The toggle wrote `socialop_haptics` and read it back to draw its switch. The only
 * vibration in the app was the 30 ms buzz the toggle fired as feedback for being turned
 * on, which happened whether or not the setting ended up on, and nothing else in the repo
 * read the key. Three real actions now pulse through here.
 *
 * jsdom implements no `navigator.vibrate` at all, which is also the real state on desktop
 * browsers and in Safari — so the "device cannot vibrate" case needs no simulation and the
 * "device can" case needs a stub.
 */

function stubVibrate(impl: (pattern: number | number[]) => boolean = () => true) {
  const vibrate = vi.fn(impl);
  vi.stubGlobal('navigator', { vibrate });
  return vibrate;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  // The preference defaults to on, so most cases below start from the enabled state and
  // opt out explicitly rather than the reverse.
  localStorage.setItem('socialop_haptics', 'true');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('when enabled and supported', () => {
  it('pulses the device', () => {
    const vibrate = stubVibrate();

    pulseHaptics();

    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('uses a short default pattern', () => {
    const vibrate = stubVibrate();

    pulseHaptics();

    // Short enough to read as a tap rather than an alert. The toggle's own preview used
    // 30 ms; the app's actions are more frequent, so the default is shorter.
    expect(vibrate).toHaveBeenCalledWith(15);
  });

  it('passes a caller-supplied pattern through unchanged', () => {
    const vibrate = stubVibrate();

    pulseHaptics([10, 40, 10]);

    expect(vibrate).toHaveBeenCalledWith([10, 40, 10]);
  });
});

describe('when the preference is off', () => {
  it('does not pulse even though the device supports it', () => {
    const vibrate = stubVibrate();
    setPreference('haptics', false);

    pulseHaptics();

    // The assertion the old code could not make: the key was written, then read only by
    // the switch that wrote it.
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('pulses again once the preference is turned back on', () => {
    const vibrate = stubVibrate();

    setPreference('haptics', false);
    pulseHaptics();
    expect(vibrate).not.toHaveBeenCalled();

    setPreference('haptics', true);
    pulseHaptics();
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('reads the preference at call time rather than caching it', () => {
    const vibrate = stubVibrate();

    // Written directly to storage, the way another tab or the Settings handler would —
    // a module-level cache would answer from whatever it read first.
    localStorage.setItem('socialop_haptics', 'false');
    pulseHaptics();
    expect(vibrate).not.toHaveBeenCalled();
  });
});

describe('when the device cannot vibrate', () => {
  it('is silent when vibrate is absent', () => {
    // The real desktop state, and jsdom's. `'vibrate' in navigator` is false here; the
    // module checks `typeof … === 'function'`, which is the stricter test that also
    // catches a property that exists and is not callable.
    vi.stubGlobal('navigator', {});

    expect(() => pulseHaptics()).not.toThrow();
  });

  it('is silent when vibrate exists but is not callable', () => {
    const notAFunction = true;
    vi.stubGlobal('navigator', { vibrate: notAFunction });

    expect(() => pulseHaptics()).not.toThrow();
  });

  it('is silent when there is no navigator at all', () => {
    // Server-side rendering or a worker context with no DOM globals.
    vi.stubGlobal('navigator', undefined);

    expect(() => pulseHaptics()).not.toThrow();
  });
});

describe('a device that refuses the pulse', () => {
  it('swallows a throw', () => {
    const vibrate = stubVibrate(() => {
      throw new Error('NotAllowedError: user has not interacted with the document');
    });

    // Chrome throws on a background tab. Haptics are decorative: they must never
    // interrupt the accept, proof submission or skip that triggered them.
    expect(() => pulseHaptics()).not.toThrow();
    expect(vibrate).toHaveBeenCalled();
  });

  it('treats a false return as ordinary', () => {
    // A browser that declines without throwing — `false` is a valid answer, not an error.
    const vibrate = stubVibrate(() => false);

    expect(() => pulseHaptics()).not.toThrow();
    expect(vibrate).toHaveBeenCalled();
  });
});
