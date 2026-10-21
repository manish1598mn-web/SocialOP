import React, { useMemo } from 'react';
import { challengeService } from '../../services/challengeService';
import { Sparkles, CheckCircle2, AlertTriangle, Plus, ExternalLink } from 'lucide-react';

interface OriginalityAssistantProps {
  title: string;
  description: string;
  constraint?: string;
  onApplyConstraint: (constraint: string) => void;
  onViewSimilar?: (challengeId: string) => void;
  className?: string;
}

const CREATIVE_CONSTRAINTS = [
  'Under 30 seconds',
  'Split screen reaction',
  'Sound effect only',
  'Exactly 3 cuts',
  'No dialogue / silent visual POV',
  'Outdoor natural lighting',
  'Twist in final 5 seconds'
];

/**
 * OriginalityAssistant — Intelligent Creation Assistant (Phase 22 & 23)
 *
 * Compares title & description against existing challenges in the catalog
 * and suggests creative constraints to make similar ideas unique.
 */
export const OriginalityAssistant: React.FC<OriginalityAssistantProps> = ({
  title,
  description,
  constraint,
  onApplyConstraint,
  onViewSimilar,
  className = '',
}) => {
  const analysis = useMemo(() => {
    const cleanTitle = title.trim().toLowerCase();
    if (cleanTitle.length < 4) return null;

    const allChallenges = challengeService.getAllChallenges();
    const queryTokens = new Set(`${cleanTitle} ${description.toLowerCase()}`.split(/\s+/).filter((t) => t.length > 2));

    let maxSimilarity = 0;
    let mostSimilarChallenge = allChallenges[0] || null;

    for (const ch of allChallenges) {
      const chTokens = new Set(ch.title.toLowerCase().split(/\s+/).filter((t) => t.length > 2));
      let intersection = 0;
      queryTokens.forEach((t) => {
        if (chTokens.has(t)) intersection++;
      });

      const union = new Set([...queryTokens, ...chTokens]).size;
      const sim = union > 0 ? Math.round((intersection / union) * 100) : 0;

      if (sim > maxSimilarity) {
        maxSimilarity = sim;
        mostSimilarChallenge = ch;
      }
    }

    // Creative constraint bonus: adding a creative constraint differentiates the idea
    let effectiveSimilarity = maxSimilarity;
    if (constraint && constraint.trim()) {
      effectiveSimilarity = Math.max(10, maxSimilarity - 35);
    }

    return {
      rawSimilarity: maxSimilarity,
      similarity: effectiveSimilarity,
      similarChallenge: mostSimilarChallenge,
      hasConstraintBonus: Boolean(constraint && constraint.trim() && maxSimilarity >= 40),
      isUnique: effectiveSimilarity < 40,
      isModerate: effectiveSimilarity >= 40 && effectiveSimilarity < 75,
      isHigh: effectiveSimilarity >= 75,
    };
  }, [title, description, constraint]);

  if (!analysis) return null;

  return (
    <div
      className={`originality-assistant-card ${className}`}
      style={{
        padding: '16px 20px',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-surface-elevated)',
        border: `1.5px solid ${
          analysis.isUnique
            ? 'var(--accent-green)'
            : analysis.isModerate
            ? 'var(--accent-gold)'
            : 'var(--accent-red)'
        }`,
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Status Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {analysis.isUnique ? (
          <CheckCircle2 size={20} color="var(--accent-green)" />
        ) : (
          <AlertTriangle
            size={20}
            color={analysis.isModerate ? 'var(--accent-gold)' : 'var(--accent-red)'}
          />
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {analysis.isUnique
              ? '✓ Looks fresh and original'
              : analysis.isModerate
              ? 'Similar challenge found in orbit'
              : 'High overlap with existing challenge'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {analysis.isUnique
              ? 'This challenge idea is distinctive and ready for the community!'
              : `Similar to existing mission: "${analysis.similarChallenge?.title || ''}" (${analysis.similarity}% match)`}
          </div>
          {analysis.hasConstraintBonus && (
            <div style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600, marginTop: '3px' }}>
              ✨ Creative constraint bonus applied (-35% match)
            </div>
          )}
        </div>
        {analysis.similarChallenge && onViewSimilar && !analysis.isUnique && (
          <button
            type="button"
            onClick={() => onViewSimilar(analysis.similarChallenge.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              borderRadius: 'var(--radius-sm)',
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              color: 'var(--accent-purple)',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <span>View</span>
            <ExternalLink size={11} />
          </button>
        )}
      </div>

      {/* Make It Unique Constraint Suggestions (Phase 23) */}
      {!analysis.isUnique && (
        <div
          style={{
            marginTop: '4px',
            paddingTop: '12px',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--accent-purple)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '8px',
            }}
          >
            <Sparkles size={14} />
            <span>Make It Unique — Add a Creative Constraint:</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {CREATIVE_CONSTRAINTS.slice(0, 4).map((creativeConstraint, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onApplyConstraint(creativeConstraint)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '5px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-surface-glass)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  fontSize: '11.5px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent-purple)';
                  e.currentTarget.style.color = 'var(--accent-purple)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }}
              >
                <Plus size={12} />
                <span>{constraint}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
