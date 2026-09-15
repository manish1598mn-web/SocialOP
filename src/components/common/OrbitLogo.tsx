import React from 'react';
import { activateOnKey } from '../../utils/a11y';

interface OrbitLogoProps {
  size?: number;
  showText?: boolean;
  textSize?: string;
  onClick?: () => void;
  className?: string;
}

export const OrbitLogo: React.FC<OrbitLogoProps> = ({
  size = 36,
  showText = true,
  textSize = '1.35rem',
  onClick,
  className = ''
}) => {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? activateOnKey(onClick) : undefined}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none'
      }}
    >
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-orbit-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-orbit)',
          flexShrink: 0,
          position: 'relative'
        }}
      >
        <svg
          width={Math.round(size * 0.62)}
          height={Math.round(size * 0.62)}
          viewBox="0 0 24 24"
          fill="none"
        >
          {/* Orbital path / ellipse */}
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="4.5"
            stroke="white"
            strokeWidth="1.8"
            strokeDasharray="26 3"
            transform="rotate(-28 12 12)"
          />
          {/* Core planet */}
          <circle cx="12" cy="12" r="3.5" fill="white" />
          {/* Orbiting celestial satellite with neon accent */}
          <circle cx="19.2" cy="8.2" r="1.8" fill="var(--color-accent-neon)" />
        </svg>
      </div>

      {showText && (
        <span
          style={{
            fontSize: textSize,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #3B1CB8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          SocialOP
        </span>
      )}
    </div>
  );
};
