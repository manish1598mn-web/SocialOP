import React from 'react';
import type { ChallengeProgressStage } from '../../types';
import { Target, Sparkles, Send, ShieldCheck, Trophy, Check, ArrowRight } from 'lucide-react';
import { activateOnKey } from '../../utils/a11y';

interface ChallengeProgressPipelineProps {
  challengeId: string;
  currentStage?: ChallengeProgressStage;
  timestamps?: Record<string, string | undefined>;
  onAdvanceStage?: (stage: ChallengeProgressStage) => void;
  onVerifyClick?: () => void;
}

interface StageConfig {
  stage: ChallengeProgressStage;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
}

const STAGES: StageConfig[] = [
  { stage: 'accepted', label: 'Accepted', sublabel: 'Challenge started', icon: <Target size={15} /> },
  { stage: 'creating', label: 'Creating', sublabel: 'Crafting content', icon: <Sparkles size={15} /> },
  { stage: 'posted', label: 'Posted', sublabel: 'Shared to social', icon: <Send size={15} /> },
  { stage: 'verifying', label: 'Verifying', sublabel: 'Automated checks', icon: <ShieldCheck size={15} /> },
  { stage: 'verified', label: 'Verified', sublabel: 'Rewards claimed', icon: <Trophy size={15} /> }
];

const STAGE_ORDER: ChallengeProgressStage[] = ['accepted', 'creating', 'posted', 'verifying', 'verified'];

function formatRelativeTime(isoString?: string): string | null {
  if (!isoString) return null;
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  } catch {
    return null;
  }
}

