import React from 'react';

/**
 * Reusable Shimmer Skeleton Loaders (Phase 36)
 * Matches actual component geometries, zero generic spinners.
 * Accessible with role="status" and aria-busy="true".
 */

const shimmerStyle: React.CSSProperties = {
  background: 'linear-gradient(90deg, var(--bg-surface-elevated) 25%, var(--bg-surface-glass-hover) 50%, var(--bg-surface-elevated) 75%)',
  backgroundSize: '200% 100%',
  animation: 'skeletonShimmer 1.6s infinite ease-in-out',
  borderRadius: 'var(--radius-md)',
};

export const ChallengeCardSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading challenge card..."
      style={{
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        height: '340px',
      }}
    >
      {/* Category + Gravity Badges */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ ...shimmerStyle, width: '90px', height: '24px', borderRadius: 'var(--radius-full)' }} />
        <div style={{ ...shimmerStyle, width: '50px', height: '24px', borderRadius: 'var(--radius-full)' }} />
      </div>

      {/* Media / Visual Box */}
      <div style={{ ...shimmerStyle, width: '100%', height: '140px', borderRadius: 'var(--radius-lg)' }} />

      {/* Title & Description Lines */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ ...shimmerStyle, width: '85%', height: '20px' }} />
        <div style={{ ...shimmerStyle, width: '60%', height: '14px' }} />
      </div>

      {/* Action Buttons Row */}
      <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
        <div style={{ ...shimmerStyle, flex: 1, height: '40px', borderRadius: 'var(--radius-full)' }} />
        <div style={{ ...shimmerStyle, width: '80px', height: '40px', borderRadius: 'var(--radius-full)' }} />
      </div>
    </div>
  );
};

export const LeaderboardRowSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading leaderboard row..."
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '14px 20px',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '8px',
      }}
    >
      <div style={{ ...shimmerStyle, width: '28px', height: '28px', borderRadius: '50%' }} />
      <div style={{ ...shimmerStyle, width: '42px', height: '42px', borderRadius: '50%' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
        <div style={{ ...shimmerStyle, width: '140px', height: '16px' }} />
        <div style={{ ...shimmerStyle, width: '80px', height: '12px' }} />
      </div>
      <div style={{ ...shimmerStyle, width: '70px', height: '24px', borderRadius: 'var(--radius-full)' }} />
    </div>
  );
};

export const StatsCardSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading metric..."
      style={{
        padding: '20px',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ ...shimmerStyle, width: '90px', height: '14px' }} />
      <div style={{ ...shimmerStyle, width: '60px', height: '28px' }} />
      <div style={{ ...shimmerStyle, width: '120px', height: '12px' }} />
    </div>
  );
};

export const ProfileHeaderSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading profile..."
      style={{
        padding: 'clamp(24px, 5vw, 36px)',
        borderRadius: 'var(--radius-2xl)',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
        {/* Avatar Ring */}
        <div style={{ ...shimmerStyle, width: '84px', height: '84px', borderRadius: '50%', flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '200px' }}>
          <div style={{ ...shimmerStyle, width: '180px', height: '28px' }} />
          <div style={{ ...shimmerStyle, width: '120px', height: '16px' }} />
          <div style={{ ...shimmerStyle, width: '80%', height: '14px' }} />
        </div>
      </div>

      {/* Level Progress Gauge Bar */}
      <div style={{ ...shimmerStyle, width: '100%', height: '12px', borderRadius: 'var(--radius-full)' }} />

      {/* 4-Metric Progression Pods */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '12px',
        }}
      >
        {[1, 2, 3, 4].map(key => (
          <div
            key={key}
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <div style={{ ...shimmerStyle, width: '48px', height: '24px' }} />
            <div style={{ ...shimmerStyle, width: '70px', height: '12px' }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const FeedGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading feed challenges..."
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: 'var(--space-6)',
      }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <ChallengeCardSkeleton key={index} />
      ))}
    </div>
  );
};
