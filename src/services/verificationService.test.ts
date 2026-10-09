import { describe, it, expect } from 'vitest';
import { analyzeSocialUrl, calculateMultiFactorConfidence } from './verificationService';

/**
 * CHARACTERISATION TESTS — Phase 0.
 *
 * Locks in the CURRENT behaviour of analyzeSocialUrl and calculateMultiFactorConfidence.
 * Several assertions capture defects tracked in the register (A1, A2, A5, A6) so that
 * Phase 1 fixes surface as deliberate test failures rather than silent behaviour changes.
 */

describe('analyzeSocialUrl — empty and malformed input', () => {
  it('empty string is invalid with EMPTY_URL', () => {
    const r = analyzeSocialUrl('');
    expect(r.isValid).toBe(false);
    expect(r.isSupported).toBe(false);
    expect(r.code).toBe('EMPTY_URL');
  });

  it('whitespace-only string is treated as empty', () => {
    expect(analyzeSocialUrl('   ').code).toBe('EMPTY_URL');
  });
});

describe('analyzeSocialUrl — platform detection (Phase 1a fixed A1/A2/H3)', () => {
  it('an Instagram URL with a scheme resolves to "instagram"', () => {
    const r = analyzeSocialUrl('https://instagram.com/p/abc123');
    expect(r.platform).toBe('instagram');
    expect(r.platformName).toBe('Instagram');
    expect(r.isSupported).toBe(true);
  });

  it('a TikTok URL with a scheme resolves to "tiktok"', () => {
    expect(analyzeSocialUrl('https://tiktok.com/@user/video/123').platform).toBe('tiktok');
  });

  it('scheme-less input also reaches real platform detection', () => {
    expect(analyzeSocialUrl('instagram.com/p/abc123').platform).toBe('instagram');
  });

  it('an arbitrary non-social URL is now rejected as unsupported (A2 fixed)', () => {
    const r = analyzeSocialUrl('https://example.com/anything');
    expect(r.isSupported).toBe(false);
    expect(r.code).toBe('UNSUPPORTED_PLATFORM');
  });

  it('a lookalike hostname with the platform in the path is rejected (H3 fixed)', () => {
    expect(analyzeSocialUrl('https://evil.tld/?ref=instagram.com').isSupported).toBe(false);
  });

  it('a subdomain attack host is not treated as the platform (H3 fixed)', () => {
    // instagram.com.attacker.tld must NOT match instagram.
    const r = analyzeSocialUrl('https://instagram.com.attacker.tld/p/1');
    expect(r.platform).not.toBe('instagram');
    expect(r.isSupported).toBe(false);
  });

  it('a genuine subdomain of a platform still matches', () => {
    expect(analyzeSocialUrl('https://m.facebook.com/story.php?id=1').platform).toBe('facebook');
  });
});

describe('analyzeSocialUrl — URL validation (Phase 1a fixed A6)', () => {
  it('the bare string "http://" is now rejected as invalid', () => {
    const r = analyzeSocialUrl('http://');
    expect(r.isValid).toBe(false);
    expect(r.code).toBe('INVALID_URL');
  });

  it('a scheme with a host but no dot is rejected', () => {
    expect(analyzeSocialUrl('https://localhost').isValid).toBe(false);
  });
});

describe('analyzeSocialUrl — duplicate detection (Phase 1a fixed A90)', () => {
  it('flags an already-submitted link (case/trailing-slash insensitive)', () => {
    const r = analyzeSocialUrl('https://instagram.com/p/1/', {
      existingSubmissions: ['https://INSTAGRAM.com/p/1'],
    });
    expect(r.isDuplicate).toBe(true);
    expect(r.code).toBe('DUPLICATE_SUBMISSION');
  });

  it('a query string no longer bypasses duplicate detection', () => {
    const r = analyzeSocialUrl('https://instagram.com/p/1?utm_source=x', {
      existingSubmissions: ['https://instagram.com/p/1'],
    });
    expect(r.isDuplicate).toBe(true);
  });

  it('a www. prefix no longer bypasses duplicate detection', () => {
    const r = analyzeSocialUrl('https://www.instagram.com/p/1', {
      existingSubmissions: ['https://instagram.com/p/1'],
    });
    expect(r.isDuplicate).toBe(true);
  });
});

describe('calculateMultiFactorConfidence — honest scoring (Phase 1b fixed A5/D1/D5)', () => {
  it('4th arg now means hasExtractedHandle, not hasMatchingKeywords', () => {
    const withHandle = calculateMultiFactorConfidence('url', 'instagram', false, true);
    const withoutHandle = calculateMultiFactorConfidence('url', 'instagram', false, false);
    // A handle in the link path is a weak positive signal for content match.
    expect(withHandle.factors.contentMatching.score).toBeGreaterThan(
      withoutHandle.factors.contentMatching.score,
    );
  });

  it('score varies with the real signals rather than being a constant', () => {
    const linkedWithHandle = calculateMultiFactorConfidence('url', 'instagram', true, true);
    const barebones = calculateMultiFactorConfidence('url', 'other', false, false);
    // 28 + 10 + 12 + 18 = 68  vs  28 + 10 + 8 + 8 = 54
    expect(linkedWithHandle.totalScore).toBe(68);
    expect(barebones.totalScore).toBe(54);
    expect(linkedWithHandle.totalScore).not.toBe(barebones.totalScore);
  });

  it('only Low and Moderate are reachable on self-attested signals', () => {
    // The title used to claim the tiers were "now reachable across the range". They
    // are not, and cannot be: the maximum of the four factors is 28/30 + 10/25 +
    // 12/25 + 18/20 = 68, so `High` (>=70) and `Exceptional` (>=85) need signals
    // this path does not have — it never fetches the post. `Moderate` is the correct
    // ceiling, and the test now says so rather than implying coverage.
    expect(calculateMultiFactorConfidence('url', 'instagram', true, true).ratingTier).toBe('Moderate'); // 68
    expect(calculateMultiFactorConfidence('url', 'other', false, false).ratingTier).toBe('Moderate'); // 54

    // The best and worst inputs available here, to pin the bound the comment asserts.
    const max = calculateMultiFactorConfidence('url', 'instagram', true, true).totalScore;
    const min = calculateMultiFactorConfidence('url', 'other', false, false).totalScore;
    for (const total of [min, max]) {
      expect(total).toBeLessThan(70);
      expect(total).toBeGreaterThanOrEqual(50);
    }
  });

  it('the not-checked factors are labelled honestly as demo-mode', () => {
    const b = calculateMultiFactorConfidence('url', 'instagram', false, false);
    expect(b.factors.timestampFreshness.details).toMatch(/not checked|demo/i);
    expect(b.factors.contentMatching.details).toMatch(/not checked|not inspected/i);
  });

  it('no fabricated hashtags or media attributes are claimed (D1 fixed)', () => {
    const b = calculateMultiFactorConfidence('media', 'universal', false, true);
    expect(b.detectedHashtags).toBeUndefined();
    expect(b.verifiedAttributes).toBeUndefined();
  });
});
