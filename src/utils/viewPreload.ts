/**
 * View Preloading Utilities
 * Allows pre-fetching JavaScript chunks during idle periods or hover events
 * so user navigations (especially Sign In / Sign Up) feel instantaneous (0ms perceived lag).
 */

let authPreloaded = false;
let discoveryPreloaded = false;
let onboardingPreloaded = false;

export function preloadAuthView(): void {
  if (authPreloaded) return;
  authPreloaded = true;
  import('../views/AuthView').catch(() => {
    authPreloaded = false;
  });
}

export function preloadDiscoveryView(): void {
  if (discoveryPreloaded) return;
  discoveryPreloaded = true;
  import('../views/DiscoveryFeedView').catch(() => {
    discoveryPreloaded = false;
  });
}

export function preloadOnboardingView(): void {
  if (onboardingPreloaded) return;
  onboardingPreloaded = true;
  import('../views/OnboardingView').catch(() => {
    onboardingPreloaded = false;
  });
}

/**
 * Schedule background warming of critical routes during browser idle time
 */
export function scheduleIdlePreload(): void {
  if (typeof window === 'undefined') return;

  const schedule = (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback ||
    ((cb: () => void) => setTimeout(cb, 1200));

  schedule(() => {
    preloadAuthView();
    preloadDiscoveryView();
  });
}
