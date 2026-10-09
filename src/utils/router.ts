import type { AppView } from '../types';

/**
 * Pure URL <-> view mapping (Phase 7). The app keeps its context-driven view
 * switch; this module just keeps the address bar in sync so screens have real,
 * shareable URLs and Back/Forward work (C10). No router dependency.
 */

export interface RouteState {
  view: AppView;
  challengeId?: string;
}

// AppView -> URL path segment. Views not listed fall back to '/'.
const VIEW_TO_PATH: Partial<Record<AppView, string>> = {
  home: '/',
  discovery: '/discover',
  active: '/active',
  verify: '/verify',
  completion: '/complete',
  create: '/create',
  'my-challenges': '/my-challenges',
  'creator-dashboard': '/creator',
  'challenge-detail': '/challenge',
  showcase: '/showcase',
  activity: '/activity',
  leaderboard: '/leaderboard',
  profile: '/profile',
  settings: '/settings',
  auth: '/auth',
  onboarding: '/welcome',
  // Reachable cold from an emailed recovery link, so it must survive a hard load
  // and must NOT join TRANSIENT_VIEWS below.
  'reset-password': '/reset-password',
};

// Reverse map (path segment without leading slash) -> view.
const PATH_TO_VIEW: Record<string, AppView> = Object.entries(VIEW_TO_PATH).reduce(
  (acc, [view, path]) => {
    const seg = path === '/' ? '' : path.replace(/^\//, '');
    acc[seg] = view as AppView;
    return acc;
  },
  {} as Record<string, AppView>,
);

// Transient views depend on session state (active challenge, completion summary,
// onboarding meta). Landing on them cold from a shared URL would show an empty
// state, so parsing resolves them to home instead.
const TRANSIENT_VIEWS = new Set<AppView>(['verify', 'completion', 'onboarding', 'active']);

/** Build the URL path for a view (+ optional challenge id). */
export function buildPath(view: AppView, challengeId?: string): string {
  if (view === 'challenge-detail' && challengeId) {
    return `/challenge/${encodeURIComponent(challengeId)}`;
  }
  return VIEW_TO_PATH[view] ?? '/';
}

/**
 * Parse the current location into a route. Handles the path form (/discover,
 * /challenge/<id>) and the legacy deep-link forms (?challenge=<id>,
 * #challenge=<id>). Returns null when the URL maps to nothing meaningful.
 */
export function parseLocation(pathname: string, search: string, hash: string): RouteState | null {
  // Legacy deep links first (kept working).
  const params = new URLSearchParams(search);
  const challengeQuery = params.get('challenge');
  if (challengeQuery) {
    return { view: 'challenge-detail', challengeId: challengeQuery };
  }
  if (hash.startsWith('#challenge=')) {
    return { view: 'challenge-detail', challengeId: hash.replace('#challenge=', '') };
  }

  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);

  // Root path -> home.
  if (segments.length === 0) return { view: 'home' };

  // /challenge/<id>
  if (segments[0] === 'challenge' && segments[1]) {
    return { view: 'challenge-detail', challengeId: decodeURIComponent(segments[1]) };
  }

  const view = PATH_TO_VIEW[segments[0]];
  if (!view) return { view: 'home' };
  if (TRANSIENT_VIEWS.has(view)) return { view: 'home' };
  return { view };
}
