import React from 'react';
import type { Challenge } from '../../types';
import { Zap, Users, Sparkles } from 'lucide-react';
import { getCategoryColor } from '../../utils/colors';

interface SharePreviewCardProps {
  challenge: Challenge;
}

/**
 * `creatorAvatar` holds an image URL for a real account (the persona SVGs in
 * utils/personaAvatars), but a single emoji for the SocialOP seed creator ('🌐').
 * Feeding that emoji to an `<img src>` rendered a broken-image icon on every
 * seed challenge's share card — which, on a fresh install, is every challenge
 * there is. The emoji is still worth showing; it just has to be text.
 */
const isImageUrl = (value?: string): boolean =>
  !!value && (/^https?:\/\//.test(value) || value.startsWith('/') || value.startsWith('data:image/'));

const AVATAR_STYLE: React.CSSProperties = {
  width: '28px',
  height: '28px',
  borderRadius: '50%',
  objectFit: 'cover',
  border: '1.5px solid rgba(255, 255, 255, 0.4)'
};

export const SharePreviewCard: React.FC<SharePreviewCardProps> = ({ challenge }) => {
  const categoryDef = getCategoryColor(challenge.category);

  return (
    <div
      style={{
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, rgba(16, 12, 36, 0.95) 0%, rgba(32, 19, 61, 0.95) 100%)',
        border: `1px solid ${categoryDef.border}`,
        boxShadow: `var(--shadow-lg), 0 0 30px ${categoryDef.glow}`,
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
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${categoryDef.color}40 0%, transparent 70%)`,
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
          <span className="badge" style={{ fontSize: '11px', fontWeight: 800, padding: '3px 9px', background: categoryDef.bg, border: `1px solid ${categoryDef.border}`, color: categoryDef.color, textTransform: 'capitalize' }}>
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
            {isImageUrl(challenge.creatorAvatar) ? (
              <img
                src={challenge.creatorAvatar}
                alt={challenge.creatorName}
                style={AVATAR_STYLE}
              />
            ) : (
              // No stock photograph stands in here. The old `||` fallback was an
              // Unsplash portrait of a real person — the same image the
              // participant avatar stacks used — shown for any creator with no
              // picture. An initial, or the creator's own emoji, claims nothing.
              <div
                aria-hidden="true"
                style={{
                  ...AVATAR_STYLE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255, 255, 255, 0.15)',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: 'white'
                }}
              >
                {challenge.creatorAvatar || challenge.creatorName.charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ fontSize: '11px' }}>
              <div style={{ fontWeight: 800, color: 'white' }}>{challenge.creatorName}</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.65)' }}>{challenge.creatorHandle}</div>
            </div>
          </div>

          {/* Only rendered once someone has actually accepted. `acceptedCount` is a
              local counter with no server behind it (§0.2), so it is 0 on every
              challenge until you accept one yourself — which made "0 Orbiters" the
              string on every share, and "1 Orbiters" the string afterwards. A share
              card is the growth loop, so an empty social-proof badge is worse than
              no badge: it advertises that nobody is here. */}
          {challenge.acceptedCount > 0 && (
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
              <span>
                {challenge.acceptedCount.toLocaleString()}{' '}
                {challenge.acceptedCount === 1 ? 'Orbiter' : 'Orbiters'}
              </span>
            </div>
          )}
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
        <span>socialop.app • Tap to enter orbit</span>
        <span style={{ color: 'var(--accent-purple)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Sparkles size={11} color="var(--accent-purple)" /> +{challenge.difficulty === 'hard' ? 150 : challenge.difficulty === 'medium' ? 100 : 50} Bounty XP
        </span>
      </div>
    </div>
  );
};
