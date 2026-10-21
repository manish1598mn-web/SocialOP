import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * Covers the numbers the Home screen now prints directly instead of hardcoding.
 *
 * §3 replaced "Browse 150+ challenges across Video, Fitness, IRL, Meme, and Creator
 * vibes" with a live count, and the OrbitPulseTicker with the same. Both read from
 * here, so what this file pins is that the source of those numbers is the real data
 * and that it moves when the data moves — the property the ticker previously lacked,
 * having captured its snapshot once at mount inside a `useMemo(..., [])`.
 */

async function freshServices() {
  // Both modules are reset together so the pair shares one fresh challengeService:
  // platformStatsService imports it, and a stats service pointed at a different
  // instance would report on challenges these tests never touched.
  vi.resetModules();
  const challenges = await import('./challengeService');
  const stats = await import('./platformStatsService');
  return { challenges: challenges.challengeService, stats: stats.platformStatsService };
}

// `acceptChallenge` builds ids with `crypto.randomUUID()`. jsdom's crypto surface
// varies by version, so it is stubbed only when absent.
let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

describe('platformStatsService', () => {
  it('counts the challenges that actually exist', async () => {
    const { challenges, stats } = await freshServices();

    expect(stats.getTotalChallenges()).toBe(challenges.getAllChallenges().length);
    expect(stats.getTotalChallenges()).toBeGreaterThan(0);
  });

  it('never reports a NaN completion rate', async () => {
    const { stats } = await freshServices();

    // 0/0 is the fresh-install case, and the guard against it is what keeps a
    // "NaN%" out of the UI. Asserted as a shape plus the exact zero case, so the
    // test does not silently depend on the seeds shipping empty counters.
    const rate = stats.getCompletionRate();
    expect(Number.isNaN(rate)).toBe(false);
    expect(Number.isInteger(rate)).toBe(true);
    expect(rate).toBeGreaterThanOrEqual(0);
    expect(rate).toBeLessThanOrEqual(100);

    if (stats.getTotalCompletions() + stats.getTotalDumped() === 0) {
      expect(rate).toBe(0);
    }
  });

  it('reflects a mutation instead of returning a mount-time snapshot', async () => {
    const { challenges, stats } = await freshServices();

    // Delta rather than absolute: what matters is that a re-read sees the change,
    // which is exactly what the ticker now does instead of freezing its first
    // snapshot for the life of the component.
    const before = stats.getSnapshot();

    challenges.acceptChallenge(challenges.getAllChallenges()[0].id);

    const after = stats.getSnapshot();
    expect(after.totalAccepted).toBe(before.totalAccepted + 1);
    expect(after.totalActiveParticipants).toBe(before.totalActiveParticipants + 1);
  });

  it('formats stats without inventing precision', async () => {
    const { stats } = await freshServices();

    expect(stats.formatStat(0)).toBe('0');
    expect(stats.formatStat(999)).toBe('999');
    expect(stats.formatStat(1000)).toBe('1K');
    expect(stats.formatStat(1234)).toBe('1.2K');
    // At or above 10K it switches to whole thousands, so this is "12K", not "12.3K".
    expect(stats.formatStat(12_345)).toBe('12K');
  });

  it('hides public platform stats until reaching 1000 users', async () => {
    const { stats } = await freshServices();

    // In initial/fresh seed state, user count is well below 1,000
    expect(stats.getTotalUsers()).toBeLessThan(1000);
    expect(stats.hasSufficientUsersForStats()).toBe(false);
  });
});
