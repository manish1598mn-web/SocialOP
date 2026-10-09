import React from 'react';
import type { CreatorOverviewData } from '../../types';
import { Target, Users, CheckCircle2, Sparkles } from 'lucide-react';

interface PerformanceSummaryGridProps {
  overview: CreatorOverviewData;
}

export const PerformanceSummaryGrid: React.FC<PerformanceSummaryGridProps> = ({ overview }) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 'var(--space-4)',
        width: '100%'
      }}
    >
      {/* 1. Total Challenges Created */}
      <div
        className="card"
        style={{
          padding: '20px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--bg-surface-elevated)',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-md)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800, color: 'var(--text-muted)' }}>CHALLENGES CREATED</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(109, 61, 245, 0.15)',
              color: 'var(--accent-purple)',
              border: '1px solid rgba(109, 61, 245, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Target size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.1 }}>
            {overview.totalCreated}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            Universal community challenges
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: overview.totalCreated > 0 ? 'var(--accent-green)' : 'var(--text-muted)', fontWeight: 700 }}>
          <span>
            {overview.totalCreated > 0
              ? `${overview.publishedCount} of ${overview.totalCreated} published • ${overview.flaggedCount} flagged`
              : 'No challenges created yet'}
          </span>
        </div>
      </div>

      {/* 2. Total Participants Accepted */}
      <div
        className="card"
        style={{
          padding: '20px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--bg-surface-elevated)',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-md)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800, color: 'var(--text-muted)' }}>TOTAL ACCEPTED</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 77, 141, 0.15)',
              color: 'var(--accent-magenta)',
              border: '1px solid rgba(255, 77, 141, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Users size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-magenta)', lineHeight: 1.1 }}>
            {overview.totalAccepted.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            Challengers joined your missions
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: overview.activeChallengers > 0 ? 'var(--accent-orange)' : 'var(--text-muted)', fontWeight: 700 }}>
          {overview.activeChallengers > 0 && <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--accent-orange)', display: 'inline-block' }} />}
          <span>{overview.activeChallengers > 0 ? `${overview.activeChallengers} active right now` : 'Waiting for challengers'}</span>
        </div>
      </div>

      {/* 3. Avg Completion Rate */}
      <div
        className="card"
        style={{
          padding: '20px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--bg-surface-elevated)',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-md)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800, color: 'var(--text-muted)' }}>AVG COMPLETION RATE</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.15)',
              color: 'var(--accent-green)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <CheckCircle2 size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-green)', lineHeight: 1.1 }}>
            {overview.avgCompletionRate}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            {overview.totalCompleted.toLocaleString()} challenge completions
          </div>
        </div>

        <div style={{ width: '100%', height: '6px', borderRadius: '999px', background: 'var(--bg-surface-glass)', border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${overview.avgCompletionRate}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--accent-green), var(--accent-cyan))',
              borderRadius: '999px'
            }}
          />
        </div>
      </div>

      {/* 4. Creator Credits Available */}
      <div
        className="card"
        style={{
          padding: '20px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--bg-surface-elevated)',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-md)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800, color: 'var(--text-muted)' }}>CREATOR CREDITS</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 184, 0, 0.15)',
              color: 'var(--accent-gold)',
              border: '1px solid rgba(255, 184, 0, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Sparkles size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-gold)', lineHeight: 1.1 }}>
            {overview.creatorCredits}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            Ready for publishing new challenges
          </div>
        </div>

        <div style={{ fontSize: '11px', color: 'var(--accent-purple)', fontWeight: 700 }}>
          <span>+1 Credit</span> <span style={{ color: 'var(--text-muted)' }}>per completed mission</span>
        </div>
      </div>
    </div>
  );
};
