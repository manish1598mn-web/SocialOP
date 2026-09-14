import React from 'react';
import { CheckCircle2, Zap } from 'lucide-react';

interface ParticipationStatsProps {
  activeCount?: number;
  completedCount?: number;
  estimatedTime?: string;
  size?: 'sm' | 'md';
  variant?: 'inline' | 'stacked';
  showAvatars?: boolean;
}

const SAMPLE_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=60&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&auto=format&fit=crop&q=80'
];

export const ParticipationStats: React.FC<ParticipationStatsProps> = ({
  activeCount,
  completedCount,
  size = 'md',
  variant = 'inline',
  showAvatars = true
}) => {
  const iconSize = size === 'sm' ? 12 : 14;
  const fontSize = size === 'sm' ? 'var(--text-xs)' : 'var(--text-sm)';
  const avatarSize = size === 'sm' ? 18 : 22;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: variant === 'inline' ? 'var(--space-3)' : 'var(--space-2)',
        alignItems: 'center',
        color: 'var(--color-text-secondary)',
        fontSize,
        fontWeight: 600
      }}
    >

      {/* Social Proof: Participants */}
      {activeCount !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {showAvatars && activeCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', marginLeft: '2px' }}>
              {SAMPLE_AVATARS.slice(0, Math.min(SAMPLE_AVATARS.length, activeCount)).map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="participant"
                  style={{
                    width: `${avatarSize}px`,
                    height: `${avatarSize}px`,
                    borderRadius: '50%',
                    border: '2px solid var(--color-surface)',
                    marginLeft: i === 0 ? 0 : '-6px',
                    objectFit: 'cover'
                  }}
                />
              ))}
            </div>
          )}
          <span style={{ color: 'var(--color-text-primary)', fontWeight: 700 }}>
            {activeCount > 0 ? `${activeCount.toLocaleString()} doing this` : 'Be the first to accept'}
          </span>
        </div>
      )}

      {/* Alive indicator pill - only show when there are real active participants */}
      {activeCount !== undefined && activeCount > 0 && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            color: '#059669',
            border: '1px solid rgba(16, 185, 129, 0.25)'
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: '#10B981',
              boxShadow: '0 0 6px #10B981',
              display: 'inline-block'
            }}
          />
          <Zap size={11} /> {activeCount} active
        </span>
      )}

      {/* Completed count */}
      {completedCount !== undefined && completedCount > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <CheckCircle2 size={iconSize} color="var(--color-success)" />
          <span>✓ {completedCount.toLocaleString()} completed</span>
        </div>
      )}
    </div>
  );
};
