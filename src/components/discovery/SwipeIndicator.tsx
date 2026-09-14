import React, { useState, useEffect } from 'react';
import { ChevronUp, X, Sparkles, Keyboard } from 'lucide-react';

interface SwipeIndicatorProps {
  swipeCount?: number;
}

export const SwipeIndicator: React.FC<SwipeIndicatorProps> = ({ swipeCount = 0 }) => {
  const [visible, setVisible] = useState(() => {
    try {
      return (localStorage.getItem('socialop_discovery_hint_dismissed') || localStorage.getItem('chally_discovery_hint_dismissed')) !== 'true';
    } catch {
      return true;
    }
  });

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem('socialop_discovery_hint_dismissed', 'true');
    } catch {}
  };

  // Auto-dismiss after user performs 2 swipes
  useEffect(() => {
    if (swipeCount >= 2 && visible) {
      handleDismiss();
    }
  }, [swipeCount, visible]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '88px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 40,
        width: 'calc(100% - 32px)',
        maxWidth: '380px',
        pointerEvents: 'auto'
      }}
    >
      <div
        style={{
          background: 'rgba(15, 12, 34, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: 'var(--radius-xl)',
          padding: '12px 16px',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45), 0 0 20px rgba(108, 61, 245, 0.3)',
          color: 'white',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          animation: 'cardSlideIn 0.3s ease-out'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-pink))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Sparkles size={13} color="white" />
            </div>
            <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.04em' }}>
              HOW TO BROWSE FEED
            </span>
          </div>

          <button
            onClick={handleDismiss}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.6)',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.15s'
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'white')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)')}
            aria-label="Dismiss guide"
          >
            <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255, 255, 255, 0.85)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ animation: 'bounceSubtle 1.2s infinite' }}>
              <ChevronUp size={16} color="var(--color-secondary)" />
            </div>
            <span><strong>Swipe Up</strong> for next challenge</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.85 }}>
            <Keyboard size={13} />
            <span>↑ / ↓ or Drag</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '4px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            fontSize: '10px',
            color: 'rgba(255, 255, 255, 0.7)'
          }}
        >
          <span>← Swipe Left = Dump</span>
          <span style={{ color: 'var(--color-secondary)', fontWeight: 700 }}>Swipe Right = Accept →</span>
        </div>
      </div>
    </div>
  );
};
