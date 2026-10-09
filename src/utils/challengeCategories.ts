import type { ChallengeCategory } from '../types';

/**
 * The one list of challenge categories, for every surface that offers a category
 * picker: the sidebar, the mobile drawer, Discovery's filter row, and the create
 * form.
 *
 * There were four copies. They were not merely redundant — they had drifted, and
 * `trending` was in *none* of them, so that category could not be filtered to from
 * anywhere in the app even though the ranking engine treats it as a first-class
 * member of the union. Creative also disagreed between them (`✨` in the nav, `🎨`
 * in Discovery).
 *
 * `id` is typed as `ChallengeCategory` precisely so this cannot drift again: adding
 * a member to the union is a compile error here rather than a silently unreachable
 * chip, and dropping one is caught by `challengeCategories.test.ts`, which asserts
 * this list and `ALL_CATEGORIES` are the same set.
 *
 * It lives in `utils/` rather than beside a view because it is data, not UI — three
 * different views render it, and the test asserts against it. Emoji are aligned with
 * `interestChips.ts` so the onboarding and browse vocabularies read as one product.
 */
export interface CategoryOption {
  id: ChallengeCategory;
  label: string;
  emoji: string;
}

export const CHALLENGE_CATEGORIES: CategoryOption[] = [
  { id: 'fun', label: 'Fun', emoji: '😂' },
  { id: 'social', label: 'Social', emoji: '🌟' },
  { id: 'friends', label: 'Friends', emoji: '👥' },
  { id: 'conversation', label: 'Banter', emoji: '💬' },
  { id: 'photo', label: 'Photo', emoji: '📸' },
  { id: 'video', label: 'Video', emoji: '🎥' },
  { id: 'creative', label: 'Creative', emoji: '🎨' },
  { id: 'random', label: 'Random', emoji: '🎲' },
  { id: 'trending', label: 'Trending', emoji: '🏆' }
];

/** The same list with the "All" pseudo-entry the filter UIs need. */
export const CATEGORY_FILTERS: { id: ChallengeCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all', label: 'All', emoji: '✦' },
  ...CHALLENGE_CATEGORIES
];
