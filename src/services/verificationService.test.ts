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

describe('analyzeSocialUrl — KNOWN BUG (register A1): universal short-circuit', () => {
  it('an Instagram URL with a scheme resolves to platform "universal", NOT "instagram"', () => {
    const r = analyzeSocialUrl('https://instagram.com/p/abc123');
    // Because PLATFORM_CONFIGS.universal (/https?:\/\//) is iterated first, real
    // platform detection never runs for scheme-bearing URLs.
    expect(r.platform).toBe('universal');
    expect(r.platformName).toBe('Any Platform');
    expect(r.isSupported).toBe(true);
  });

  it('a TikTok URL with a scheme also resolves to "universal"', () => {
    expect(analyzeSocialUrl('https://tiktok.com/@user/video/123').platform).toBe('universal');
  });

  it('KNOWN BUG (register A2): an arbitrary non-social URL still "verifies" as universal', () => {
    const r = analyzeSocialUrl('https://example.com/anything');
    expect(r.isSupported).toBe(true);
    expect(r.platform).toBe('universal');
  });

  it('scheme-less input DOES reach real platform detection', () => {
    // Only without a scheme does the universal pattern miss and instagram match.
    expect(analyzeSocialUrl('instagram.com/p/abc123').platform).toBe('instagram');
  });
});

describe('analyzeSocialUrl — KNOWN BUG (register A6): weak URL validation', () => {
  it('the bare string "http://" passes validation', () => {
    const r = analyzeSocialUrl('http://');
    expect(r.isValid).toBe(true);
  });
});

describe('analyzeSocialUrl — duplicate detection', () => {
  it('flags an already-submitted link (case/trailing-slash insensitive)', () => {
    const r = analyzeSocialUrl('https://example.com/post/1/', {
      existingSubmissions: ['https://EXAMPLE.com/post/1'],
    });
    expect(r.isDuplicate).toBe(true);
    expect(r.code).toBe('DUPLICATE_SUBMISSION');
  });

  it('KNOWN BUG (register A90): a query string bypasses duplicate detection', () => {
    const r = analyzeSocialUrl('https://example.com/post/1?utm_source=x', {
      existingSubmissions: ['https://example.com/post/1'],
    });
    expect(r.isDuplicate).toBeFalsy();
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
