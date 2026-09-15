import React from 'react';
import type { Challenge } from '../../types';
import { Zap, Users, Sparkles } from 'lucide-react';

interface SharePreviewCardProps {
  challenge: Challenge;
}

export const SharePreviewCard: React.FC<SharePreviewCardProps> = ({ challenge }) => {
  return (
    <div
      style={{
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, #100C24 0%, #20133D 100%)',
        border: '1.5px solid rgba(109, 61, 245, 0.4)',
        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
        overflow: 'hidden',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
    >
      {/* Ambient background glow */}
      <div
        style={{
          position: 'absolute',
          top: '-30px',
          right: '-30px',
          width: '160px',
          height: '160px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.4) 0%, transparent 70%)',
          filter: 'blur(30px)',
          pointerEvents: 'none'
        }}
      />

      {/* Card Header: Brand Watermark + Platform Badge */}
      <div
        style={{
          padding: '14px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-pink))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <Zap size={14} fill="white" color="white" />
          </div>
          <span style={{ fontSize: '13px', fontWeight: 900, letterSpacing: '-0.02em' }}>
            SOCIALOP CHALLENGE
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className="badge" style={{ fontSize: '11px', fontWeight: 800, padding: '3px 8px', background: 'rgba(255, 255, 255, 0.2)', color: 'white', textTransform: 'capitalize' }}>
            #{challenge.category}
          </span>
        </div>
      </div>

      {/* Card Body: Title + Creator */}
      <div
        style={{
          padding: '18px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          zIndex: 2
        }}
      >
        <h4
          style={{
            fontSize: '1.25rem',
            fontWeight: 900,
            lineHeight: 1.3,
            margin: 0,
            textShadow: '0 2px 10px rgba(0,0,0,0.5)'
          }}
        >
          "{challenge.title}"
        </h4>

        {/* Creator & Social Stats Pill */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img
              src={challenge.creatorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80'}
              alt={challenge.creatorName}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1.5px solid rgba(255, 255, 255, 0.4)'
              }}
            />
            <div style={{ fontSize: '11px' }}>
              <div style={{ fontWeight: 800, color: 'white' }}>{challenge.creatorName}</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.65)' }}>{challenge.creatorHandle}</div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '11px',
              fontWeight: 800,
              padding: '3px 9px',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(8px)',
              color: 'var(--color-mint)'
            }}
          >
            <Users size={12} />
            <span>{challenge.acceptedCount.toLocaleString()} Orbiters</span>
          </div>
        </div>
      </div>

      {/* Footer link bar */}
      <div
        style={{
          padding: '8px 16px',
          background: 'rgba(0, 0, 0, 0.4)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '10px',
          color: 'rgba(255, 255, 255, 0.6)'
        }}
      >
        <span>socialop.app â€¢ Tap to enter orbit</span>
        <span style={{ color: 'var(--color-pink)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '3px' }}>
          <Sparkles size={11} /> +10 Social XP
        </span>
      </div>
    </div>
  );
};
