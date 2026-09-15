import React from 'react';
import type { LeaderboardEntry } from '../../types';
import { Trophy, Crown, Sparkles } from 'lucide-react';
import { activateOnKey } from '../../utils/a11y';

interface LeaderboardPodiumProps {
  entries: LeaderboardEntry[];
  onSelectUser?: (entry: LeaderboardEntry) => void;
}

export const LeaderboardPodium: React.FC<LeaderboardPodiumProps> = ({ entries, onSelectUser }) => {
  if (entries.length < 3) return null;

  const first = entries[0];
  const second = entries[1];
  const third = entries[2];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        alignItems: 'flex-end',
        gap: 'clamp(8px, 2vw, 16px)',
        padding: 'var(--space-6) var(--space-4) 0',
        background: 'linear-gradient(180deg, rgba(28, 16, 51, 0.04) 0%, rgba(109, 61, 245, 0.08) 100%)',
        borderRadius: 'var(--radius-2xl)',
        border: '1.5px solid var(--color-border)',
        marginBottom: 'var(--space-6)'
      }}
    >
      {/* ðŸ¥ˆ #2 SILVER (LEFT) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectUser?.(second)}
        onKeyDown={activateOnKey(() => onSelectUser?.(second))}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'transform 0.2s ease'
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
      >
        <div style={{ position: 'relative', marginBottom: '8px' }}>
          <img
            src={second.avatar}
            alt={second.displayName}
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid #C0C0C0',
              boxShadow: '0 6px 16px rgba(192, 192, 192, 0.35)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #E0E0E0 0%, #9E9E9E 100%)',
              color: '#1A1A1A',
              fontSize: '10px',
              fontWeight: 900,
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
              whiteSpace: 'nowrap'
            }}
          >
            ðŸ¥ˆ #2
          </div>
        </div>

        <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {second.displayName} {second.isCurrentUser && '(You)'}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
          @{second.username}
        </div>



        {/* Podium Base */}
        <div
          style={{
            width: '100%',
            height: '100px',
            background: 'linear-gradient(180deg, rgba(224, 224, 224, 0.25) 0%, rgba(158, 158, 158, 0.15) 100%)',
            border: '1.5px solid rgba(192, 192, 192, 0.4)',
            borderBottom: 'none',
            borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px'
          }}
        >
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>
            {second.primaryMetric.toLocaleString()}
          </div>
          <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
            {second.metricLabel}
          </div>
        </div>
      </div>

      {/* ðŸ¥‡ #1 GOLD CHAMPION (CENTER, ELEVATED) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectUser?.(first)}
        onKeyDown={activateOnKey(() => onSelectUser?.(first))}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          cursor: 'pointer',
          position: 'relative',
          top: '-12px',
          transition: 'transform 0.2s ease'
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
      >
        <div style={{ position: 'relative', marginBottom: '8px' }}>
          {/* Glowing Laurel / Crown */}
          <div
            style={{
              position: 'absolute',
              top: '-20px',
              left: '50%',
              transform: 'translateX(-50%)',
              color: '#FFB800',
              animation: 'bounceSubtle 2s infinite'
            }}
          >
            <Crown size={26} strokeWidth={2.5} fill="#FFB800" />
          </div>

          <img
            src={first.avatar}
            alt={first.displayName}
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '4px solid #FFB800',
              boxShadow: '0 0 28px rgba(255, 184, 0, 0.45)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '3px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #FFD700 0%, #FF8A3D 100%)',
              color: '#000000',
              fontSize: '11px',
              fontWeight: 900,
              boxShadow: '0 4px 10px rgba(255, 184, 0, 0.4)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '3px'
            }}
          >
            <Trophy size={12} fill="#000" />
            <span>#1</span>
          </div>
        </div>

        <div style={{ fontWeight: 900, fontSize: 'var(--text-base)', color: 'var(--color-text-primary)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {first.displayName} {first.isCurrentUser && '(You)'}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 700, marginBottom: '6px' }}>
          @{first.username}
        </div>



        {/* Podium Base (Tallest) */}
        <div
          style={{
            width: '100%',
            height: '135px',
            background: 'linear-gradient(180deg, rgba(255, 184, 0, 0.25) 0%, rgba(255, 138, 61, 0.15) 100%)',
            border: '2px solid rgba(255, 184, 0, 0.5)',
            borderBottom: 'none',
            borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '10px',
            boxShadow: '0 -8px 24px rgba(255, 184, 0, 0.15)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sparkles size={14} color="#FFB800" />
            <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>
              {first.primaryMetric.toLocaleString()}
            </div>
          </div>
          <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)' }}>
            {first.metricLabel}
          </div>
          {first.badge && (
            <span
              style={{
                fontSize: '9px',
                fontWeight: 800,
                marginTop: '6px',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(255, 184, 0, 0.25)',
                color: '#FF8A3D'
              }}
            >
              {first.badge}
            </span>
          )}
        </div>
      </div>

      {/* ðŸ¥‰ #3 BRONZE (RIGHT) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectUser?.(third)}
        onKeyDown={activateOnKey(() => onSelectUser?.(third))}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'transform 0.2s ease'
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
      >
        <div style={{ position: 'relative', marginBottom: '8px' }}>
          <img
            src={third.avatar}
            alt={third.displayName}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid #CD7F32',
              boxShadow: '0 6px 16px rgba(205, 127, 50, 0.35)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #D78A4D 0%, #A0522D 100%)',
              color: 'white',
              fontSize: '10px',
              fontWeight: 900,
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
              whiteSpace: 'nowrap'
            }}
          >
            ðŸ¥‰ #3
          </div>
        </div>

        <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {third.displayName} {third.isCurrentUser && '(You)'}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
          @{third.username}
        </div>



        {/* Podium Base */}
        <div
          style={{
            width: '100%',
            height: '80px',
            background: 'linear-gradient(180deg, rgba(205, 127, 50, 0.25) 0%, rgba(160, 82, 45, 0.15) 100%)',
            border: '1.5px solid rgba(205, 127, 50, 0.4)',
            borderBottom: 'none',
            borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px'
          }}
        >
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>
            {third.primaryMetric.toLocaleString()}
          </div>
          <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
            {third.metricLabel}
          </div>
        </div>
      </div>
    </div>
  );
};
