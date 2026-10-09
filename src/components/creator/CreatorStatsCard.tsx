import React, { useState } from 'react';
import type { Challenge, ChallengeCreationStatus } from '../../types';
import { Share2, Play, Pause, BarChart2 } from 'lucide-react';
import { Button } from '../common/Button';
import { ShareModal } from '../common/ShareModal';
import { ChallengeAnalyticsModal } from './ChallengeAnalyticsModal';
import { activateOnKey } from '../../utils/a11y';

interface CreatorStatsCardProps {
  challenge: Challenge;
  /**
   * Required, and the only thing this card changes. It used to be optional and **neither**
   * call site passed it, so the Pause button moved a `useState` and toasted a success that
   * had not happened (§8.3). Making it required means the next call site cannot repeat that
   * by omission.
   */
  onToggleStatus: (challengeId: string, next: ChallengeCreationStatus) => void;
}

export const CreatorStatsCard: React.FC<CreatorStatsCardProps> = ({ challenge, onToggleStatus }) => {
  const [showShare, setShowShare] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  // Read from the record, not snapshotted into state. The `useState` this replaced was
  // initialised once and never re-synced with the prop, so any status change made
  // elsewhere left the card showing the old one.
  const isPaused = challenge.status === 'paused';
  const isLive = challenge.status === 'published';

  // The real lifecycle status, for all five values it can hold. This read
  // `isPaused ? '⏸ PAUSED' : isTrending ? '🔥 TRENDING' : '🟢 LIVE'`, so a draft, an
  // archived challenge and a rejected one were all advertised as LIVE (§8.3).
  const statusLabel =
    challenge.status === 'paused' ? '⏸ PAUSED'
      : challenge.status === 'draft' ? '📝 DRAFT'
        : challenge.status === 'archived' ? '📦 ARCHIVED'
          : challenge.status === 'rejected' ? '🚫 REJECTED'
            : challenge.isTrending ? '🔥 TRENDING' : '🟢 LIVE';

  const statusStyle = isPaused
    ? { backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)' }
    : isLive
      ? { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }
      : { backgroundColor: 'var(--color-bg)', color: 'var(--color-text-secondary)' };

  /** Only a published challenge can be paused, and only a paused one resumed. */
  const canToggle = isLive || isPaused;

  const totalInteractions = challenge.completedCount + challenge.dumpedCount;
  const completionRate = totalInteractions > 0 
    ? Math.round((challenge.completedCount / totalInteractions) * 100) 
    : 0;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Asks for the next status and says nothing itself: the outcome, the toast and the
    // refresh belong to whoever owns the record (§8.3).
    onToggleStatus(challenge.id, isPaused ? 'published' : 'paused');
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
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          cursor: 'pointer',
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--border-strong)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--border-subtle)';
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
                  ...statusStyle,
                  fontWeight: 800
                }}
              >
                {statusLabel}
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
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>👥</span>
            <div>
              <div className="text-caption" style={{ color: 'var(--text-tertiary)', fontSize: '10px' }}>ACCEPTED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>
                {challenge.acceptedCount.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>🏃</span>
            <div>
              <div className="text-caption" style={{ color: 'var(--text-tertiary)', fontSize: '10px' }}>DOING NOW</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--accent-purple)' }}>
                {challenge.activeCount.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>✅</span>
            <div>
              <div className="text-caption" style={{ color: 'var(--text-tertiary)', fontSize: '10px' }}>COMPLETED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--accent-green)' }}>
                {challenge.completedCount.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>❌</span>
            <div>
              <div className="text-caption" style={{ color: 'var(--text-tertiary)', fontSize: '10px' }}>DUMPED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--accent-magenta)' }}>
                {challenge.dumpedCount.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Completion Rate Bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-tertiary)' }}>COMPLETION RATE</span>
            <span style={{ color: 'var(--accent-purple)', fontWeight: 800 }}>{completionRate}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(255, 255, 255, 0.08)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${completionRate}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--accent-purple) 0%, var(--accent-green) 100%)',
                borderRadius: 'var(--radius-full)',
                transition: 'width 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {canToggle && (
            <Button
              variant={isPaused ? 'primary' : 'secondary'}
              size="sm"
              fullWidth
              onClick={handleToggle}
              icon={isPaused ? <Play size={14} /> : <Pause size={14} />}
            >
              {isPaused ? 'Resume Challenge' : 'Pause Challenge'}
            </Button>
          )}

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
