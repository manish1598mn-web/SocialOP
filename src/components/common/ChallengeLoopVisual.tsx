import React from 'react';
import {
  Compass,
  Target,
  Camera,
  Send,
  ShieldCheck,
  Trophy,
  Flame,
  RotateCw,
  ChevronRight
} from 'lucide-react';

export type ChallengeLoopStage =
  | 'discover'
  | 'accept'
  | 'create'
  | 'submit'
  | 'verify'
  | 'complete'
  | 'challenge'
  | 'repeat';

interface ChallengeLoopVisualProps {
  activeStage?: ChallengeLoopStage;
  compact?: boolean;
  title?: string;
  subtitle?: string;
}

interface StageItem {
  id: ChallengeLoopStage;
  label: string;
  sublabel: string;
  color: string;
  icon: React.ReactNode;
}

const STAGES: StageItem[] = [
  {
    id: 'discover',
    label: 'Discover',
    sublabel: 'Explore orbits',
    color: '#00d2b4',
    icon: <Compass size={16} />
  },
  {
    id: 'accept',
    label: 'Accept',
    sublabel: 'Lock mission',
    color: '#2979ff',
    icon: <Target size={16} />
  },
  {
    id: 'create',
    label: 'Create',
    sublabel: 'Craft proof',
    color: '#ff4d8d',
    icon: <Camera size={16} />
  },
  {
    id: 'submit',
    label: 'Submit',
    sublabel: 'Publish URL',
    color: '#8357f7',
    icon: <Send size={16} />
  },
  {
    id: 'verify',
    label: 'Verify',
    sublabel: 'Attest & check',
    color: '#10b981',
    icon: <ShieldCheck size={16} />
  },
  {
    id: 'complete',
    label: 'Complete',
    sublabel: 'Claim XP',
    color: '#ffb800',
    icon: <Trophy size={16} />
  },
  {
    id: 'challenge',
    label: 'Challenge',
    sublabel: 'Ignite peers',
    color: '#ff7a00',
    icon: <Flame size={16} />
  },
  {
    id: 'repeat',
    label: 'Repeat',
    sublabel: 'Next orbit',
    color: '#6d3df5',
    icon: <RotateCw size={16} />
  }
];

export const ChallengeLoopVisual: React.FC<ChallengeLoopVisualProps> = ({
  activeStage = 'discover',
  compact = false,
  title = 'The Infinite Challenge Loop',
  subtitle = 'The continuous viral flywheel of Social Orbit'
}) => {
  return (
    <div
      className="challenge-loop-container glass-panel hover-lift"
      style={{
        borderRadius: 'var(--radius-xl, 24px)',
        padding: compact ? '16px' : '22px 24px',
        background: 'var(--bg-surface-glass, rgba(22, 29, 47, 0.75))',
        border: '1.5px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: 'var(--shadow-md, 0 8px 24px rgba(0, 0, 0, 0.45))',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>♾️</span>
            <h4
              style={{
                margin: 0,
                fontSize: compact ? '13px' : '15px',
                fontWeight: 800,
                color: 'var(--color-text-primary, #f8fafc)'
              }}
            >
              {title}
            </h4>
          </div>
          {subtitle && (
            <p
              style={{
                margin: '2px 0 0',
                fontSize: '11px',
                color: 'var(--color-text-muted, #94a3b8)'
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        <span
          style={{
            fontSize: '10px',
            fontWeight: 800,
            padding: '3px 9px',
            borderRadius: 'var(--radius-full, 9999px)',
            backgroundColor: 'rgba(109, 61, 245, 0.15)',
            color: 'var(--accent-purple, #6d3df5)',
            border: '1px solid rgba(109, 61, 245, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <RotateCw size={11} className="spin-slow" />
          <span>Orbital Cycle</span>
        </span>
      </div>

      {/* Stages Pipeline */}
      <div
        className="stages-track"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))',
          gap: '8px',
          alignItems: 'stretch'
        }}
      >
        {STAGES.map((stage, idx) => {
          const isActive = activeStage === stage.id;
          const isPast = STAGES.findIndex(s => s.id === activeStage) > idx;

          return (
            <div
              key={stage.id}
              className={`stage-node ${isActive ? 'stage-active' : ''}`}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                padding: compact ? '8px 6px' : '12px 8px',
                borderRadius: 'var(--radius-md, 12px)',
                backgroundColor: isActive
                  ? `rgba(${stage.color === '#6d3df5' ? '109, 61, 245' : '124, 58, 237'}, 0.16)`
                  : 'rgba(255, 255, 255, 0.02)',
                border: isActive
                  ? `1.5px solid ${stage.color}`
                  : `1px solid ${isPast ? 'rgba(255, 255, 255, 0.12)' : 'var(--border-subtle, rgba(255, 255, 255, 0.06))'}`,
                boxShadow: isActive ? `0 0 16px ${stage.color}44` : 'none',
                transition: 'all 0.25s ease'
              }}
            >
              {/* Step Icon */}
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  backgroundColor: isActive ? stage.color : 'rgba(255, 255, 255, 0.06)',
                  color: isActive ? '#ffffff' : stage.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '6px',
                  transition: 'transform 0.2s ease',
                  transform: isActive ? 'scale(1.1)' : 'scale(1)'
                }}
              >
                {stage.icon}
              </div>

              {/* Title & Sublabel */}
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: isActive ? 800 : 700,
                  color: isActive ? 'var(--color-text-primary, #f8fafc)' : 'var(--color-text-secondary, #94a3b8)',
                  lineHeight: 1.2
                }}
              >
                {stage.label}
              </span>
              <span
                style={{
                  fontSize: '9px',
                  color: 'var(--color-text-muted, #64748b)',
                  marginTop: '2px',
                  lineHeight: 1.1
                }}
              >
                {stage.sublabel}
              </span>

              {/* Arrow Indicator on next steps if not last */}
              {idx < STAGES.length - 1 && (
                <div
                  className="stage-connector"
                  style={{
                    display: 'none', // Handled via CSS for responsive hiding
                    position: 'absolute',
                    right: '-10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                    color: 'var(--color-text-muted, #64748b)'
                  }}
                >
                  <ChevronRight size={14} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        .spin-slow {
          animation: spinSlow 12s linear infinite;
        }
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .spin-slow {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
};
