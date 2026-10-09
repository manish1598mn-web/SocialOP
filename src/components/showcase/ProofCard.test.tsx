import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { CommunityProof } from '../../types';

/**
 * The first component test in this repo, and it exists for one assertion.
 *
 * `ProofCard` renders `VERIFIED (n%)` from a `CommunityProof`. The badge used to be
 * unconditional, so every proof claimed verification regardless of `isVerified` —
 * including the ones `challengeService` publishes with `isVerified: false`. The
 * register calls this the most visible lie in the product; it was in fact invisible,
 * because the badge sits inside the media block and no proof in this build has a
 * media preview. It was one change away from being on every card, which is why the
 * guard is here before that change rather than after it.
 *
 * A service test cannot cover this: `isVerified` was correctly `false` in storage the
 * whole time. The lie was in the render, so the test has to render.
 *
 * `ProofCard` calls `useApp()` for `navigateTo`, and the app's provider does
 * localStorage work on mount that has nothing to do with this component, so the
 * context module is mocked rather than provided.
 *
 * Assertions are vitest-native (`toBeNull`, and the throw from `getByText`) rather
 * than `jest-dom` matchers. `@testing-library/jest-dom` is installed and its matchers
 * are registered by `src/test/setup.ts`, but it is not in `tsconfig.app.json`'s
 * `types` array — so `toBeInTheDocument` would be a `tsc` error until that array is
 * extended, and this file does not need it. If more component tests arrive, adding
 * `"@testing-library/jest-dom"` there is the better fix than avoiding the matchers
 * everywhere.
 */

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({ navigateTo: vi.fn() })
}));

// Imported after the mock so the component picks up the mocked module. `vi.mock` is
// hoisted above the imports by vitest, so the ordering here is for the reader.
import { ProofCard } from './ProofCard';

function proof(overrides: Partial<CommunityProof> = {}): CommunityProof {
  return {
    id: 'proof_test',
    challengeId: 'ch_01',
    challengeTitle: 'Test Challenge',
    platform: 'instagram',
    contentType: 'reel',
    authorHandle: '@tester',
    authorName: 'Test User',
    authorAvatar: 'https://example.com/avatar.png',
    submittedUrl: 'https://www.instagram.com/p/abc123/',
    timestamp: new Date().toISOString(),
    likesCount: 0,
    fireCount: 0,
    isVerified: false,
    confidenceScore: 0,
    ...overrides
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('ProofCard verification claims', () => {
  it('does not claim verification for a proof nothing verified', () => {
    // The media URL is present deliberately: the badge lives inside the media block,
    // so without it this test would pass for the wrong reason — it would be asserting
    // that an unrendered branch is unrendered, not that the claim is conditional.
    render(
      <ProofCard
        proof={proof({ mediaPreviewUrl: 'https://example.com/preview.jpg', isVerified: false })}
      />
    );

    // A proof that was never verified must not carry the word at all — not
    // "VERIFIED (0%)", which is what the unconditional render produced.
    expect(screen.queryByText(/VERIFIED/i)).toBeNull();
  });

  it('renders the real score for a proof that was verified', () => {
    render(
      <ProofCard
        proof={proof({
          mediaPreviewUrl: 'https://example.com/preview.jpg',
          isVerified: true,
          confidenceScore: 74
        })}
      />
    );

    // 74 is the shape the edge function produces: 60 base, +25 for a successful
    // oEmbed, capped at 90. One scale, no division — this is the value the service
    // stores and the value shown. `getByText` throws when there is no match, so it is
    // the assertion; the `toBe` on the text confirms nothing wrapped it in a decimal.
    expect(screen.getByText(/VERIFIED/).textContent).toBe('VERIFIED (74%)');
  });

  it('rounds a fractional stored score rather than printing the decimal', () => {
    // Records written before the scales were unified could hold 0.68 in this field.
    render(
      <ProofCard
        proof={proof({
          mediaPreviewUrl: 'https://example.com/preview.jpg',
          isVerified: true,
          confidenceScore: 68.4
        })}
      />
    );

    expect(screen.getByText(/VERIFIED/).textContent).toBe('VERIFIED (68%)');
  });

  it('does not claim verification on a proof with no media and no verification', () => {
    // The shape every proof actually has today. This is what the showcase renders.
    render(<ProofCard proof={proof()} />);

    expect(screen.queryByText(/VERIFIED/i)).toBeNull();
  });
});

describe('ProofCard story trigger', () => {
  it('offers a reachable story trigger when the proof has no media', () => {
    const onClick = vi.fn();
    render(<ProofCard proof={proof()} onClick={onClick} />);

    // The trigger used to be a click handler on the media block only, which never
    // renders — so a card in the feed was unclickable and the reel was reachable only
    // from the feed header's button.
    fireEvent.click(screen.getByRole('button', { name: /watch story/i }));

    expect(onClick).toHaveBeenCalled();
  });

  it('renders no story trigger when the parent passes no handler', () => {
    render(<ProofCard proof={proof()} />);

    expect(screen.queryByRole('button', { name: /watch story/i })).toBeNull();
  });
});