export const ChallengeProgressPipeline: React.FC<ChallengeProgressPipelineProps> = ({
  challengeId: _challengeId,
  currentStage = 'accepted',
  timestamps = {},
  onAdvanceStage,
  onVerifyClick
}) => {
  const currentIndex = Math.max(0, STAGE_ORDER.indexOf(currentStage));

  return (
    <div
      className="card anim-slide-in"
      style={{
        padding: 'clamp(16px, 3vw, 24px)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.1rem' }}>âš¡</span>
          <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-primary)' }}>
            Mission Progress Pipeline
          </span>
        </div>

        <span
          className="badge"
          style={{
            backgroundColor: currentStage === 'verified' 
              ? 'var(--color-success-bg)' 
              : 'var(--color-primary-bg)',
            color: currentStage === 'verified' 
              ? 'var(--color-success)' 
              : 'var(--color-primary)',
            fontSize: '11px',
            fontWeight: 800
          }}
        >
          {currentStage.toUpperCase()}
        </span>
      </div>

      {/* Pipeline Connecting Bar & Nodes */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          position: 'relative',
          marginTop: 'var(--space-2)',
          marginBottom: 'var(--space-4)'
        }}
      >
        {/* Background connector line */}
        <div
          style={{
            position: 'absolute',
            top: '18px',
            left: '10%',
            right: '10%',
            height: '3px',
            backgroundColor: 'var(--color-border)',
            zIndex: 0
          }}
        >
          {/* Active fill line */}
          <div
            style={{
              height: '100%',
              width: `${(currentIndex / (STAGE_ORDER.length - 1)) * 100}%`,
              background: 'linear-gradient(90deg, var(--color-primary) 0%, #10B981 100%)',
              transition: 'width 0.4s ease-out'
            }}
          />
        </div>

        {STAGES.map((item, index) => {
          const isPast = index < currentIndex;
          const isCurrent = index === currentIndex;
          const time = timestamps[item.stage] ? formatRelativeTime(timestamps[item.stage]) : null;

          return (
            <div
              key={item.stage}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                zIndex: 1,
                cursor: onAdvanceStage && index <= currentIndex + 1 ? 'pointer' : 'default'
              }}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (onAdvanceStage && index === currentIndex + 1) {
                  onAdvanceStage(item.stage);
                }
              }}
              onKeyDown={activateOnKey(() => {
                if (onAdvanceStage && index === currentIndex + 1) {
                  onAdvanceStage(item.stage);
                }
              })}
              title={`Stage: ${item.label}`}
            >
              {/* Node Icon Circle */}
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isPast
                    ? 'var(--color-success)'
                    : isCurrent
                    ? 'var(--color-primary)'
                    : 'var(--color-surface)',
                  color: isPast || isCurrent ? '#FFFFFF' : 'var(--color-text-muted)',
                  border: isCurrent
                    ? '3px solid rgba(109, 61, 245, 0.3)'
                    : isPast
                    ? '3px solid rgba(16, 185, 129, 0.3)'
                    : '2px solid var(--color-border)',
                  boxShadow: isCurrent 
                    ? '0 0 16px rgba(109, 61, 245, 0.4)' 
                    : isPast
                    ? '0 2px 8px rgba(16, 185, 129, 0.2)'
                    : 'none',
                  transition: 'all 0.25s ease'
                }}
              >
                {isPast ? <Check size={16} strokeWidth={3} /> : item.icon}
              </div>

              {/* Label */}
              <div
                style={{
                  marginTop: '8px',
                  fontSize: '12px',
                  fontWeight: isCurrent ? 800 : isPast ? 700 : 600,
                  color: isCurrent
                    ? 'var(--color-primary)'
                    : isPast
                    ? 'var(--color-text-primary)'
                    : 'var(--color-text-muted)'
                }}
              >
                {item.label}
              </div>

              {/* Timestamp or sublabel */}
              <div
                style={{
                  fontSize: '10px',
                  color: isCurrent ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  fontWeight: 600,
                  marginTop: '2px',
                  whiteSpace: 'nowrap'
                }}
              >
                {time || (isCurrent ? 'Active' : '')}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Quick Advance Action Bar */}
      <div
        style={{
          padding: '10px 14px',
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--color-bg)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-xs)' }}>
          {currentStage === 'accepted' && (
            <>
              <span>ðŸŽ¨</span>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                Next step: Brainstorm and start creating your prompt.
              </span>
            </>
          )}
          {currentStage === 'creating' && (
            <>
              <span>ðŸŽ¥</span>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                Filming or snapping your proof? When posted, mark as shared!
              </span>
            </>
          )}
          {currentStage === 'posted' && (
            <>
              <span>ðŸš€</span>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                Post is live! Copy the link and submit for verification.
              </span>
            </>
          )}
          {currentStage === 'verifying' && (
            <>
              <span>ðŸ”</span>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                Automated multi-factor checks are evaluating your submission.
              </span>
            </>
          )}
          {currentStage === 'verified' && (
            <>
              <span>ðŸŽ‰</span>
              <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>
                Mission complete! Proof published to community feed.
              </span>
            </>
          )}
        </div>

        {/* Action Button for Next Stage */}
        {currentStage === 'accepted' && onAdvanceStage && (
          <button
            type="button"
            onClick={() => onAdvanceStage('creating')}
            className="btn btn-primary btn-xs"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontWeight: 700,
              fontSize: '11px',
              padding: '6px 12px'
            }}
          >
            <span>Start Creating</span>
            <ArrowRight size={13} />
          </button>
        )}

        {currentStage === 'creating' && onAdvanceStage && (
          <button
            type="button"
            onClick={() => onAdvanceStage('posted')}
            className="btn btn-primary btn-xs"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontWeight: 700,
              fontSize: '11px',
              padding: '6px 12px'
            }}
          >
            <span>I've Posted to Social!</span>
            <ArrowRight size={13} />
          </button>
        )}

        {currentStage === 'posted' && onVerifyClick && (
          <button
            type="button"
            onClick={onVerifyClick}
            className="btn btn-primary btn-xs"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontWeight: 700,
              fontSize: '11px',
              padding: '6px 12px',
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              border: 'none',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
            }}
          >
            <span>Verify Proof Now</span>
            <ArrowRight size={13} />
          </button>
        )}
      </div>
    </div>
  );
};
