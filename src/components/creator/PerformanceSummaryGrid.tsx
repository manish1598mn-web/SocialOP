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
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800 }}>CHALLENGES CREATED</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-primary-bg)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Target size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--color-text-primary)', lineHeight: 1.1 }}>
            {overview.totalCreated}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            Universal community challenges
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: overview.totalCreated > 0 ? '#10B981' : 'var(--color-text-muted)', fontWeight: 700 }}>
          <span>{overview.totalCreated > 0 ? '↑ 100% active • Zero flagged' : 'No challenges created yet'}</span>
        </div>
      </div>

      {/* 2. Total Participants Accepted */}
      <div
        className="card"
        style={{
          padding: '20px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800 }}>TOTAL ACCEPTED</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(236, 72, 153, 0.15)',
              color: 'var(--color-pink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Users size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--color-pink)', lineHeight: 1.1 }}>
            {overview.totalAccepted.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            Challengers joined your missions
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: overview.activeChallengers > 0 ? 'var(--color-orange)' : 'var(--color-text-muted)', fontWeight: 700 }}>
          {overview.activeChallengers > 0 && <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--color-orange)', display: 'inline-block' }} />}
          <span>{overview.activeChallengers > 0 ? `${overview.activeChallengers} active right now` : 'Waiting for challengers'}</span>
        </div>
      </div>

      {/* 3. Avg Completion Rate */}
      <div
        className="card"
        style={{
          padding: '20px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800 }}>AVG COMPLETION RATE</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <CheckCircle2 size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10B981', lineHeight: 1.1 }}>
            {overview.avgCompletionRate}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            {overview.totalCompleted.toLocaleString()} verified proofs
          </div>
        </div>

        <div style={{ width: '100%', height: '6px', borderRadius: '999px', background: 'var(--color-border)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${overview.avgCompletionRate}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #10B981, #06B6D4)',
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
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="text-caption" style={{ fontWeight: 800 }}>CREATOR CREDITS</span>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#F59E0B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Sparkles size={16} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#F59E0B', lineHeight: 1.1 }}>
            {overview.creatorCredits}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px', fontWeight: 600 }}>
            Ready for publishing new challenges
          </div>
        </div>

        <div style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 700 }}>
          <span>+1 Credit</span> <span style={{ color: 'var(--color-text-muted)' }}>per completed mission</span>
        </div>
      </div>
    </div>
  );
};
