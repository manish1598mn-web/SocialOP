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

describe('calculateMultiFactorConfidence — KNOWN BUG (register A5): constant score', () => {
  it('total is 95 with no connected account and matching keywords', () => {
    const b = calculateMultiFactorConfidence('url', 'universal', false, true);
    expect(b.totalScore).toBe(95); // 29 + 24 + 24 + 18
    expect(b.ratingTier).toBe('Exceptional');
  });

  it('total is 97 with a connected account', () => {
    const b = calculateMultiFactorConfidence('url', 'instagram', true, true);
    expect(b.totalScore).toBe(97); // 29 + 24 + 24 + 20
    expect(b.ratingTier).toBe('Exceptional');
  });

  it('minimum possible total is 93 -> "High"; "Low"/"Moderate" tiers are unreachable', () => {
    // Refines register A5: the score floor is 93 (no keywords, no account),
    // which lands in the "High" band (<95). Only Low (<70) and Moderate (<85)
    // are truly unreachable. Both live call sites pass hasMatchingKeywords=true,
    // so in practice the score is always 95 or 97 ("Exceptional").
    const worst = calculateMultiFactorConfidence('url', 'other', false, false);
    expect(worst.totalScore).toBe(93); // 29 + 24 + 22 + 18
    expect(worst.ratingTier).toBe('High');
  });

  it('the hardcoded detectedHashtags are present regardless of input (register D1)', () => {
    const b = calculateMultiFactorConfidence('media', 'universal', false, true);
    expect(b.detectedHashtags).toEqual(['#SocialOP', '#SocialOPChallenge', '#VerifiedOrbiter']);
  });
});
