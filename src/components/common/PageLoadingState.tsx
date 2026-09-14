import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { OrbitLogo } from './OrbitLogo';

export interface PageLoadingStateProps {
  title?: string;
  subtitle?: string;
  fullPage?: boolean;
  showTips?: boolean;
}

const COSMIC_TIPS = [
  '⚡ Submitting verified video proofs levels up your creator multiplier faster.',
  '🔥 7-day streaks unlock the Streak Freeze protection for your rank.',
  '🎯 Creator Lab tracks your challenge velocity across TikTok, Instagram, and YouTube.',
  '🏆 Unlocking Trophies permanently boosts your global leaderboard standing.',
  '💎 Community members can award Creator Credits to high-performing missions.',
  '🌐 SocialOP automatically detects platform metadata when you paste public URLs.'
];

export const PageLoadingState: React.FC<PageLoadingStateProps> = ({
  title = 'Syncing Orbit...',
  subtitle = 'Fetching the latest missions, proofs, and network activity',
  fullPage = true,
  showTips = true
}) => {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (!showTips) return;
    const interval = setInterval(() => {
      setTipIndex(prev => (prev + 1) % COSMIC_TIPS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [showTips]);

  const containerStyle: React.CSSProperties = fullPage
    ? {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-6)'
      }
    : {
        width: '100%',
        minHeight: '340px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-8) var(--space-4)',
        textAlign: 'center'
      };

  return (
    <div style={containerStyle} className="anim-slide-in">
      {/* Cosmic Spinner with Pulsing Center */}
      <div
        style={{
          position: 'relative',
          width: '84px',
          height: '84px',
          marginBottom: 'var(--space-6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {/* Conic Gradient Spinner Ring */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, #6C3DF5, #00F0FF, #FF4B8D, #6C3DF5)',
            animation: 'spin 1.4s linear infinite',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), black 0)',
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), black 0)'
          }}
        />

        {/* Outer Glow Halo */}
        <div
          style={{
            position: 'absolute',
            inset: '-6px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(108, 61, 245, 0.25) 0%, transparent 70%)',
            animation: 'pulseSlow 2s ease-in-out infinite'
          }}
        />

        {/* Center Logo with Pulse */}
        <div className="anim-pulse" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <OrbitLogo size={36} showText={false} />
        </div>
      </div>

      {/* Heading */}
      <h3
        className="text-h3"
        style={{
          margin: '0 0 var(--space-2) 0',
          fontWeight: 800,
          color: 'var(--color-text-primary)',
          fontSize: '1.25rem',
          letterSpacing: '-0.02em'
        }}
      >
        {title}
      </h3>

      {/* Subtitle */}
      {subtitle && (
        <p
          className="text-body-sm"
          style={{
            margin: '0 0 var(--space-6) 0',
            color: 'var(--color-text-secondary)',
            maxWidth: '360px',
            lineHeight: 1.5,
            textAlign: 'center'
          }}
        >
          {subtitle}
        </p>
      )}

      {/* Rotating Cosmic Tips */}
      {showTips && (
        <div
          className="glass-panel anim-slide-in"
          key={tipIndex}
          style={{
            padding: '10px 18px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(108, 61, 245, 0.2)',
            background: 'rgba(108, 61, 245, 0.04)',
            maxWidth: '460px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 10px rgba(108, 61, 245, 0.06)'
          }}
        >
          <Sparkles size={14} color="var(--color-primary)" style={{ flexShrink: 0 }} />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--color-text-primary)',
              lineHeight: 1.4
            }}
          >
            {COSMIC_TIPS[tipIndex]}
          </span>
        </div>
      )}
    </div>
  );
};
