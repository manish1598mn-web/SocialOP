import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { CreatorOverviewData } from '../../types';

/**
 * The guard for §8.2's fabricated dashboard tile.
 *
 * The "Challenges Created" tile carried the hardcoded string **"↑ 100% active • Zero
 * flagged"**, on a grid whose other three tiles were all computed — so the one string nobody
 * measured was also the one that looked measured. It sits next to a claim that `totalCompleted`
 * is a count of "verified proofs", which it is not: it is `Σ completedCount`, and the
 * community proofs this app publishes are created with `isVerified: false` by design (§6 C3a).
 *
 * Both are now real. `publishedCount` and `flaggedCount` are derived in
 * `creatorAnalyticsService.getCreatorOverview()`, and the tests here check that the tile
 * renders whatever that service computes rather than a constant.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error.
 */

import { PerformanceSummaryGrid } from './PerformanceSummaryGrid';

function overview(overrides: Partial<CreatorOverviewData> = {}): CreatorOverviewData {
  return {
    totalCreated: 4,
    publishedCount: 3,
    flaggedCount: 1,
    totalAccepted: 120,
    totalCompleted: 45,
    totalDumped: 15,
    activeChallengers: 6,
    avgCompletionRate: 75,
    creatorCredits: 2,
    totalReach: 120,
    weeklyTrend: [],
    dumpReasonsBreakdown: {},
    tierInfo: {
      tier: 'bronze',
      label: 'Bronze Creator',
      badgeEmoji: '🥉',
      color: '#CD7F32',
      currentScore: 12,
      minScore: 0,
      nextTierMinScore: 50,
      progressPercent: 24,
      benefits: []
    },
    ...overrides
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe('PerformanceSummaryGrid states what it actually counted', () => {
  it('no longer claims 100% active and zero flagged', () => {
    render(<PerformanceSummaryGrid overview={overview()} />);

    expect(screen.queryByText(/100% active/i)).toBeNull();
    expect(screen.queryByText(/zero flagged/i)).toBeNull();
  });

  it('shows the real published and flagged counts', () => {
    render(<PerformanceSummaryGrid overview={overview({ totalCreated: 4, publishedCount: 3, flaggedCount: 1 })} />);

    expect(screen.getByText('3 of 4 published • 1 flagged')).toBeTruthy();
  });

  it('says so when the creator has published nothing', () => {
    // The old copy read "↑ 100% active" here too — with no challenges to be a percentage of.
    render(<PerformanceSummaryGrid overview={overview({ totalCreated: 0, publishedCount: 0, flaggedCount: 0 })} />);

    expect(screen.getByText('No challenges created yet')).toBeTruthy();
    expect(screen.queryByText(/100% active/i)).toBeNull();
  });

  it('calls the completion total what it is', () => {
    render(<PerformanceSummaryGrid overview={overview({ totalCompleted: 45 })} />);

    // Was "45 verified proofs". `totalCompleted` is Σ completedCount across the creator's
    // challenges, and proofs are unverified by design.
    expect(screen.getByText('45 challenge completions')).toBeTruthy();
    expect(screen.queryByText(/verified proofs/i)).toBeNull();
  });

  it('shows zero completions as a real zero', () => {
    render(<PerformanceSummaryGrid overview={overview({ totalCompleted: 0, avgCompletionRate: 0 })} />);

    expect(screen.getByText('0 challenge completions')).toBeTruthy();
    expect(screen.getByText('0%')).toBeTruthy();
  });
});
