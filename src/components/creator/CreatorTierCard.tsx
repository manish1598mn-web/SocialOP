import React from 'react';
import type { CreatorTierInfo } from '../../types';
import { Award, Check } from 'lucide-react';

interface CreatorTierCardProps {
  tierInfo: CreatorTierInfo;
}

const ALL_TIERS = [
  { tier: 'bronze', label: 'Bronze', emoji: '🥉', min: 0 },
  { tier: 'silver', label: 'Silver', emoji: '🥈', min: 50 },
  { tier: 'gold', label: 'Gold', emoji: '🏆', min: 75 },
  { tier: 'diamond', label: 'Diamond', emoji: '💎', min: 90 },
  { tier: 'legend', label: 'Legend', emoji: '👑', min: 98 }
];

export const CreatorTierCard: React.FC<CreatorTierCardProps> = ({ tierInfo }) => {
  return (
    <div
      className="card"
      style={{
        padding: 'clamp(18px, 3vw, 24px)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={18} color={tierInfo.color} />
          <h3 className="text-h3" style={{ margin: 0, fontSize: '1.1rem' }}>
            Creator Tier Progression
          </h3>
        </div>

        <span
          style={{
            padding: '3px 9px',
            borderRadius: '999px',
            background: `${tierInfo.color}20`,
            color: tierInfo.color,
            fontSize: '11px',
            fontWeight: 800,
            border: `1px solid ${tierInfo.color}40`
          }}
        >
          {tierInfo.badgeEmoji} {tierInfo.label}
        </span>
      </div>

      {/* Tier Steps Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          padding: '8px 4px'
        }}
      >
        {ALL_TIERS.map(t => {
          const isCurrent = t.tier === tierInfo.tier;
          const isPassed = tierInfo.currentScore >= t.min;

          return (
            <div
              key={t.tier}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                zIndex: 2
              }}
            >
              <div
                style={{
                  width: isCurrent ? '36px' : '28px',
                  height: isCurrent ? '36px' : '28px',
                  borderRadius: '50%',
                  background: isCurrent 
                    ? tierInfo.color 
                    : isPassed 
                    ? 'var(--color-primary-bg)' 
                    : 'var(--color-bg)',
                  border: isCurrent 
                    ? `3px solid var(--color-surface)` 
                    : isPassed 
                    ? '1.5px solid var(--color-primary)' 
                    : '1px solid var(--color-border)',
                  color: isCurrent ? 'white' : 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isCurrent ? '16px' : '12px',
                  boxShadow: isCurrent ? `0 0 16px ${tierInfo.color}60` : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {t.emoji}
              </div>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: isCurrent ? 800 : 600,
                  color: isCurrent ? tierInfo.color : 'var(--color-text-secondary)'
                }}
              >
                {t.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress Bar to Next Tier */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700 }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>
            Score: <strong style={{ color: 'var(--color-text-primary)' }}>{tierInfo.currentScore} / {tierInfo.nextTierMinScore}</strong>
          </span>
          <span style={{ color: tierInfo.color }}>
            {tierInfo.progressPercent}% towards next rank
          </span>
        </div>

        <div style={{ width: '100%', height: '8px', borderRadius: '999px', background: 'var(--color-border)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${Math.min(100, Math.max(8, tierInfo.progressPercent))}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${tierInfo.color} 0%, var(--color-pink) 100%)`,
              borderRadius: '999px',
              transition: 'width 0.4s ease'
            }}
          />
        </div>
      </div>

      {/* Tier Benefits List */}
      <div
        style={{
          background: 'var(--color-bg)',
          borderRadius: 'var(--radius-lg)',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          CURRENT TIER PERKS
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '6px' }}>
          {tierInfo.benefits.map((benefit, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--color-text-primary)' }}>
              <Check size={14} color="#10B981" strokeWidth={2.5} />
              <span>{benefit}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
