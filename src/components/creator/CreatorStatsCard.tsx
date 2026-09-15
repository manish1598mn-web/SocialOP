import React, { useState } from 'react';
import type { Challenge } from '../../types';
import { Share2, Play, Pause, BarChart2 } from 'lucide-react';
import { Button } from '../common/Button';
import { ShareModal } from '../common/ShareModal';
import { ChallengeAnalyticsModal } from './ChallengeAnalyticsModal';
import { useToast } from '../../context/ToastContext';
import { activateOnKey } from '../../utils/a11y';

interface CreatorStatsCardProps {
  challenge: Challenge;
  onToggleStatus?: (id: string) => void;
}

export const CreatorStatsCard: React.FC<CreatorStatsCardProps> = ({ challenge, onToggleStatus }) => {
  const { showToast } = useToast();
  const [showShare, setShowShare] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [isPaused, setIsPaused] = useState(challenge.status === 'paused');

  const totalInteractions = challenge.completedCount + challenge.dumpedCount;
  const completionRate = totalInteractions > 0 
    ? Math.round((challenge.completedCount / totalInteractions) * 100) 
    : 0;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPaused(!isPaused);
    showToast(isPaused ? 'Challenge resumed! 🚀' : 'Challenge paused ⏸', 'info');
    if (onToggleStatus) onToggleStatus(challenge.id);
  };

  return (
    <>
      <div
        className="card"
        role="button"
        tabIndex={0}
        onClick={() => setShowAnalytics(true)}
        onKeyDown={activateOnKey(() => setShowAnalytics(true))}
        style={{
          padding: 'var(--space-6)',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--color-primary-light)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        <div>
          {/* Header & Status Pill */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span
                className="badge"
                style={{
                  backgroundColor: isPaused ? 'var(--color-warning-bg)' : 'var(--color-success-bg)',
                  color: isPaused ? 'var(--color-warning)' : 'var(--color-success)',
                  fontWeight: 800
                }}
              >
                {isPaused ? '⏸ PAUSED' : challenge.isTrending ? '🔥 TRENDING' : '🟢 LIVE'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={e => {
                  e.stopPropagation();
                  setShowAnalytics(true);
                }}
                className="btn-icon btn-ghost"
                style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                title="View Analytics"
              >
                <BarChart2 size={16} />
              </button>

              <button
                onClick={e => {
                  e.stopPropagation();
                  setShowShare(true);
                }}
                className="btn-icon btn-ghost"
                style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                title="Share Challenge"
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>

          <h3 className="text-h3" style={{ marginBottom: 'var(--space-2)' }}>
            "{challenge.title}"
          </h3>

          <p className="text-body-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {challenge.description}
          </p>
        </div>

        {/* Analytics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'var(--space-3)',
            padding: 'var(--space-4)',
            backgroundColor: 'var(--color-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>👥</span>
            <div>
              <div className="text-caption">ACCEPTED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)' }}>
                {challenge.acceptedCount.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>🏃</span>
            <div>
              <div className="text-caption">DOING NOW</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--color-primary)' }}>
                {challenge.activeCount.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>✅</span>
            <div>
              <div className="text-caption">COMPLETED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--color-success)' }}>
                {challenge.completedCount.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>❌</span>
            <div>
              <div className="text-caption">DUMPED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--color-danger)' }}>
                {challenge.dumpedCount.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Completion Rate Bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: '6px' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>COMPLETION RATE</span>
            <span style={{ color: 'var(--color-primary)' }}>{completionRate}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-border)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${completionRate}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-mint) 100%)',
                borderRadius: 'var(--radius-full)',
                transition: 'width 0.5s ease'
              }}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <Button
            variant={isPaused ? 'primary' : 'secondary'}
            size="sm"
            fullWidth
            onClick={handleToggle}
            icon={isPaused ? <Play size={14} /> : <Pause size={14} />}
          >
            {isPaused ? 'Resume Challenge' : 'Pause Challenge'}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              setShowAnalytics(true);
            }}
            icon={<BarChart2 size={14} />}
          >
            Analytics
          </Button>
        </div>
      </div>

      <ShareModal challenge={challenge} isOpen={showShare} onClose={() => setShowShare(false)} />
      <ChallengeAnalyticsModal challenge={challenge} isOpen={showAnalytics} onClose={() => setShowAnalytics(false)} />
    </>
  );
};
