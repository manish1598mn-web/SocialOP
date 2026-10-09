import { supabase, isCloudConfigured } from './supabaseClient';
import { rankEntries, isHiddenByStealth, type LeaderboardCandidate } from './leaderboardService';
import { safeAvatarUrl } from './cloudAuthService';
import type { LeaderboardCategory, LeaderboardEntry } from '../types';

/**
 * Client bridge to the real, shared leaderboard — the one read path in the app
 * that queries a table other than `profiles` for the current user.
 *
 * `profiles` SELECT is already world-readable (`USING (true)`, 20260907_init.sql),
 * so this needs no new policy and works with the anon key. It is a plain ordered
 * read of real users, replacing the empty MOCK_* pools the offline path uses.
 *
 * Ranking is done by `rankEntries` in leaderboardService, shared with the offline
 * path, so both label and order rows identically.
 */

/** Only the displayed columns — never `select('*')`. */
const PROFILE_COLUMNS = 'id, username, display_name, avatar_url, xp, level, streak, creator_score';

/** The column each category ranks by. Mirrors `metricFor` in leaderboardService. */
const ORDER_COLUMN: Record<LeaderboardCategory, string> = {
  xp: 'xp',
  creators: 'creator_score',
  streaks: 'streak',
};

/**
 * Top-N page size. A user ranked below this is simply not returned, and so will
 * not see their own row in the table — accurate rather than invented, but worth
 * knowing if the user base ever exceeds it.
 */
const PAGE_SIZE = 100;

interface ProfileRow {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  xp: number | null;
  level: number | null;
  streak: number | null;
  creator_score: number | null;
}

/** Postgres columns arrive nullable; fall back to the same new-user defaults the
 *  rest of the app uses (0 XP, level 1, streak 1) rather than to zeroed progress. */
function num(value: number | null | undefined, fallback: number): number {
  return typeof value === 'number' ? value : fallback;
}

class CloudLeaderboardService {
  public isAvailable(): boolean {
    return isCloudConfigured() && !!supabase;
  }

  /**
   * Returns the real ranked leaderboard, or `null` when the cloud is unavailable
   * or the query failed. `null` (rather than `[]`) lets the caller distinguish
   * "could not load" from "no other users exist" and fall back to the offline path.
   */
  public async fetchLeaderboard(
    category: LeaderboardCategory,
    currentUserId: string | null,
    limit: number = PAGE_SIZE
  ): Promise<LeaderboardEntry[] | null> {
    if (!this.isAvailable() || !supabase) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(PROFILE_COLUMNS)
        .order(ORDER_COLUMN[category], { ascending: false })
        .limit(limit);

      if (error) {
        console.warn('[CloudLeaderboard] fetch failed:', error.message);
        return null;
      }
      if (!Array.isArray(data)) return null;

      const candidates: LeaderboardCandidate[] = (data as ProfileRow[]).map((row) => ({
        userId: row.id,
        displayName: row.display_name || row.username || 'Orbiter',
        username: row.username || 'orbiter',
        // Reuses the scheme allowlist from cloudAuthService (H6) so a stored
        // javascript:/data: URL can never reach an <img src>.
        avatar: safeAvatarUrl(row.avatar_url),
        level: num(row.level, 1),
        xp: num(row.xp, 0),
        streakDays: num(row.streak, 1),
        creatorScore: num(row.creator_score, 0),
      }));

      // The same stealth rule the offline board applies, so turning the setting on
      // removes your row whichever source the table is showing (§9). Note what this is
      // not: the row still exists in `profiles` and everyone else's board still carries
      // it — this hides it from the view you are looking at, which is what the setting's
      // description now says.
      return rankEntries(candidates, category, currentUserId)
        .filter(entry => !isHiddenByStealth(entry.userId, currentUserId));
    } catch (err) {
      console.warn('[CloudLeaderboard] fetch error:', err);
      return null;
    }
  }
}

export const cloudLeaderboardService = new CloudLeaderboardService();
