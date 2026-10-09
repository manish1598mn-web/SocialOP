import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

/**
 * The guard for §8.2's fabricated skip analytics.
 *
 * `DumpReasonsChart` carried `const totalDumps = [...].reduce(...) || 1`. The `|| 1` was a
 * divide-by-zero guard for the percentage below it — but the same variable fed the badge in
 * the header, so **every creator with no skips was told "1 total skips"**. The guard leaked
 * from the arithmetic into the display. A `DumpReasonsChart` test is the only place that can
 * catch it: the input (`reasons`) was correct all along.
 *
 * The panel also rendered all six reasons whether or not anyone had picked them, so an
 * untouched challenge showed six rows at 0%, and it closed with a "Challenges under 5 min
 * with 3 or fewer steps have a 38% higher completion rate" tip that measured nothing — no
 * step count, no duration, no correlation exists anywhere in this codebase. Both are gone.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error.
 */

import { DumpReasonsChart } from './DumpReasonsChart';

const REASONS = {
  'Too difficult': 0,
  'Not interesting': 0,
  "Can't do it right now": 0,
  'Wrong platform': 0,
  'Not comfortable': 0,
  Other: 0
};

beforeEach(() => {
  localStorage.clear();
});

describe('DumpReasonsChart does not invent a skip count', () => {
  it('reports zero skips as zero, not as one', () => {
    render(<DumpReasonsChart reasons={REASONS} />);

    // Register row 2 / finding B2: the `|| 1` guard reached the badge.
    expect(screen.getByText('0 total skips')).toBeTruthy();
    expect(screen.queryByText('1 total skips')).toBeNull();
  });

  it('says there is nothing to break down instead of drawing six empty bars', () => {
    render(<DumpReasonsChart reasons={REASONS} />);

    expect(screen.getByText(/No skips recorded yet/i)).toBeTruthy();
    // Every reason is absent, including the ones that were drawn at 0%.
    expect(screen.queryByText('Too difficult')).toBeNull();
    expect(screen.queryByText('Not interesting')).toBeNull();
    expect(screen.queryByText('Other')).toBeNull();
  });

  it('no longer asserts a completion-rate finding that was never measured', () => {
    render(<DumpReasonsChart reasons={{ ...REASONS, 'Too difficult': 3 }} />);

    expect(screen.queryByText(/38%/)).toBeNull();
    expect(screen.queryByText(/completion rate/i)).toBeNull();
  });

  it('handles a missing reason map without a crash', () => {
    // The dashboard always passes the service's six-key map, but an empty object is what a
    // creator with no dump history actually has in it.
    render(<DumpReasonsChart reasons={{}} />);

    expect(screen.getByText('0 total skips')).toBeTruthy();
  });
});

describe('DumpReasonsChart reads the reasons it was given', () => {
  it('pluralises a single skip', () => {
    render(<DumpReasonsChart reasons={{ ...REASONS, 'Too difficult': 1 }} />);

    expect(screen.getByText('1 total skip')).toBeTruthy();
    expect(screen.getByText('1 (100%)')).toBeTruthy();
  });

  it('computes the percentage from the real total, not the count of reasons', () => {
    render(<DumpReasonsChart reasons={{ ...REASONS, 'Too difficult': 3, Other: 1 }} />);

    expect(screen.getByText('4 total skips')).toBeTruthy();
    // 3 of 4 and 1 of 4 — not 75% of the four reasons listed.
    expect(screen.getByText('3 (75%)')).toBeTruthy();
    expect(screen.getByText('1 (25%)')).toBeTruthy();
  });

  it('omits reasons nobody picked', () => {
    render(<DumpReasonsChart reasons={{ ...REASONS, 'Not comfortable': 2 }} />);

    expect(screen.getByText('Not comfortable')).toBeTruthy();
    expect(screen.queryByText('Wrong platform')).toBeNull();
    expect(screen.queryByText('Too difficult')).toBeNull();
  });

  it('orders the reasons by count, most skipped first', () => {
    render(<DumpReasonsChart reasons={{ ...REASONS, 'Too difficult': 1, Other: 5 }} />);

    const other = screen.getByText('Other');
    const tooDifficult = screen.getByText('Too difficult');
    // `compareDocumentPosition` returns FOLLOWING (4) when the second node comes after the
    // first in document order. The list was sorted by this already; the assertion pins it
    // now that zero-count reasons no longer pad the top of it.
    expect(other.compareDocumentPosition(tooDifficult) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
