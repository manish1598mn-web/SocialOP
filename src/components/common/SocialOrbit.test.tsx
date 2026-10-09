import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

/**
 * The orbit once drew its paths as dashed strokes, which read as stitched "-- --"
 * debris across the hero rather than gravitational light. The rules this file pins:
 * no dashed strokes remain anywhere in the visual, and the continuous strokes carry
 * the blur filters that turn them into soft trails. The merge with the hero
 * background (ambient flare + edge-dissolve mask) is CSS on `.hero-orbit-stage`,
 * asserted nowhere here because jsdom does not compute layout or masks.
 *
 * Assertions are vitest-native rather than jest-dom matchers: `@testing-library/jest-dom`
 * is not in `tsconfig.app.json`'s `types` array, so `toBeInTheDocument` would be a `tsc` error.
 */

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({ navigateTo: vi.fn(), activeChallenge: null }),
}));

import { SocialOrbit } from './SocialOrbit';

describe('SocialOrbit draws soft continuous lines', () => {
  it('renders no dashed strokes in the orbital ring layer', () => {
    const { container } = render(<SocialOrbit />);
    // Scoped to the ring SVG: the tiny OrbitLogo mark keeps its own dashed glyph ring,
    // which is a brand detail and not one of the hero's line strokes.
    const rings = container.querySelector('.social-orbit-container > svg');

    expect(rings).toBeTruthy();
    expect(rings!.querySelectorAll('[stroke-dasharray]').length).toBe(0);
  });

  it('blurs every orbit stroke through a filter from the defs', () => {
    const { container } = render(<SocialOrbit />);
    const rings = container.querySelector('.social-orbit-container > svg');

    expect(rings!.querySelectorAll('filter[id^="orbit-blur-"]').length).toBe(3);
    expect(rings!.querySelector('path[filter="url(#orbit-blur-wave)"]')).toBeTruthy();
    expect(rings!.querySelector('ellipse[filter="url(#orbit-blur-ring)"]')).toBeTruthy();
    expect(rings!.querySelector('ellipse[filter="url(#orbit-blur-soft)"]')).toBeTruthy();
  });
});
