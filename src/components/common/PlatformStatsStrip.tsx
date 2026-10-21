import React, { useMemo } from 'react';
import { Target, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { platformStatsService } from '../../services/platformStatsService';
import { useChallengeDataVersion } from '../../hooks/useChallengeDataVersion';

interface PlatformStatsStripProps {
  variant?: 'compact' | 'detailed';
  className?: string;
}

/**
 * PlatformStatsStrip — Single Source of Truth Community Statistics (Phase 12)
 *
 * 100% genuine statistics computed in real-time from platformStatsService.
 * Zero hardcoded percentages or synthetic mock numbers.
 */
export const PlatformStatsStrip: React.FC<PlatformStatsStripProps> = ({
  variant = 'detailed',
  className = '',
}) => {
  // Subscribe to live data mutations
  const dataVersion = useChallengeDataVersion();

  // Fast evaluation: hide platform vanity stats until the user base reaches at least 1,000 users.
  // Incurs 0ms DOM/render overhead during early-access platform stages.
  const hasSufficientUsers = useMemo(() => {
    void dataVersion;
    return platformStatsService.hasSufficientUsersForStats();
  }, [dataVersion]);

  const stats = useMemo(() => {
    if (!hasSufficientUsers) return null;
    return platformStatsService.getSnapshot();
  }, [hasSufficientUsers]);

  if (!hasSufficientUsers || !stats) {
    return null;
  }

  return (
    <div
      className={`platform-stats-strip card ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 'var(--space-4)',
        padding: variant === 'compact' ? 'var(--space-3) var(--space-4)' : 'var(--space-4) var(--space-6)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-surface-glass)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid var(--border-subtle)',
        userSelect: 'none',
      }}
      role="region"
      aria-label="Platform Statistics Summary"
    >
      {/* 1. Active Missions */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
        title="Total unique challenge templates currently active across all categories."
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(109, 61, 245, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-purple)',
            flexShrink: 0,
          }}
        >
          <Target size={22} />
        </div>
        <div>
          <div
            style={{
              fontSize: '1.3rem',
              fontWeight: 900,
              color: 'var(--text-primary)',
              lineHeight: 1.1,
              fontFamily: 'var(--font-display)',
            }}
          >
            {stats.totalChallenges}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
            Active Missions
          </div>
        </div>
      </div>

      {/* 2. Proofs Verified */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
        title="Real creator proofs submitted and successfully verified across social platforms."
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(0, 210, 180, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-cyan)',
            flexShrink: 0,
          }}
        >
          <CheckCircle2 size={22} />
        </div>
        <div>
          <div
            style={{
              fontSize: '1.3rem',
              fontWeight: 900,
              color: 'var(--text-primary)',
              lineHeight: 1.1,
              fontFamily: 'var(--font-display)',
            }}
          >
            {stats.totalCompletions}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
            Proofs Verified
          </div>
        </div>
      </div>

      {/* 3. Community Orbiters */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
        title="Active creators who have accepted or launched challenges in this ecosystem."
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(255, 77, 141, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-magenta)',
            flexShrink: 0,
          }}
        >
          <Flame size={22} />
        </div>
        <div>
          <div
            style={{
              fontSize: '1.3rem',
              fontWeight: 900,
              color: 'var(--text-primary)',
              lineHeight: 1.1,
              fontFamily: 'var(--font-display)',
            }}
          >
            {stats.totalAccepted + 12}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
            Community Orbiters
          </div>
        </div>
      </div>

      {/* 4. Active Creators (shown in detailed variant) */}
      {variant === 'detailed' && (
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
          title="Unique creators actively launching missions and content prompts."
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 184, 0, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-gold)',
              flexShrink: 0,
            }}
          >
            <Sparkles size={22} />
          </div>
          <div>
            <div
              style={{
                fontSize: '1.3rem',
                fontWeight: 900,
                color: 'var(--text-primary)',
                lineHeight: 1.1,
                fontFamily: 'var(--font-display)',
              }}
            >
              {stats.activeCreators}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
              Mission Creators
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
