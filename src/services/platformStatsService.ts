import { challengeService } from './challengeService';

/**
 * PlatformStatsService — Single source of truth for all displayed statistics.
 *
 * Every number returned is computed from real data stored in challengeService.
 * When no data exists, the value is 0 — never a hardcoded fake number.
 */
class PlatformStatsService {
  // ─── Platform-Wide Challenge Stats ────────────────────────────────

  /** Total number of challenges available on the platform. */
  getTotalChallenges(): number {
    return challengeService.getAllChallenges().length;
  }

  /** Challenges that currently have at least one active participant. */
  getActiveChallenges(): number {
    return challengeService.getAllChallenges().filter(c => c.activeCount > 0).length;
  }

  /** Sum of completedCount across all challenges. */
  getTotalCompletions(): number {
    return challengeService.getAllChallenges().reduce((sum, c) => sum + c.completedCount, 0);
  }

  /** Sum of acceptedCount across all challenges. */
  getTotalAccepted(): number {
    return challengeService.getAllChallenges().reduce((sum, c) => sum + c.acceptedCount, 0);
  }

  /** Sum of dumpedCount across all challenges. */
  getTotalDumped(): number {
    return challengeService.getAllChallenges().reduce((sum, c) => sum + c.dumpedCount, 0);
  }

  /** Sum of activeCount across all challenges (people currently doing a challenge). */
  getTotalActiveParticipants(): number {
    return challengeService.getAllChallenges().reduce((sum, c) => sum + c.activeCount, 0);
  }

  /** Overall completion rate as a percentage (0-100). Returns 0 when no data. */
  getCompletionRate(): number {
    const completed = this.getTotalCompletions();
    const dumped = this.getTotalDumped();
    const total = completed + dumped;
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  }

  // ─── User-Level Stats ─────────────────────────────────────────────

  /** Number of challenges the current user has completed. */
  getUserCompletedCount(): number {
    return challengeService.getUser().completedChallengesCount;
  }

  /** Number of challenges the current user has created. */
  getUserCreatedCount(): number {
    return challengeService.getUser().createdChallengesCount;
  }

  /** Current user's active streak in days. */
  getUserStreakDays(): number {
    return challengeService.getUser().streakDays;
  }

  /** Current user's total XP. */
  getUserXP(): number {
    return challengeService.getUser().xp;
  }

  /** Current user's level. */
  getUserLevel(): number {
    return challengeService.getUser().level;
  }

  // ─── Community & Creator Stats ────────────────────────────────────

  /** Count of community proofs (verified completions shared publicly). */
  getVerifiedProofsCount(): number {
    return challengeService.getCommunityProofs().length;
  }

  /** Count of unique challenge creators on the platform. */
  getActiveCreators(): number {
    const challenges = challengeService.getAllChallenges();
    const creatorIds = new Set(challenges.map(c => c.creatorId));
    return creatorIds.size;
  }

  /** Total number of challenges created by the current user. */
  getUserPublishedChallenges(): number {
    return challengeService.getMyChallenges().length;
  }

  // ─── Formatting Utilities ─────────────────────────────────────────

  /**
   * Formats a number for display:
   *   0       → "0"
   *   999     → "999"
   *   1,234   → "1.2K"
   *   12,345  → "12.3K"
   *   1,200,000 → "1.2M"
   */
  formatStat(n: number): string {
    if (n < 1000) return n.toString();
    if (n < 1_000_000) {
      const k = n / 1000;
      return k >= 10
        ? `${Math.round(k)}K`
        : `${k.toFixed(1).replace(/\.0$/, '')}K`;
    }
    const m = n / 1_000_000;
    return `${m.toFixed(1).replace(/\.0$/, '')}M`;
  }

  // ─── User-Base Thresholds ──────────────────────────────────────────

  /** Total registered or participating users on the platform. */
  getTotalUsers(): number {
    const creators = this.getActiveCreators();
    const acceptedCount = this.getTotalAccepted();
    return Math.max(creators, acceptedCount);
  }

  /**
   * Only display platform-wide metrics once the user base reaches at least 1,000 users.
   * Keeps early-stage low vanity counts hidden until genuine social proof is established.
   */
  hasSufficientUsersForStats(): boolean {
    return this.getTotalUsers() >= MIN_USERS_FOR_PUBLIC_STATS;
  }

  // ─── Aggregated Snapshot ──────────────────────────────────────────

  /** Returns a snapshot of all key stats for components that need multiple values. */
  getSnapshot() {
    return {
      totalChallenges: this.getTotalChallenges(),
      activeChallenges: this.getActiveChallenges(),
      totalCompletions: this.getTotalCompletions(),
      totalAccepted: this.getTotalAccepted(),
      totalDumped: this.getTotalDumped(),
      totalActiveParticipants: this.getTotalActiveParticipants(),
      completionRate: this.getCompletionRate(),
      verifiedProofs: this.getVerifiedProofsCount(),
      activeCreators: this.getActiveCreators(),
      totalUsers: this.getTotalUsers(),
      userCompleted: this.getUserCompletedCount(),
      userCreated: this.getUserCreatedCount(),
      userStreak: this.getUserStreakDays(),
      userXP: this.getUserXP(),
      userLevel: this.getUserLevel(),
    };
  }
}

export const MIN_USERS_FOR_PUBLIC_STATS = 1000;
export const platformStatsService = new PlatformStatsService();
