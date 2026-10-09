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
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: `${tierInfo.color}25`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `1px solid ${tierInfo.color}50`
            }}
          >
            <Award size={16} color={tierInfo.color} />
          </div>
          <h3 className="text-h3" style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
            Creator Tier Progression
          </h3>
        </div>

        <span
          style={{
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            background: `${tierInfo.color}18`,
            color: tierInfo.color,
            fontSize: '11px',
            fontWeight: 800,
            border: `1px solid ${tierInfo.color}45`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <span>{tierInfo.badgeEmoji}</span>
          <span>{tierInfo.label}</span>
        </span>
      </div>

      {/* Tier Steps Row with Connecting Milestone Track */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          padding: '8px 6px'
        }}
      >
        {/* Background Track Line */}
        <div
          style={{
            position: 'absolute',
            top: '26px',
            left: '24px',
            right: '24px',
            height: '2px',
            background: 'var(--border-subtle)',
            zIndex: 1
          }}
        />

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
                gap: '6px',
                zIndex: 2
              }}
            >
              <div
                style={{
                  width: isCurrent ? '38px' : '28px',
                  height: isCurrent ? '38px' : '28px',
                  borderRadius: '50%',
                  background: isCurrent 
                    ? tierInfo.color 
                    : isPassed 
                    ? 'var(--accent-purple)' 
                    : 'var(--bg-surface-elevated)',
                  border: isCurrent 
                    ? '3px solid var(--bg-surface-elevated)' 
                    : isPassed 
                    ? '1.5px solid var(--accent-purple)' 
                    : '1.5px solid var(--border-subtle)',
                  color: isCurrent || isPassed ? '#ffffff' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isCurrent ? '16px' : '12px',
                  boxShadow: isCurrent ? `0 0 18px ${tierInfo.color}80, 0 0 6px ${tierInfo.color}` : 'none',
                  transition: 'var(--transition-fast)'
                }}
              >
                {t.emoji}
              </div>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: isCurrent ? 800 : 600,
                  color: isCurrent ? tierInfo.color : isPassed ? 'var(--text-primary)' : 'var(--text-muted)'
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
          <span style={{ color: 'var(--text-secondary)' }}>
            Creator Score: <strong style={{ color: 'var(--text-primary)' }}>{tierInfo.currentScore} / {tierInfo.nextTierMinScore}</strong>
          </span>
          <span style={{ color: tierInfo.color, fontWeight: 800 }}>
            {tierInfo.progressPercent}% towards next rank
          </span>
        </div>

        <div style={{ width: '100%', height: '8px', borderRadius: 'var(--radius-full)', background: 'var(--border-subtle)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${Math.min(100, tierInfo.progressPercent)}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${tierInfo.color} 0%, var(--accent-magenta) 100%)`,
              borderRadius: 'var(--radius-full)',
              transition: 'width 0.4s ease'
            }}
          />
        </div>
      </div>

      {/* Tier Benefits List */}
      <div
        style={{
          background: 'var(--bg-surface-glass)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          CURRENT TIER PERKS
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '6px' }}>
          {tierInfo.benefits.map((benefit, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-primary)' }}>
              <Check size={14} color="var(--accent-green)" strokeWidth={2.5} />
              <span>{benefit}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
