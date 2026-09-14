import type { ChallengeCategory, SocialPlatform, ChallengeDifficulty } from '../types';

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
  public saveDraft(draft: Partial<ChallengeDraft>): void {
    try {
      const existing = this.loadDraft() || {
        title: '',
        description: '',
        category: 'creative' as ChallengeCategory,
        platform: 'universal' as SocialPlatform,
        difficulty: 'medium' as ChallengeDifficulty,
        estimatedTime: '15-30 min',
        instructions: [''],
        updatedAt: Date.now()
      };

      const merged: ChallengeDraft = {
        ...existing,
        ...draft,
        updatedAt: Date.now()
      };

      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(merged));
    } catch (e) {
      console.warn('Failed to save challenge draft:', e);
    }
  }

  public loadDraft(): ChallengeDraft | null {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as ChallengeDraft;
      if (parsed && (parsed.title || parsed.description)) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  public deleteDraft(): void {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (e) {
      console.warn('Failed to delete challenge draft:', e);
    }
  }

  public hasDraft(): boolean {
    const d = this.loadDraft();
    return !!(d && (d.title.trim() || d.description.trim()));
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
