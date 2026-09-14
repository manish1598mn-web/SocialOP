import React from 'react';
import { Swords, Flame, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../common/Button';

interface DuelBannerProps {
  onDismiss?: () => void;
  compact?: boolean;
}

export const DuelBanner: React.FC<DuelBannerProps> = ({ onDismiss, compact = false }) => {
  const { navigateTo } = useApp();

  if (compact) {
    return (
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(236, 72, 153, 0.15) 100%)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-3) var(--space-4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-primary), #ec4899)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Swords size={16} />
          </div>
          <div>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
              Head-to-Head Duels
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginLeft: '8px' }}>
              Challenge a friend or vote in live community battles!
            </span>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => navigateTo('duels')}
          icon={<ArrowRight size={14} />}
        >
          View Arena
        </Button>
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #311042 50%, #0f172a 100%)',
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-5) var(--space-6)',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 12px 36px rgba(99, 102, 241, 0.25)',
        marginBottom: 'var(--space-6)',
        border: '1px solid rgba(255, 255, 255, 0.12)'
      }}
    >
      {/* Decorative ambient glows */}
      <div
        style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.35) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-30px',
          left: '20%',
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div style={{ maxWidth: '580px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(8px)', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '10px', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
            <Flame size={14} color="#f59e0b" />
            <span>NEW FEATURE: HEAD-TO-HEAD SHOWDOWNS</span>
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, lineHeight: 1.25, marginBottom: '8px', letterSpacing: '-0.3px' }}>
            Duel Any Friend on Any Universal Challenge
          </h2>

          <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.45, margin: 0 }}>
            Generate a private duel link, both post your proofs, and let the global community judge the champion. Win double XP and climb the battle ranks!
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigateTo('duels')}
            icon={<Swords size={16} />}
            style={{
              background: 'linear-gradient(135deg, #6366f1, #ec4899)',
              border: 'none',
              boxShadow: '0 4px 15px rgba(236, 72, 153, 0.4)'
            }}
          >
            Enter Duel Arena
          </Button>

          {onDismiss && (
            <button
              onClick={onDismiss}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.5)',
                cursor: 'pointer',
                fontSize: '0.8rem',
                padding: '8px'
              }}
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
