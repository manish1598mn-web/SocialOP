import React from 'react';
import type { ChallengeCategory, DifficultyLevel, SocialPlatform } from '../../types';
import { Eye } from 'lucide-react';

interface ChallengePreviewCardProps {
  title: string;
  description: string;
  platform?: SocialPlatform;
  category: ChallengeCategory;
  difficulty?: DifficultyLevel;
  estimatedTime?: string;
  creatorHandle: string;
}

export const ChallengePreviewCard: React.FC<ChallengePreviewCardProps> = ({
  title,
  description,
  category,
  creatorHandle
}) => {
  const displayTitle = title.trim() || 'Your creative challenge prompt goes here...';
  const displayDesc = description.trim() || 'Describe what participants should do and how to record it.';

  return (
    <div
      className="card"
      style={{
        padding: 'var(--space-6)',
        borderRadius: 'var(--radius-2xl)',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FE 100%)',
        border: '2px solid var(--color-primary-light)',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-4)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)' }}>
            <Eye size={12} /> LIVE PREVIEW
          </span>
        </div>

        <span className="badge" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>
          #{category}
        </span>
      </div>

      <h3
        className="text-h2"
        style={{
          color: title.trim() ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
          marginBottom: 'var(--space-3)',
          lineHeight: 1.3
        }}
      >
        {displayTitle}
      </h3>

      <p
        className="text-body-sm"
        style={{
          color: description.trim() ? 'var(--color-text-secondary)' : 'var(--color-text-muted)',
          marginBottom: 'var(--space-5)'
        }}
      >
        {displayDesc}
      </p>

      {/* Footer Info */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 14px',
          backgroundColor: 'var(--color-bg)',
          borderRadius: 'var(--radius-md)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-muted)',
          fontWeight: 600
        }}
      >
        <div>
          <span>🎯 Spontaneous Challenge</span>
        </div>
        <div>
          Created by <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{creatorHandle}</span>
        </div>
      </div>
    </div>
  );
};
