import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { Challenge, ChallengeCreationStatus } from '../../types';

/**
 * The guard for §8.3's Pause button, at the card.
 *
 * Two defects lived in this component and both are asserted here. The status pill read
 * `isPaused ? '⏸ PAUSED' : isTrending ? '🔥 TRENDING' : '🟢 LIVE'`, so a draft, an archived
 * challenge and a rejected one were all advertised as **LIVE** — while the Pause button
 * beside them moved a `useState` initialised from the prop and never re-synced, and toasted
 * "Challenge paused ⏸" before calling anything at all. Neither call site passed
 * `onToggleStatus`, so nothing was ever called.
 *
 * `onToggleStatus` is required now, which is why every render below passes a spy: the
 * signature itself is the first half of the fix. The second half is the write path, tested
 * in `src/services/challengeService.challengeStatus.test.ts` — this file only covers what
 * the card asks for and what it claims.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc`
 * error. `ProofCard.test.tsx` and `CompletionCelebration.test.tsx` carry the same note.
 */

// `vi.mock` is hoisted above every top-level declaration, so the mock functions are built
// with `vi.hoisted` rather than declared as consts below — the factory runs before those
// would be initialised.
const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({
    navigateTo: vi.fn(),
    user: { id: 'usr_1', username: 'ada', displayName: 'Ada Lovelace' },
  }),
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: () => ({ showToast }),
}));

// Imported after the mocks so the component and its modals pick up the mocked modules.
import { CreatorStatsCard } from './CreatorStatsCard';

function challenge(overrides: Partial<Challenge> = {}): Challenge {
  return {
    id: 'ch_mine',
    title: 'A challenge of my own',
    description: 'Do the thing.',
    platform: 'universal',
    contentType: 'post',
    category: 'fun',
    creatorId: 'usr_1',
    creatorName: 'Ada Lovelace',
    creatorHandle: '@ada',
    status: 'published',
    acceptedCount: 4,
    activeCount: 2,
    completedCount: 3,
    dumpedCount: 1,
    createdAt: '2026-09-01T00:00:00.000Z',
    ...overrides,
  };
}

function renderCard(overrides: Partial<Challenge> = {}) {
  const onToggleStatus = vi.fn();
  render(<CreatorStatsCard challenge={challenge(overrides)} onToggleStatus={onToggleStatus} />);
  return onToggleStatus;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  showToast.mockClear();
});

describe('CreatorStatsCard shows the status the record holds', () => {
  it('labels a published challenge LIVE and offers Pause', () => {
    renderCard({ status: 'published' });

    expect(screen.getByText('🟢 LIVE')).toBeTruthy();
    expect(screen.getByText('Pause Challenge')).toBeTruthy();
  });

  it('labels a paused challenge PAUSED and offers Resume', () => {
    renderCard({ status: 'paused' });

    expect(screen.getByText('⏸ PAUSED')).toBeTruthy();
    expect(screen.getByText('Resume Challenge')).toBeTruthy();
  });

  // The three statuses the old ternary rendered as LIVE.
  it.each<[ChallengeCreationStatus, string]>([
    ['draft', '📝 DRAFT'],
    ['archived', '📦 ARCHIVED'],
    ['rejected', '🚫 REJECTED'],
  ])('labels a %s challenge as %s, not LIVE', (status, label) => {
    renderCard({ status });

    expect(screen.getByText(label)).toBeTruthy();
    expect(screen.queryByText('🟢 LIVE')).toBeNull();
  });

  it('offers no pause or resume for a challenge that cannot toggle', () => {
    // Only published and paused are toggleable, so the button is absent rather than
    // requesting a transition the service would refuse.
    renderCard({ status: 'archived' });

    expect(screen.queryByText('Pause Challenge')).toBeNull();
    expect(screen.queryByText('Resume Challenge')).toBeNull();
  });

  it('marks a trending published challenge TRENDING', () => {
    renderCard({ status: 'published', isTrending: true });

    expect(screen.getByText('🔥 TRENDING')).toBeTruthy();
  });
});

describe('CreatorStatsCard asks for the change instead of claiming it', () => {
  it('requests pause with the challenge id when it is live', () => {
    const onToggleStatus = renderCard({ id: 'ch_42', status: 'published' });

    fireEvent.click(screen.getByText('Pause Challenge'));

    expect(onToggleStatus).toHaveBeenCalledTimes(1);
    expect(onToggleStatus).toHaveBeenCalledWith('ch_42', 'paused');
  });

  it('requests publish when it is paused', () => {
    const onToggleStatus = renderCard({ status: 'paused' });

    fireEvent.click(screen.getByText('Resume Challenge'));

    expect(onToggleStatus).toHaveBeenCalledWith('ch_mine', 'published');
  });

  it('says nothing itself, so the outcome comes from the real result', () => {
    // The removed behaviour: `handleToggle` toasted "Challenge paused ⏸" and then moved a
    // local flag, so a refusal from the service still showed a success.
    renderCard({ status: 'published' });

    fireEvent.click(screen.getByText('Pause Challenge'));

    expect(showToast).not.toHaveBeenCalled();
  });
});
