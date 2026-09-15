import { shareService } from './shareService';
import { leaderboardService } from './leaderboardService';

beforeEach(() => {
  localStorage.clear();
});

describe('shareService.getCanonicalUrl', () => {
  it('builds a hash-based challenge deep link on the current origin', () => {
    const url = shareService.getCanonicalUrl('abc123');
    // jsdom origin is http://localhost:3000 by default in this config.
    expect(url).toContain('#challenge=abc123');
  });

  it('encodes ids so special characters cannot break the fragment (A77)', () => {
    const url = shareService.getCanonicalUrl('a b/c&d');
    expect(url).toContain('#challenge=a%20b%2Fc%26d');
    expect(url).not.toContain('a b/c&d');
  });
});

describe('shareService.trackShare / getShareCount', () => {
  it('starts at zero and increments only on real shares (no fake baseline)', () => {
    expect(shareService.getShareCount('ch_new')).toBe(0);
    shareService.trackShare('ch_new', 'x');
    shareService.trackShare('ch_new', 'whatsapp');
    expect(shareService.getShareCount('ch_new')).toBe(2);
  });

  it('tracks share counts independently per challenge', () => {
    shareService.trackShare('ch_a', 'copy_link');
    expect(shareService.getShareCount('ch_a')).toBe(1);
    expect(shareService.getShareCount('ch_b')).toBe(0);
  });

  it('records a quest_02 signal on each share (Phase 9 wiring)', () => {
    const spy = vi.spyOn(leaderboardService, 'recordQuestSignal');
    shareService.trackShare('ch_quest', 'facebook');
    expect(spy).toHaveBeenCalledWith('quest_02');
    spy.mockRestore();
  });
});
