import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { challengeService } from '../../services/challengeService';

/**
 * The guard for §7's conditional verification claims and the certificate fix.
 *
 * `CompletionCelebration` renders the screen a user sees immediately after finishing a
 * challenge, and it used to assert three things unconditionally: "was verified!" under
 * the title, "OFFICIALLY VERIFIED" in the certificate's seal, and "PASSED ✓" in its
 * metrics row. Only the cloud path verifies anything — the local pipeline
 * (`simulateVerificationPipeline`) fabricates a result without fetching the link — so
 * for the path most completions take, all three were claims about something that never
 * happened.
 *
 * The other half is register row 5: the certificate carried an ID, a title and a status,
 * and never named whose proof it was, which is the one thing a certificate is for.
 *
 * A service test cannot cover any of this. `proofOutcome` was already correct in
 * `completionSummary`; the lie was in the render, so the test has to render.
 *
 * Assertions are vitest-native rather than `jest-dom` matchers: `@testing-library/jest-dom`
 * is installed and registered by `src/test/setup.ts`, but it is not in
 * `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc` error.
 * `ProofCard.test.tsx` (the repo's first component test) has the same note.
 *
 * `prefersReducedMotion` is mocked to `true` so the component skips its confetti path
 * entirely: the real one gates a `requestAnimationFrame` loop around a dynamically
 * imported canvas library, which has nothing to do with what is asserted here and would
 * leave a running frame loop behind. The preference itself is tested directly in
 * `src/utils/confetti.test.ts`.
 */

vi.mock('../../context/AppContext', () => ({
  // Built inside the factory rather than referenced from the module body. `vi.mock` is
  // hoisted above every top-level declaration and the factory runs when this mocked
  // module is first imported — which is before a top-level `const user = {...}` on this
  // file would have been initialised.
  useApp: () => ({
    user: {
      id: 'usr_1',
      username: 'ada',
      displayName: 'Ada Lovelace',
      xp: 300,
      level: 2,
      streakDays: 7,
    },
  }),
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));

vi.mock('../../utils/soundEffects', () => ({
  sounds: { playSquadFanfare: vi.fn(), playLevelUp: vi.fn() },
}));

vi.mock('../../utils/confetti', () => ({
  prefersReducedMotion: () => true,
  fireConfetti: vi.fn(),
  loadConfetti: vi.fn(async () => null),
}));

// Imported after the mocks. `vi.mock` is hoisted above the imports by vitest, so the
// ordering here is for the reader.
import { CompletionCelebration } from './CompletionCelebration';

function renderCelebration(overrides: {
  proofOutcome: { confidenceScore: number; isVerified: boolean };
  leveledUp?: boolean;
}) {
  const challenge = challengeService.getAllChallenges()[0];
  vi.useFakeTimers();
  render(
    <CompletionCelebration
      challenge={challenge}
      xpEarned={150}
      creditsEarned={1}
      unlockedCreator
      proofOutcome={overrides.proofOutcome}
      leveledUp={overrides.leveledUp ?? false}
      onCreateChallenge={vi.fn()}
      onNextChallenge={vi.fn()}
    />
  );
  // The certificate lives behind a 1500ms reveal timer, so it does not exist until the
  // clock moves. Everything asserted about the certificate below depends on this.
  act(() => {
    vi.advanceTimersByTime(2000);
  });
  return challenge;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('CompletionCelebration claims nothing for an unverified proof', () => {
  it('does not say the proof was verified', () => {
    renderCelebration({ proofOutcome: { confidenceScore: 0, isVerified: false } });

    // The self-attested case: the local pipeline fabricated a result, so the screen
    // states what did happen. Reuses §6's wording for the same fact.
    expect(screen.queryByText(/was verified/i)).toBeNull();
    expect(screen.getByText(/was submitted/i)).toBeTruthy();
    expect(screen.getByText(/does not fetch your post/i)).toBeTruthy();
  });

  it('does not seal the certificate as verified or passed', () => {
    renderCelebration({ proofOutcome: { confidenceScore: 0, isVerified: false } });

    expect(screen.queryByText(/officially verified/i)).toBeNull();
    expect(screen.queryByText(/passed/i)).toBeNull();

    expect(screen.getByText(/self-attested/i)).toBeTruthy();
    expect(screen.getByText('SUBMITTED')).toBeTruthy();
  });

  it('still names the holder, which was missing in both cases', () => {
    renderCelebration({ proofOutcome: { confidenceScore: 0, isVerified: false } });

    // Register row 5. The display name and handle come off the context user the
    // component already read for other reasons.
    expect(screen.getByText(/Ada Lovelace/)).toBeTruthy();
    expect(screen.getByText(/@ada/)).toBeTruthy();
  });
});

describe('CompletionCelebration claims verification only where there was one', () => {
  it('reports the score the server returned', () => {
    renderCelebration({ proofOutcome: { confidenceScore: 74, isVerified: true } });

    expect(screen.getByText(/was verified — confidence 74%/i)).toBeTruthy();
    expect(screen.getByText(/officially verified/i)).toBeTruthy();
    expect(screen.getByText('VERIFIED 74%')).toBeTruthy();
  });

  it('rounds a fractional score rather than printing a decimal', () => {
    renderCelebration({ proofOutcome: { confidenceScore: 68.4, isVerified: true } });

    expect(screen.getByText('VERIFIED 68%')).toBeTruthy();
  });
});

describe('the streak multiplier shown is the one the user is paid', () => {
  it('reads the service table rather than a second copy of it', () => {
    // A 7-day streak pays 1.5×: `getStreakMultiplier()` returns 1.5 at 7 and 2.0 at 14,
    // and the database's `streak_multiplier()` is documented to match it exactly. The
    // inline table this replaced printed "2×" here, and "3×" at 14 days — a multiplier
    // the user was never paid, on a number they can check against their own XP delta.
    challengeService.applyServerProgress({ streak: 7 });
    expect(challengeService.getStreakMultiplier()).toBe(1.5);

    renderCelebration({ proofOutcome: { confidenceScore: 0, isVerified: false } });

    // `.trim()` because testing-library normalises the *matcher* input, not the node it
    // returns: `textContent` here is the raw JSX whitespace, so the assertion has to
    // normalise its own side.
    expect(screen.getByText(/XP MULTIPLIER/).textContent?.trim()).toBe('1.5× XP MULTIPLIER');
  });

  it('shows no multiplier badge at all below the first tier', () => {
    challengeService.applyServerProgress({ streak: 1 });
    expect(challengeService.getStreakMultiplier()).toBe(1.0);

    renderCelebration({ proofOutcome: { confidenceScore: 0, isVerified: false } });

    expect(screen.queryByText(/XP MULTIPLIER/)).toBeNull();
  });
});
