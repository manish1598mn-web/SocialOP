import { describe, it, expect } from 'vitest';
import { buildPath, parseLocation } from './router';

describe('buildPath', () => {
  it('maps home to /', () => {
    expect(buildPath('home')).toBe('/');
  });

  it('maps browse views to their path', () => {
    expect(buildPath('discovery')).toBe('/discover');
    expect(buildPath('leaderboard')).toBe('/leaderboard');
    expect(buildPath('settings')).toBe('/settings');
  });

  it('builds an encoded challenge path', () => {
    expect(buildPath('challenge-detail', 'ch_abc 1')).toBe('/challenge/ch_abc%201');
  });

  it('challenge-detail without an id falls back to its base path', () => {
    expect(buildPath('challenge-detail')).toBe('/challenge');
  });
});

describe('parseLocation', () => {
  it('root -> home', () => {
    expect(parseLocation('/', '', '')).toEqual({ view: 'home' });
  });

  it('path segment -> view', () => {
    expect(parseLocation('/discover', '', '')).toEqual({ view: 'discovery' });
    expect(parseLocation('/profile', '', '')).toEqual({ view: 'profile' });
  });

  it('/challenge/<id> -> challenge-detail with decoded id', () => {
    expect(parseLocation('/challenge/ch_abc%201', '', '')).toEqual({
      view: 'challenge-detail',
      challengeId: 'ch_abc 1',
    });
  });

  it('legacy ?challenge= and #challenge= still resolve', () => {
    expect(parseLocation('/', '?challenge=ch_9', '')).toEqual({ view: 'challenge-detail', challengeId: 'ch_9' });
    expect(parseLocation('/', '', '#challenge=ch_9')).toEqual({ view: 'challenge-detail', challengeId: 'ch_9' });
  });

  it('transient views resolve to home when hit cold (no session state)', () => {
    expect(parseLocation('/verify', '', '')).toEqual({ view: 'home' });
    expect(parseLocation('/complete', '', '')).toEqual({ view: 'home' });
    expect(parseLocation('/welcome', '', '')).toEqual({ view: 'home' });
    expect(parseLocation('/active', '', '')).toEqual({ view: 'home' });
  });

  it('unknown path -> home', () => {
    expect(parseLocation('/nope', '', '')).toEqual({ view: 'home' });
  });
});
