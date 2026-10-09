import type { ChallengeCategory } from '../types';

/**
 * The onboarding interest chips, each bound to the `ChallengeCategory` it selects.
 *
 * The binding is explicit because the label alone is not one. The ranking engine
 * looks an interest up by its lowercased category name
 * (`preferenceProfileService.initializeProfile`, which builds a
 * `Record<ChallengeCategory, number>` of affinities and quietly skips any key not
 * already in it). Against those nine categories, the labels gave:
 *
 *   Funny -> "funny"          ✗   Friends -> "friends"     ✓
 *   Social Media -> "social media" ✗   Creative -> "creative"   ✓
 *   Challenges -> "challenges" ✗   Random -> "random"       ✓
 *   Photography -> "photography" ✗   Video -> "video"        ✓
 *   Music -> "music"          ✗
 *
 * Five of the nine did nothing, including two of the three defaults, so a new
 * user's "curated" feed was ranked on two interests rather than three — and the
 * dropped ones covered `fun` and `photo`, among the most-used categories.
 *
 * `category` is typed as `ChallengeCategory` precisely so this cannot drift again:
 * widening the union is a compile error here rather than a silently inert chip.
 *
 * It lives in `utils/` rather than beside the view because it is data, not UI — the
 * view renders it and the ranking test asserts against it.
 */
export interface InterestChip {
  /** Display text. Not a category, and never passed to the ranking engine. */
  label: string;
  category: ChallengeCategory;
  emoji: string;
  sample: string;
}

export const INTEREST_CHIPS: InterestChip[] = [
  { label: 'Funny', category: 'fun', emoji: '😂', sample: 'Send an absurd out-of-context meme to a group chat and screenshot reaction' },
  { label: 'Friends', category: 'friends', emoji: '👫', sample: 'Challenge a friend to a 30-second thumb war or compliment challenge' },
  { label: 'Creative', category: 'creative', emoji: '🎨', sample: 'Draw a 15-second doodle of your current mood using whatever pen is near' },
  { label: 'Social Media', category: 'social', emoji: '📱', sample: 'Post a 1-sentence hot take on Threads/X and watch the replies' },
  { label: 'Random', category: 'random', emoji: '🎲', sample: 'Walk backwards for 10 paces outside while keeping a straight face' },
  { label: 'Challenges', category: 'trending', emoji: '🏆', sample: 'Hold a 60-second plank while listing 5 things you are grateful for' },
  { label: 'Photography', category: 'photo', emoji: '📸', sample: 'Find and capture an aesthetic reflection in water, glass, or sunglasses' },
  { label: 'Video', category: 'video', emoji: '🎬', sample: 'Record a 5-second transition clip switching outfits to a trending beat' },
  { label: 'Music', category: 'conversation', emoji: '🎵', sample: 'Hum a mystery song on your IG story and have followers guess the track' }
];

/** The display label for a stored interest category, for the preview card. */
export const interestLabel = (category: string): string =>
  INTEREST_CHIPS.find(c => c.category === category)?.label ?? category;
