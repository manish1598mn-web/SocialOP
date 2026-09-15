import type { ChallengeCategory, SocialPlatform, ChallengeDifficulty } from '../types';
import { readJson, writeJson, removeKey, isObject } from './storage';

export interface ChallengeDraft {
  title: string;
  description: string;
  category: ChallengeCategory;
  platform: SocialPlatform;
  difficulty: ChallengeDifficulty;
  estimatedTime: string;
  instructions?: string[];
  updatedAt: number;
}

const DRAFT_STORAGE_KEY = 'socialop_challenge_draft_v1';

class DraftService {
  private defaultDraft(): ChallengeDraft {
    return {
      title: '',
      description: '',
      category: 'creative' as ChallengeCategory,
      platform: 'universal' as SocialPlatform,
      difficulty: 'medium' as ChallengeDifficulty,
      estimatedTime: '15-30 min',
      instructions: [''],
      updatedAt: Date.now()
    };
  }

  public saveDraft(draft: Partial<ChallengeDraft>): void {
    const merged: ChallengeDraft = {
      ...(this.loadDraft() ?? this.defaultDraft()),
      ...draft,
      updatedAt: Date.now()
    };
    writeJson(DRAFT_STORAGE_KEY, merged);
  }

  /**
   * Returns the stored draft whenever a validly-shaped object exists — NOT gated
   * on title/description (A81), so a draft that only set e.g. a category is still
   * readable and won't be silently reset to defaults on the next save.
   */
  public loadDraft(): ChallengeDraft | null {
    const parsed = readJson<Partial<ChallengeDraft> | null>(DRAFT_STORAGE_KEY, isObject<Partial<ChallengeDraft>>(), null);
    if (!parsed) return null;
    // Coerce to a complete draft with defaults for any missing fields.
    return { ...this.defaultDraft(), ...parsed };
  }

  public deleteDraft(): void {
    removeKey(DRAFT_STORAGE_KEY);
  }

  public hasDraft(): boolean {
    const d = this.loadDraft();
    if (!d) return false;
    // Null-safe against corrupt/non-string fields (A82).
    const title = typeof d.title === 'string' ? d.title.trim() : '';
    const description = typeof d.description === 'string' ? d.description.trim() : '';
    return !!(title || description);
  }

  public getDraftAge(): string {
    const draft = this.loadDraft();
    if (!draft || !draft.updatedAt) return '';
    const diffSec = Math.floor((Date.now() - draft.updatedAt) / 1000);

    if (diffSec < 45) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return `${Math.floor(diffSec / 86400)}d ago`;
  }
}

export const draftService = new DraftService();
