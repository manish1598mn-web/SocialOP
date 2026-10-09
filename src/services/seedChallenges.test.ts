import { describe, it, expect } from 'vitest';
import { generateSeedChallenges, SOCIALOP_CREATOR_ID } from './seedChallenges';

/**
 * The regression guard for §4's seed-data edits.
 *
 * Each assertion below pins a claim the UI now makes on the strength of the seed
 * data. They live here, at the service layer, rather than as component tests
 * because §22 records that this repo has no component tests at all — and because
 * every one of these is a property of the generated array, not of a render.
 */

const seeds = generateSeedChallenges();
const official = seeds.filter(c => c.id.startsWith('ch_official_'));
const catalog = seeds.filter(c => c.id.startsWith('ch_seed_'));

describe('seed challenge copy', () => {
  it('never claims a timing check, because none exists', () => {
    // The official path's instruction list used to read "SocialOP verifies URL,
    // platform format, and completion timing relative to acceptance." Nothing
    // verifies timing: `analyzeSocialUrl` matches the host against the platform
    // rules and the verify-proof Edge Function does the same, and neither has a
    // clock to compare against `acceptedAt`. §20.3 confirmed that scope.
    //
    // This is a narrow check on the word itself, not on durations — plenty of
    // constraints legitimately say "exactly 60 seconds", and those are
    // instructions to the user, not verification claims.
    seeds.forEach(c => {
      c.instructions?.forEach(line => {
        expect(line).not.toMatch(/\btiming\b/i);
        expect(line).not.toMatch(/relative to acceptance/i);
      });
    });
  });

  it('gives every challenge at least one instruction line', () => {
    // The evidence heading counts submissions, but the instructions block is
    // what the user acts on; an empty list would render an empty section.
    seeds.forEach(c => {
      expect(c.instructions?.length ?? 0).toBeGreaterThan(0);
    });
  });
});

describe('seed challenge metadata', () => {
  it('carries no `featured` field on any path', () => {
    // `featured` was set by both generators and read by nothing — no component,
    // no service, no ranking input. §4 deleted it from the type and both paths,
    // and this is what makes the deletion stick: re-adding the field to either
    // generator fails here rather than silently reintroducing a dead flag.
    seeds.forEach(c => {
      expect('featured' in c).toBe(false);
    });
  });

  it('marks exactly the first 18 official challenges as trending', () => {
    // `isTrending` is index-derived curation (`num <= 18`), not a measurement.
    // It is deliberately left at these values because the ranking engine reads
    // it (qualityScoreService boosts growthVelocity to 0.92 for a trending
    // challenge), so changing the rule moves For You ordering. Pinning the count
    // and the split means a future change to it is a deliberate edit with a
    // failing test, rather than a silent reorder.
    const trending = seeds.filter(c => c.isTrending);

    expect(trending).toHaveLength(18);
    expect(trending.every(c => c.id.startsWith('ch_official_'))).toBe(true);
    expect(catalog.some(c => c.isTrending)).toBe(false);

    // The specific rule, not just the count: nums 001-018 and nothing else.
    const trendingNums = trending
      .map(c => Number(c.id.replace('ch_official_', '')))
      .sort((a, b) => a - b);
    expect(trendingNums).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
  });

  it('credits every challenge to the official creator account', () => {
    // This is what makes ChallengeDetailView's "Official SocialOP" badge true.
    // The badge renders only when `creatorId === SOCIALOP_CREATOR_ID`, so a seed
    // that drifted to another id would lose its badge rather than gain a false
    // one — but the badge would also disappear from a screen where it belongs,
    // and the share card's creator line would name a creator that is not this
    // one. Pinning the id keeps both honest.
    seeds.forEach(c => {
      expect(c.creatorId).toBe(SOCIALOP_CREATOR_ID);
      expect(c.creatorName).toBe('SocialOP');
    });
  });

  it('keeps creatorAvatar non-URL, which the share card branches on', () => {
    // `creatorAvatar` is overloaded: an emoji for the seed creator, a persona
    // SVG URL for a real account. SharePreviewCard picks its <img> branch with
    // an isImageUrl test, and §4's finding E was that the emoji was being fed
    // to <img src> and rendering broken on every seed share card. If a seed ever
    // starts carrying a URL this test fails, which is the right moment to check
    // the card still renders it.
    seeds.forEach(c => {
      expect(c.creatorAvatar).toBeTruthy();
      expect(c.creatorAvatar).not.toMatch(/^https?:\/\//);
      expect(c.creatorAvatar).not.toMatch(/^\//);
    });
  });

  it('ships every challenge with zeroed engagement counters', () => {
    // Not decoration: HomeView's trending heading only says "Trending Now" when
    // something in the row has a non-zero count, and SharePreviewCard hides its
    // Orbiter pill at zero. Both are correct at any value — this pins the
    // fresh-install state those two branches were written for, so a seed that
    // invents engagement is a deliberate edit someone has to make.
    seeds.forEach(c => {
      expect(c.acceptedCount).toBe(0);
      expect(c.activeCount).toBe(0);
      expect(c.completedCount).toBe(0);
      expect(c.dumpedCount).toBe(0);
    });
  });
});

describe('seed challenge identity', () => {
  it('generates unique ids and keeps the catalog clear of official titles', () => {
    const ids = seeds.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);

    // The catalog path filters SEED_CHALLENGES against the official titles using
    // this same normalization. Nothing else enforces it — the ids are distinct
    // by prefix and number regardless — so without the filter the same challenge
    // would ship twice under two ids, once from each path.
    const normalize = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
    const officialTitles = new Set(official.map(c => normalize(c.title)));

    catalog.forEach(c => {
      expect(officialTitles.has(normalize(c.title))).toBe(false);
    });
  });

  it('numbers the catalog path from 101, continuing the official run', () => {
    // The catalog ids are index-derived from 101 so the two paths cannot
    // collide by construction; the dedupe filter is against official titles,
    // not ids, so nothing else guards this.
    catalog.forEach(c => {
      const num = Number(c.id.replace('ch_seed_', ''));
      expect(num).toBeGreaterThanOrEqual(101);
    });
  });
});
