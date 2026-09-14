import React from 'react';
import { X as CloseIcon, RotateCcw } from 'lucide-react';
import type { Challenge } from '../../types';
import { challengeService } from '../../services/challengeService';
import { Button } from '../common/Button';

interface ChallengeAnalyticsModalProps {
  challenge: Challenge;
  isOpen: boolean;
  onClose: () => void;
}

export const ChallengeAnalyticsModal: React.FC<ChallengeAnalyticsModalProps> = ({
  challenge,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const analytics = challengeService.getChallengeAnalytics(challenge.id);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>📊</span>
            <div>
              <h3 className="text-h2">Challenge Analytics</h3>
              <p className="text-caption" style={{ color: 'var(--color-text-muted)' }}>
                Performance & Participant Metrics
              </p>
            </div>
          </div>

          <button onClick={onClose} className="btn-icon btn-ghost" style={{ borderRadius: '50%', width: '36px', height: '36px' }}>
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Challenge Summary Card */}
        <div
          style={{
            padding: 'var(--space-4)',
            backgroundColor: 'var(--color-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            marginBottom: 'var(--space-5)'
          }}
        >
          <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
            <span className="badge" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-primary)', fontWeight: 700, fontSize: '11px', textTransform: 'capitalize' }}>
              #{challenge.category}
            </span>
          </div>
          <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
            "{challenge.title}"
          </h4>
        </div>

        {/* 4-Stat Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'var(--space-3)',
            marginBottom: 'var(--space-5)'
          }}
        >
          <div className="card" style={{ padding: 'var(--space-4)', background: 'var(--color-surface)' }}>
            <div className="text-caption">TOTAL ACCEPTED</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>
              {analytics.totalAccepted.toLocaleString()}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              Acceptance Velocity: {analytics.velocityScore} pts
            </div>
          </div>

          <div className="card" style={{ padding: 'var(--space-4)', background: 'var(--color-surface)' }}>
            <div className="text-caption">DOING RIGHT NOW</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-pink)' }}>
              {analytics.doingNow.toLocaleString()}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              Active in last 24h
            </div>
          </div>

          <div className="card" style={{ padding: 'var(--space-4)', background: 'var(--color-surface)' }}>
            <div className="text-caption">COMPLETIONS</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-success)' }}>
              {analytics.totalCompleted.toLocaleString()}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--color-success)', marginTop: '2px', fontWeight: 700 }}>
              {analytics.completionRatePercent}% Completion Rate
            </div>
          </div>

          <div className="card" style={{ padding: 'var(--space-4)', background: 'var(--color-surface)' }}>
            <div className="text-caption">DUMPED</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-danger)' }}>
              {analytics.totalDumped.toLocaleString()}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--color-danger)', marginTop: '2px', fontWeight: 700 }}>
              {analytics.dumpRatePercent}% Skip Rate
            </div>
          </div>
        </div>

        {/* Dump Feedback Insights */}
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <h4 className="text-h3" style={{ fontSize: 'var(--text-sm)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <RotateCcw size={15} color="var(--color-orange)" />
            <span>Why Challengers Skipped</span>
          </h4>

          <div
            style={{
              padding: 'var(--space-3) var(--space-4)',
              backgroundColor: 'var(--color-bg)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: 'var(--text-xs)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
              <span>Not comfortable / Wrong platform</span>
              <span style={{ fontWeight: 700 }}>45%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
              <span>Too difficult / Not enough time</span>
              <span style={{ fontWeight: 700 }}>35%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
              <span>Looking for different vibe</span>
              <span style={{ fontWeight: 700 }}>20%</span>
            </div>
          </div>
        </div>

        <Button variant="primary" size="md" fullWidth onClick={onClose}>
          Close Analytics
        </Button>
      </div>
    </div>
  );
};
