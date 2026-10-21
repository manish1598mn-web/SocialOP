/**
 * View Preloading Utilities (Phase 14 Performance Acceleration)
 * Pre-fetches lazy view chunks during browser idle time or on user hover/touch
 * so that navigation to critical routes (Auth, Discovery, Active, Onboarding) is instantaneous (0ms perceived latency).
 */

let authPreloaded = false;
let discoveryPreloaded = false;
let activePreloaded = false;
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

export function preloadActiveView(): void {
  if (activePreloaded) return;
  activePreloaded = true;
  import('../views/ActiveChallengeView').catch(() => {
    activePreloaded = false;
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

  const schedule =
    (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback ||
    ((cb: () => void) => setTimeout(cb, 1200));

  schedule(() => {
    preloadDiscoveryView();
    preloadActiveView();
    preloadAuthView();
  });
}
