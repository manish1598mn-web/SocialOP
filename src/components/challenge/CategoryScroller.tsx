import React, { useMemo } from 'react';
import type { ChallengeCategory } from '../../types';
import { CATEGORY_FILTERS } from '../../utils/challengeCategories';
import { getCategoryColor } from '../../utils/colors';
import { challengeService } from '../../services/challengeService';

interface CategoryScrollerProps {
  selectedCategory: ChallengeCategory | 'all';
  onSelectCategory: (category: ChallengeCategory | 'all') => void;
  counts?: Partial<Record<ChallengeCategory | 'all', number>>;
  showCounts?: boolean;
  className?: string;
}

/**
 * CategoryScroller — Horizontal Category Navigation (Phase 16 & 17)
 *
 * Smooth horizontal scroll bar with active glowing orbital pill indicators,
 * live category challenge counts, edge scroll masks, and keyboard navigation.
 */
export const CategoryScroller: React.FC<CategoryScrollerProps> = ({
  selectedCategory,
  onSelectCategory,
  counts,
  showCounts = true,
  className = '',
}) => {
  // Compute default live counts if not explicitly supplied
  const categoryCounts = useMemo(() => {
    if (counts) return counts;
    try {
      const all = challengeService.getAllChallenges();
      const map: Partial<Record<ChallengeCategory | 'all', number>> = {
        all: all.length,
      };
      all.forEach((c) => {
        map[c.category] = (map[c.category] || 0) + 1;
      });
      return map;
    } catch {
      return {};
    }
  }, [counts]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIdx = (index + 1) % CATEGORY_FILTERS.length;
      onSelectCategory(CATEGORY_FILTERS[nextIdx].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIdx = (index - 1 + CATEGORY_FILTERS.length) % CATEGORY_FILTERS.length;
      onSelectCategory(CATEGORY_FILTERS[prevIdx].id);
    }
  };

  return (
    <div
      className={`category-scroller-wrap ${className}`}
      style={{
        position: 'relative',
        width: '100%',
      }}
    >
      <div
        className="category-scroller-track"
        style={{
          width: '100%',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
          padding: '6px 8px 10px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          maskImage: 'linear-gradient(to right, transparent 0%, black 12px, black calc(100% - 12px), transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12px, black calc(100% - 12px), transparent 100%)',
        }}
        role="tablist"
        aria-label="Filter challenges by category"
      >
        {CATEGORY_FILTERS.map((cat, idx) => {
          const isSelected = selectedCategory === cat.id;
          const colorDef = cat.id === 'all'
            ? { color: 'var(--accent-purple)', glow: 'var(--accent-purple-glow)' }
            : getCategoryColor(cat.id);
          const count = categoryCounts[cat.id];

          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectCategory(cat.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: 'var(--radius-full)',
                background: isSelected ? colorDef.color : 'var(--bg-surface-glass)',
                color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                border: `1.5px solid ${isSelected ? colorDef.color : 'var(--border-subtle)'}`,
                boxShadow: isSelected ? `0 0 16px ${colorDef.glow}` : 'var(--shadow-sm)',
                fontSize: '13px',
                fontWeight: isSelected ? 700 : 500,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'var(--transition-fast)',
                userSelect: 'none',
              }}
            >
              <span style={{ fontSize: '14px' }}>{cat.emoji}</span>
              <span>{cat.label}</span>
              {showCounts && count !== undefined && (
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: 'var(--radius-full)',
                    background: isSelected ? 'rgba(255, 255, 255, 0.22)' : 'var(--bg-surface-elevated)',
                    color: isSelected ? '#ffffff' : 'var(--text-muted)',
                    marginLeft: '2px',
                    lineHeight: '1.2',
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
