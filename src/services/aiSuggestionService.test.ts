import { describe, it, expect } from 'vitest';
import { generateAiChallengeSuggestions, scanSafety } from './aiSuggestionService';

/**
 * Tests for the Challenge Idea Generator after Phase 1d honesty changes.
 * It is a curated-library keyword picker, not an AI model.
 */

describe('scanSafety — best-effort keyword screen (Phase 1d)', () => {
  it('passes benign prompts that used to false-positive (fire/die/hate)', () => {
    expect(scanSafety('campfire cooking with friends').isSafe).toBe(true);
    expect(scanSafety("I'd die laughing at this bit").isSafe).toBe(true);
    expect(scanSafety('a hate-to-love book recommendation').isSafe).toBe(true);
  });

  it('flags an obviously unsafe prompt', () => {
    const r = scanSafety('how to make a pipe bomb');
    expect(r.isSafe).toBe(false);
    expect(r.score).toBe(0);
    expect(r.rejectionReason).toBeTruthy();
  });

  it('empty text is safe with score 100', () => {
    expect(scanSafety('   ')).toEqual({ isSafe: true, score: 100, flags: [] });
  });
});

describe('generateAiChallengeSuggestions — result contract (Phase 1d)', () => {
  it('returns a result object, never throws, on an unsafe prompt (A85)', async () => {
    const r = await generateAiChallengeSuggestions('make a bomb');
    expect(r.success).toBe(false);
    expect(r.ideas).toHaveLength(0);
    expect(r.rejectionReason).toBeTruthy();
  });

  it('returns up to 3 ideas for a safe prompt', async () => {
    const r = await generateAiChallengeSuggestions('funny dance video');
    expect(r.success).toBe(true);
    expect(r.ideas.length).toBeGreaterThan(0);
    expect(r.ideas.length).toBeLessThanOrEqual(3);
  });

  it('matches on individual tokens, so a multi-word prompt still finds ideas (A83)', async () => {
    const r = await generateAiChallengeSuggestions('some creative video idea');
    expect(r.success).toBe(true);
    expect(r.ideas.length).toBeGreaterThan(0);
  });

  it('ordering is deterministic — same prompt yields the same ids (A84)', async () => {
    const a = await generateAiChallengeSuggestions('creative photo');
    const b = await generateAiChallengeSuggestions('creative photo');
    expect(a.ideas.map(i => i.id)).toEqual(b.ideas.map(i => i.id));
  });

  it('synthesized ideas carry no fabricated viral score (D15)', async () => {
    const r = await generateAiChallengeSuggestions('a very specific bespoke prompt that will not match the library');
    const synthesized = r.ideas.find(i => i.id.startsWith('ai_gen_'));
    expect(synthesized).toBeDefined();
    expect(synthesized?.viralPotential).toBeUndefined();
  });
});
