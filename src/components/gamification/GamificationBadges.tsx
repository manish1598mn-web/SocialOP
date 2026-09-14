import React from 'react';

export const StreakBadge: React.FC<{ streakDays: number; size?: 'sm' | 'md' | 'lg' }> = ({
  streakDays,
  size = 'md'
}) => {
  const isSm = size === 'sm';
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSm ? '4px' : '6px',
        padding: isSm ? '4px 8px' : '6px 12px',
        background: 'linear-gradient(135deg, #FFF3EB 0%, #FFE8D6 100%)',
        border: '1px solid rgba(255, 138, 61, 0.3)',
        borderRadius: 'var(--radius-full)',
        color: 'var(--color-orange)',
        fontWeight: 800,
        fontSize: isSm ? 'var(--text-xs)' : 'var(--text-sm)',
        boxShadow: '0 2px 8px rgba(255, 138, 61, 0.12)'
      }}
    >
      <span style={{ fontSize: isSm ? '1rem' : '1.2rem', animation: 'bounceSubtle 2s infinite' }}>🔥</span>
      <span>{streakDays} Day Streak</span>
    </div>
  );
};

export const XpBadge: React.FC<{ xp: number; size?: 'sm' | 'md' }> = ({ xp, size = 'md' }) => {
  const isSm = size === 'sm';
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSm ? '4px' : '6px',
        padding: isSm ? '4px 8px' : '6px 12px',
        background: 'linear-gradient(135deg, var(--color-primary-bg) 0%, #E8E0FD 100%)',
        border: '1px solid rgba(108, 61, 245, 0.25)',
        borderRadius: 'var(--radius-full)',
        color: 'var(--color-primary)',
        fontWeight: 800,
        fontSize: isSm ? 'var(--text-xs)' : 'var(--text-sm)',
        boxShadow: '0 2px 8px rgba(108, 61, 245, 0.12)'
      }}
    >
      <span style={{ fontSize: isSm ? '0.9rem' : '1.1rem' }}>⭐</span>
      <span>{xp.toLocaleString()} Social XP</span>
    </div>
  );
};

export const CreatorCreditsBadge: React.FC<{ credits: number; isUnlocked: boolean; size?: 'sm' | 'md'; onClick?: () => void }> = ({
  credits,
  isUnlocked,
  size = 'md',
  onClick
}) => {
  const isSm = size === 'sm';
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSm ? '4px' : '6px',
        padding: isSm ? '4px 8px' : '6px 12px',
        background: isUnlocked 
          ? 'linear-gradient(135deg, var(--color-pink-bg) 0%, #FFE0EC 100%)' 
          : 'var(--color-bg-elevated)',
        border: `1px solid ${isUnlocked ? 'rgba(255, 77, 141, 0.3)' : 'var(--color-border)'}`,
        borderRadius: 'var(--radius-full)',
        color: isUnlocked ? 'var(--color-pink)' : 'var(--color-text-muted)',
        fontWeight: 800,
        fontSize: isSm ? 'var(--text-xs)' : 'var(--text-sm)',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: isUnlocked ? '0 2px 8px rgba(255, 77, 141, 0.15)' : 'none'
      }}
    >
      <span style={{ fontSize: isSm ? '0.9rem' : '1.1rem' }}>{isUnlocked ? '💎' : '🔒'}</span>
      <span>{isUnlocked ? `${credits} Creator Credits` : 'Creator Mode Locked'}</span>
    </button>
  );
};
