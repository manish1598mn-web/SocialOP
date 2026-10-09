import type { ChallengeCategory, SocialPlatform } from '../types';

export interface ColorDefinition {
  color: string;
  bg: string;
  glow: string;
  border: string;
}

/**
 * Challenge Category Color Palette (Phase 3)
 * Maps each category to a strategic accent color.
 */
export const CATEGORY_COLORS: Record<string, ColorDefinition> = {
  fun: {
    color: 'var(--accent-orange)',
    bg: 'rgba(255, 122, 0, 0.12)',
    glow: 'var(--accent-orange-glow)',
    border: 'rgba(255, 122, 0, 0.28)',
  },
  social: {
    color: 'var(--accent-blue)',
    bg: 'rgba(41, 121, 255, 0.12)',
    glow: 'var(--accent-blue-glow)',
    border: 'rgba(41, 121, 255, 0.28)',
  },
  friends: {
    color: 'var(--accent-blue)',
    bg: 'rgba(41, 121, 255, 0.12)',
    glow: 'var(--accent-blue-glow)',
    border: 'rgba(41, 121, 255, 0.28)',
  },
  conversation: {
    color: 'var(--accent-cyan)',
    bg: 'rgba(0, 210, 180, 0.12)',
    glow: 'var(--accent-cyan-glow)',
    border: 'rgba(0, 210, 180, 0.28)',
  },
  photo: {
    color: 'var(--accent-magenta)',
    bg: 'rgba(255, 77, 141, 0.12)',
    glow: 'var(--accent-magenta-glow)',
    border: 'rgba(255, 77, 141, 0.28)',
  },
  video: {
    color: 'var(--accent-magenta)',
    bg: 'rgba(255, 77, 141, 0.12)',
    glow: 'var(--accent-magenta-glow)',
    border: 'rgba(255, 77, 141, 0.28)',
  },
  creative: {
    color: 'var(--accent-magenta)',
    bg: 'rgba(255, 77, 141, 0.12)',
    glow: 'var(--accent-magenta-glow)',
    border: 'rgba(255, 77, 141, 0.28)',
  },
  fitness: {
    color: 'var(--accent-cyan)',
    bg: 'rgba(0, 210, 180, 0.12)',
    glow: 'var(--accent-cyan-glow)',
    border: 'rgba(0, 210, 180, 0.28)',
  },
  trending: {
    color: 'var(--accent-gold)',
    bg: 'rgba(255, 184, 0, 0.12)',
    glow: 'var(--accent-gold-glow)',
    border: 'rgba(255, 184, 0, 0.28)',
  },
  random: {
    color: 'var(--accent-purple)',
    bg: 'rgba(109, 61, 245, 0.12)',
    glow: 'var(--accent-purple-glow)',
    border: 'rgba(109, 61, 245, 0.28)',
  },
  wildcard: {
    color: 'var(--accent-purple)',
    bg: 'rgba(109, 61, 245, 0.12)',
    glow: 'var(--accent-purple-glow)',
    border: 'rgba(109, 61, 245, 0.28)',
  },
};

const DEFAULT_CATEGORY_COLOR: ColorDefinition = {
  color: 'var(--accent-purple)',
  bg: 'rgba(109, 61, 245, 0.12)',
  glow: 'var(--accent-purple-glow)',
  border: 'rgba(109, 61, 245, 0.28)',
};

/**
 * Get dynamic color style for a challenge category.
 */
export function getCategoryColor(category: ChallengeCategory | string): ColorDefinition {
  const key = (category || '').toLowerCase();
  return CATEGORY_COLORS[key] || DEFAULT_CATEGORY_COLOR;
}

/**
 * Challenge Status Color Palette (Phase 3)
 */
export const STATUS_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  verified: {
    color: 'var(--accent-green)',
    bg: 'rgba(16, 185, 129, 0.15)',
    border: 'rgba(16, 185, 129, 0.3)',
  },
  completed: {
    color: 'var(--accent-green)',
    bg: 'rgba(16, 185, 129, 0.15)',
    border: 'rgba(16, 185, 129, 0.3)',
  },
  active: {
    color: 'var(--accent-purple)',
    bg: 'rgba(109, 61, 245, 0.15)',
    border: 'rgba(109, 61, 245, 0.3)',
  },
  in_progress: {
    color: 'var(--accent-cyan)',
    bg: 'rgba(0, 210, 180, 0.15)',
    border: 'rgba(0, 210, 180, 0.3)',
  },
  submitted: {
    color: 'var(--accent-blue)',
    bg: 'rgba(41, 121, 255, 0.15)',
    border: 'rgba(41, 121, 255, 0.3)',
  },
  dumped: {
    color: 'var(--accent-red)',
    bg: 'rgba(239, 68, 68, 0.15)',
    border: 'rgba(239, 68, 68, 0.3)',
  },
  paused: {
    color: 'var(--accent-gold)',
    bg: 'rgba(255, 184, 0, 0.15)',
    border: 'rgba(255, 184, 0, 0.3)',
  },
};

/**
 * Get color style for challenge verification / progress status.
 */
export function getStatusColor(status: string): { color: string; bg: string; border: string } {
  return (
    STATUS_COLORS[status.toLowerCase()] || {
      color: 'var(--text-secondary)',
      bg: 'var(--bg-surface-elevated)',
      border: 'var(--border-subtle)',
    }
  );
}

/**
 * Platform Accent Colors (Dark Theme Optimized)
 */
export const PLATFORM_ACCENT_COLORS: Record<string, string> = {
  tiktok: '#00f2fe',
  instagram: '#e1306c',
  youtube: '#ff0000',
  x: '#1da1f2',
  facebook: '#1877f2',
  snapchat: '#fffc00',
  reddit: '#ff4500',
  threads: '#f8fafc',
  universal: 'var(--accent-purple)',
  other: 'var(--accent-blue)',
};

export function getPlatformColor(platform: SocialPlatform | string): string {
  return PLATFORM_ACCENT_COLORS[platform.toLowerCase()] || 'var(--accent-purple)';
}
