import { getPreference } from './preferences';

/**
 * Haptic feedback, gated by the Settings preference that promises it.
 *
 * `socialop_haptics` was the clearest case of §9's first row: the toggle wrote the key,
 * read it back to draw its switch, and nothing else consulted it, so the only vibration in
 * the app was the 30 ms buzz the toggle itself fired as feedback for being switched on —
 * after which the setting had no effect on anything. The three actions the row names now
 * pulse through here, and the toggle's own preview does too.
 *
 * `navigator.vibrate` is a no-op on desktop browsers and unimplemented in Safari and in
 * iOS browsers generally, which is why the copy says devices without vibration support
 * ignore it rather than promising a pulse. The feature check is `typeof === 'function'`
 * rather than `'vibrate' in navigator`, because the latter passes for a property that
 * exists and is not callable.
 */

/** Milliseconds, or a pattern of on/off durations. */
export type HapticPattern = number | number[];

/** A short, single tick — enough to feel like a response, short enough to stay subtle. */
const DEFAULT_PATTERN_MS = 15;

/**
 * Pulse the device, if the user asked for it and the device can.
 *
 * Never throws and never returns anything: haptics are decorative, and a device that
 * refuses them (no support, no permission, a browser that throws on a background tab)
 * must not be able to interrupt an accept, a proof submission or a skip.
 */
export function pulseHaptics(pattern: HapticPattern = DEFAULT_PATTERN_MS): void {
  if (!getPreference('haptics')) return;

  try {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    navigator.vibrate(pattern);
  } catch {
    // Unsupported pattern, or a browser that throws instead of returning false.
  }
}
