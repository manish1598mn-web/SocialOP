import React, { useState, useRef } from 'react';
import type { CosmicTrophy } from '../../types';
import { sounds } from '../../utils/soundEffects';
import { Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import { activateOnKey } from '../../utils/a11y';

interface CosmicBadgeCardProps {
  trophy: CosmicTrophy;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  isSelected?: boolean;
}

const RARITY_THEMES: Record<string, {
  border: string;
  glow: string;
  text: string;
  badgeBg: string;
  gradient: string;
  shimmer: string;
}> = {
  common: {
    border: 'var(--color-border)',
    glow: 'rgba(143, 141, 162, 0.15)',
    text: 'var(--color-text-secondary)',
    badgeBg: 'var(--color-bg)',
    gradient: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 248, 252, 0.9) 100%)',
    shimmer: 'rgba(255, 255, 255, 0.6)'
  },
  rare: {
    border: 'rgba(41, 121, 255, 0.4)',
    glow: 'rgba(41, 121, 255, 0.2)',
    text: 'var(--color-blue)',
    badgeBg: 'var(--color-blue-bg)',
    gradient: 'linear-gradient(135deg, rgba(235, 242, 255, 0.7) 0%, rgba(255, 255, 255, 0.95) 100%)',
    shimmer: 'rgba(41, 121, 255, 0.35)'
  },
  epic: {
    border: 'rgba(109, 61, 245, 0.45)',
    glow: 'rgba(109, 61, 245, 0.22)',
    text: 'var(--color-primary)',
    badgeBg: 'var(--color-primary-bg)',
    gradient: 'linear-gradient(135deg, rgba(240, 235, 254, 0.75) 0%, rgba(255, 255, 255, 0.95) 100%)',
    shimmer: 'rgba(109, 61, 245, 0.35)'
  },
  cosmic: {
    border: 'rgba(255, 184, 0, 0.55)',
    glow: 'rgba(255, 184, 0, 0.28)',
    text: '#D97706',
    badgeBg: 'var(--color-yellow-bg)',
    gradient: 'linear-gradient(135deg, rgba(255, 248, 230, 0.85) 0%, rgba(255, 255, 255, 0.95) 100%)',
    shimmer: 'rgba(255, 184, 0, 0.45)'
  }
};

