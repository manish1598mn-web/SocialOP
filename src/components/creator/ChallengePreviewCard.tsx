import React from 'react';
import type { ChallengeCategory, DifficultyLevel, SocialPlatform } from '../../types';
import { Eye, Clock, Zap, Sparkles } from 'lucide-react';
import { PLATFORM_CONFIGS } from '../../services/mockData';
import { getCategoryColor } from '../../utils/colors';

export interface ChallengePreviewCardProps {
  title: string;
  description: string;
  platform?: SocialPlatform;
  category: ChallengeCategory;
  difficulty?: DifficultyLevel;
  creatorHandle: string;
  constraint?: string;
  estimatedTime?: string;
}

export const ChallengePreviewCard: React.FC<ChallengePreviewCardProps> = ({
  title,
  description,
  platform = 'universal',
  category,
  difficulty = 'medium',
  creatorHandle,
  constraint,
  estimatedTime
}) => {
  const displayTitle = title.trim() || 'Your creative challenge prompt goes here...';
  const displayDesc = description.trim() || 'Describe what participants should do and how to record it.';

  const categoryColor = getCategoryColor(category);
  const platformConfig = PLATFORM_CONFIGS[platform];
  const platformLabel = platformConfig?.name || 'Any Platform';

  const xpReward = difficulty === 'hard' ? 200 : difficulty === 'medium' ? 100 : 50;

  return (
    <div
      className="challenge-preview-card"
      style={{
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-surface-elevated)',
        border: '1.5px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-md)',
        position: 'relative',
        overflow: 'hidden',
        backdropFilter: 'blur(16px)',
        transition: 'var(--transition-smooth)'
      }}
    >
      {/* Category Accent Top Glow Line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: `linear-gradient(90deg, ${categoryColor.color} 0%, ${categoryColor.border} 100%)`,
          boxShadow: `0 0 12px ${categoryColor.glow}`
        }}
      />

      <div style={{ padding: 'clamp(20px, 3.5vw, 26px)' }}>
        {/* Header Badges */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-4)',
            gap: '8px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 10px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(109, 61, 245, 0.15)',
                color: 'var(--accent-purple)',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.04em',
                border: '1px solid rgba(109, 61, 245, 0.3)'
              }}
            >
              <Eye size={12} />
              <span>LIVE PREVIEW</span>
            </span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 9px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--bg-surface-glass)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                fontWeight: 600
              }}
            >
              <span>{platformConfig?.icon || '🌐'}</span>
              <span>{platformLabel}</span>
            </span>
          </div>

          <span
            style={{
              padding: '3px 10px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: categoryColor.bg,
              border: `1px solid ${categoryColor.border}`,
              color: categoryColor.color,
              fontSize: '11px',
              fontWeight: 800,
              textTransform: 'capitalize'
            }}
          >
            #{category}
          </span>
        </div>

        {/* Title */}
        <h3
          style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            color: title.trim() ? 'var(--text-primary)' : 'var(--text-muted)',
            lineHeight: 1.35,
            marginBottom: 'var(--space-2)'
          }}
        >
          {displayTitle}
        </h3>

        {/* Description */}
        <p
          style={{
            fontSize: '0.875rem',
            color: description.trim() ? 'var(--text-secondary)' : 'var(--text-muted)',
            lineHeight: 1.5,
            marginBottom: 'var(--space-4)'
          }}
        >
          {displayDesc}
        </p>

        {/* Creative Constraint Pill (if provided) */}
        {constraint && constraint.trim() && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.12) 0%, rgba(255, 77, 141, 0.1) 100%)',
              border: '1px solid rgba(109, 61, 245, 0.3)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              fontWeight: 600,
              marginBottom: 'var(--space-4)'
            }}
          >
            <Sparkles size={13} color="var(--accent-purple)" />
            <span>Constraint: <strong>{constraint}</strong></span>
          </div>
        )}

        {/* Metadata Pills: Difficulty XP + Estimated Time */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-surface-glass)',
              border: '1px solid var(--border-subtle)',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--accent-gold)'
            }}
          >
            <Zap size={12} />
            <span style={{ textTransform: 'capitalize' }}>{difficulty}</span>
            <span>• +{xpReward} XP</span>
          </span>

          {estimatedTime && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-surface-glass)',
                border: '1px solid var(--border-subtle)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--text-muted)'
              }}
            >
              <Clock size={12} />
              <span>{estimatedTime}</span>
            </span>
          )}
        </div>

        {/* Footer Info */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 14px',
            backgroundColor: 'var(--bg-surface-glass)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            fontSize: '11.5px',
            color: 'var(--text-muted)'
          }}
        >
          <div>
            <span>🎯 Mission Card</span>
          </div>
          <div>
            Created by <span style={{ color: 'var(--accent-purple)', fontWeight: 700 }}>{creatorHandle}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
