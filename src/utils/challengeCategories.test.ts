import { describe, it, expect } from 'vitest';
import { CHALLENGE_CATEGORIES, CATEGORY_FILTERS } from './challengeCategories';
import { ALL_CATEGORIES } from '../services/rankingEngine/preferenceProfileService';

/**
 * The regression guard for §3 row 7.
 *
 * The category picker was defined in four separate places — the sidebar, the mobile
 * drawer, Discovery's filter row, and the create form — and they had drifted. The
 * concrete defect was not the drift itself but what it hid: `trending` is a real
 * `ChallengeCategory`, and it was in *none* of the four lists, so no screen in the
 * app could filter to it. It was also absent from no list by accident of ordering —
 * each list was written by hand from a different subset.
 *
 * So the assertion is equality against the union's own enumeration, in both
 * directions: a category added to `ChallengeCategory` without being added here is a
 * chip nobody can reach, and a chip here for a category that is not in the union is
 * a filter that can never match a challenge. The second is the louder failure and
 * the first is the one that actually shipped.
 *
 * `ALL_CATEGORIES` is imported rather than derived from the type because a type has
 * no runtime value; it is the ranking engine's own enumeration and is what
 * `initializeProfile` builds its affinity record from, so the two lists agreeing is
 * also what keeps an interest chip from being silently inert.
 */

describe('CHALLENGE_CATEGORIES', () => {
  it('covers every category in the union, and nothing else', () => {
    const listed = CHALLENGE_CATEGORIES.map(c => c.id).sort();
    const declared = [...ALL_CATEGORIES].sort();

    // Set equality, asserted as sorted arrays so a failure names the difference.
    expect(listed).toEqual(declared);
  });

  it('includes trending, which no previous list did', () => {
    // The specific shipped defect. Without this, `trending` is filterable from
    // nothing, even though the engine scores it like any other category.
    expect(CHALLENGE_CATEGORIES.map(c => c.id)).toContain('trending');
  });

  it('has no duplicate ids', () => {
    const ids = CHALLENGE_CATEGORIES.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every entry a label and an emoji', () => {
    CHALLENGE_CATEGORIES.forEach(c => {
      expect(c.label.trim()).not.toBe('');
      expect(c.emoji.trim()).not.toBe('');
    });
  });
});

describe('CATEGORY_FILTERS', () => {
  it('is CHALLENGE_CATEGORIES plus exactly one "all" entry', () => {
    const extras = CATEGORY_FILTERS.filter(c => c.id === 'all');
    const real = CATEGORY_FILTERS.filter(c => c.id !== 'all');

    expect(extras).toHaveLength(1);
    expect(real).toEqual(CHALLENGE_CATEGORIES);
  });

  it('keeps "all" first, so the default filter is the leftmost chip', () => {
    expect(CATEGORY_FILTERS[0].id).toBe('all');
  });
});