const CosmicBadgeCardImpl: React.FC<CosmicBadgeCardProps> = ({
  trophy,
  onClick,
  size = 'md',
  isSelected = false
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const theme = RARITY_THEMES[trophy.rarity] || RARITY_THEMES.common;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -14;
    const rotY = ((x - centerX) / centerX) * 14;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setRotate({ x: rotX, y: rotY });
    setGlare({ x: glareX, y: glareY, opacity: 0.75 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (trophy.isUnlocked) {
      sounds.playHoloShine();
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
    setGlare({ x: 50, y: 50, opacity: 0 });
  };

  const handleClick = () => {
    if (trophy.rarity === 'cosmic') {
      sounds.playSquadFanfare();
    } else {
      sounds.playHoloShine();
    }
    if (onClick) onClick();
  };

  const isSmall = size === 'sm';
  const isLarge = size === 'lg';

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={activateOnKey(handleClick)}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: '1000px',
        cursor: 'pointer',
        userSelect: 'none'
      }}
    >
      <div
        style={{
          transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(${isHovered ? 1.025 : 1}, ${isHovered ? 1.025 : 1}, 1)`,
          transformStyle: 'preserve-3d',
          transition: rotate.x === 0 && rotate.y === 0 ? 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease, border-color 0.35s ease' : 'none',
          backgroundColor: 'var(--color-surface)',
          backgroundImage: theme.gradient,
          borderRadius: isSmall ? '16px' : '22px',
          border: `1.5px solid ${isSelected ? 'var(--color-primary)' : trophy.isUnlocked ? theme.border : 'var(--color-border)'}`,
          boxShadow: isSelected
            ? `0 0 0 2px var(--color-primary), 0 8px 24px ${theme.glow}, var(--shadow-sm)`
            : trophy.isUnlocked
              ? `0 6px 20px ${theme.glow}, var(--shadow-sm)`
              : 'var(--shadow-sm)',
          padding: isSmall ? '12px' : isLarge ? '24px' : '18px 16px',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          color: 'var(--color-text-primary)'
        }}
      >
        {/* Holographic Prismatic Diffraction Foil (Active on Unlocked Hover/Tilt) */}
        {trophy.isUnlocked && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.5) 0%, rgba(0, 255, 200, 0.25) 25%, rgba(180, 0, 255, 0.25) 50%, rgba(255, 200, 0, 0.2) 75%, transparent 100%)`,
              opacity: glare.opacity,
              transition: 'opacity 0.2s ease',
              mixBlendMode: 'screen',
              zIndex: 3
            }}
          />
        )}

        {/* Ambient Cosmic Corner Flares */}
        {trophy.isUnlocked && (
          <div
            style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: theme.glow,
              filter: 'blur(20px)',
              pointerEvents: 'none',
              opacity: isHovered ? 0.9 : 0.4,
              transition: 'opacity 0.3s ease'
            }}
          />
        )}

        {/* Top Status Header: Category & Lock Badge */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: isSmall ? '6px' : '12px',
            fontSize: '10px',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            zIndex: 4
          }}
        >
          <span
            style={{
              color: theme.text,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {trophy.rarity === 'cosmic' && <Sparkles size={11} />}
            {trophy.rarity}
          </span>

          {trophy.isUnlocked ? (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                color: 'var(--color-mint)',
                backgroundColor: 'var(--color-mint-bg)',
                border: '1px solid rgba(0, 210, 180, 0.35)',
                padding: '2px 6px',
                borderRadius: '999px',
                fontSize: '9px',
                fontWeight: 800
              }}
            >
              <CheckCircle2 size={10} /> CLAIMED
            </span>
          ) : (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                color: 'var(--color-text-muted)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                padding: '2px 6px',
                borderRadius: '999px',
                fontSize: '9px',
                fontWeight: 700
              }}
            >
              <Lock size={10} /> LOCKED
            </span>
          )}
        </div>

        {/* Central Badge Emblem with Cosmic Halo Ring */}
        <div
          style={{
            position: 'relative',
            marginBottom: isSmall ? '8px' : '14px',
            zIndex: 4
          }}
        >
          {/* Outer Pulsing Aura */}
          {trophy.isUnlocked && (
            <div
              style={{
                position: 'absolute',
                inset: '-6px',
                borderRadius: '50%',
                background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
                animation: isHovered ? 'cosmicPulse 1.8s infinite ease-in-out' : 'none'
              }}
            />
          )}

          {/* Icon Emblem Box */}
            <div
              style={{
                width: isSmall ? '52px' : isLarge ? '84px' : '68px',
                height: isSmall ? '52px' : isLarge ? '84px' : '68px',
                borderRadius: isSmall ? '14px' : '18px',
                background: trophy.isUnlocked ? trophy.holographicStyle : 'var(--color-bg)',
                border: `2px solid ${trophy.isUnlocked ? theme.border : 'var(--color-border)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: isSmall ? '26px' : isLarge ? '42px' : '34px',
                boxShadow: trophy.isUnlocked ? `0 6px 18px ${theme.glow}` : 'none',
                filter: trophy.isUnlocked ? 'none' : 'grayscale(1) opacity(0.5)',
                transition: 'transform 0.3s ease',
                transform: isHovered && trophy.isUnlocked ? 'translateZ(20px) scale(1.08)' : 'none'
              }}
            >
            {trophy.icon}
          </div>
        </div>

        {/* Badge Title */}
        <div
          style={{
            fontWeight: 900,
            fontSize: isSmall ? '13px' : '15px',
            lineHeight: 1.25,
            marginBottom: '4px',
            color: trophy.isUnlocked ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            letterSpacing: '-0.2px',
            zIndex: 4
          }}
        >
          {trophy.title}
        </div>

        {/* Rarity tier pill (real trophy data; no fabricated global percentile) */}
        <div
          style={{
            fontSize: '10px',
            fontWeight: 700,
            color: theme.text,
            backgroundColor: theme.badgeBg,
            border: `1px solid ${theme.border}`,
            padding: '2px 8px',
            borderRadius: '999px',
            marginBottom: isSmall ? '6px' : '8px',
            letterSpacing: '0.3px',
            textTransform: 'uppercase',
            zIndex: 4
          }}
        >
          {trophy.rarity}
        </div>

        {/* Criteria description (medium/large size) */}
        {!isSmall && (
          <p
            style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              margin: '0 0 10px',
              lineHeight: 1.35,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              zIndex: 4
            }}
          >
            {trophy.criteria}
          </p>
        )}

        {/* Bottom Card Footer: XP Reward & Inspect Cue */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '8px',
            borderTop: '1px solid var(--color-border)',
            marginTop: 'auto',
            fontSize: '11px',
            fontWeight: 800,
            zIndex: 4
          }}
        >
          <span style={{ color: trophy.isUnlocked ? 'var(--color-yellow)' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
            ⭐ +{trophy.xpReward} XP
          </span>

          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              color: isHovered ? theme.text : 'var(--color-text-muted)',
              transition: 'color 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '2px'
            }}
          >
            {trophy.isUnlocked ? 'Inspect 3D →' : 'Criteria →'}
          </span>
        </div>
      </div>

      <style>{`
        @keyframes cosmicPulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.18);
            opacity: 0.85;
          }
        }
      `}</style>
    </div>
  );
};

// Memoized: rendered in mapped trophy grids (profile, trophy room), so it should
// only re-render when its own props change rather than on every parent render (Phase 10).
export const CosmicBadgeCard = React.memo(CosmicBadgeCardImpl);
