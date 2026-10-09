import React from 'react';
import type { User, CreatorTierInfo } from '../../types';
import { Plus, Share2, Sparkles, TrendingUp, Eye } from 'lucide-react';
import { Button } from '../common/Button';
import { DEFAULT_PERSONA_AVATAR } from '../../utils/personaAvatars';

interface CreatorDashboardHeaderProps {
  user: User;
  tierInfo: CreatorTierInfo;
  totalReach: number;
  /**
   * Title of the challenge the Share button will share. Required for the button to
   * appear at all: the handler used to run with `myChallenges[0]` and an empty list
   * meant `undefined`, so the button either shared something the user had not chosen or
   * navigated away from the page under a "Share Profile" label (§8.3).
   */
  shareTargetTitle?: string;
  onCreateClick: () => void;
  onShareClick: () => void;
}

export const CreatorDashboardHeader: React.FC<CreatorDashboardHeaderProps> = ({
  user,
  tierInfo,
  totalReach,
  shareTargetTitle,
  onCreateClick,
  onShareClick
}) => {
  // "Creator since Aug 2026" was a hardcoded string — the same month for every account,
  // including one created this minute (§8.2). The earliest real `linkedAt` is a timestamp
  // written when the account was created, so dating the account from it is honest. A guest
  // has `loginMethods: []`, so the clause is omitted rather than invented.
  const firstLinkedAt = (user.loginMethods ?? [])
    .map(method => Date.parse(method.linkedAt))
    .filter(timestamp => Number.isFinite(timestamp))
    .sort((a, b) => a - b)[0];
  const creatorSince = firstLinkedAt === undefined
    ? null
    : new Date(firstLinkedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <div
      className="card"
      style={{
        padding: 'clamp(20px, 4vw, 32px)',
        borderRadius: 'var(--radius-2xl)',
        background: 'linear-gradient(135deg, rgba(15, 12, 34, 0.95) 0%, rgba(26, 16, 51, 0.95) 100%)',
        border: '1.5px solid rgba(109, 61, 245, 0.35)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35), 0 0 30px rgba(109, 61, 245, 0.2)',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background Decorative Mesh Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-40%',
          right: '-10%',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(109, 61, 245, 0.4) 0%, transparent 70%)',
          filter: 'blur(40px)',
          pointerEvents: 'none'
        }}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          zIndex: 2
        }}
      >
        {/* Left: Avatar + Identity + Tier */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <img
              src={user.avatar || DEFAULT_PERSONA_AVATAR}
              alt={user.displayName}
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: `3px solid ${tierInfo.color}`,
                boxShadow: `0 0 20px ${tierInfo.color}60`
              }}
            />
            <span
              style={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'var(--color-surface)',
                border: `2px solid ${tierInfo.color}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.4)'
              }}
              title={tierInfo.label}
            >
              {tierInfo.badgeEmoji}
            </span>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h1
                style={{
                  fontSize: 'clamp(1.3rem, 3vw, 1.85rem)',
                  fontWeight: 900,
                  letterSpacing: '-0.02em',
                  margin: 0,
                  color: 'white'
                }}
              >
                {user.displayName}
              </h1>

              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: `${tierInfo.color}25`,
                  border: `1px solid ${tierInfo.color}60`,
                  color: tierInfo.color,
                  fontSize: '11px',
                  fontWeight: 900,
                  letterSpacing: '0.04em',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span>{tierInfo.badgeEmoji}</span>
                <span>{tierInfo.label.toUpperCase()}</span>
              </span>
            </div>

            <div style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.7)', marginTop: '4px' }}>
              @{user.username}{creatorSince ? ` • Creator since ${creatorSince}` : ''}
            </div>
          </div>
        </div>

        {/* Right: Quick Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Label said "Share Profile"; the handler shared a challenge. It now says which
              one, and is absent entirely when the creator has nothing to share. */}
          {shareTargetTitle && (
            <Button
              variant="ghost"
              size="md"
              onClick={onShareClick}
              icon={<Share2 size={16} />}
              title={`Share "${shareTargetTitle}"`}
              style={{
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(255, 255, 255, 0.08)'
              }}
            >
              Share Latest Challenge
            </Button>
          )}

          <Button
            variant="accent-pink"
            size="md"
            onClick={onCreateClick}
            icon={<Plus size={18} strokeWidth={3} />}
          >
            Create Challenge
          </Button>
        </div>
      </div>

      {/* Highlights Bar: Reach & Score */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px',
          paddingTop: '16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.12)',
          zIndex: 2
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(59, 130, 246, 0.2)',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#60A5FA'
            }}
          >
            <Eye size={20} />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.65)', fontWeight: 700, textTransform: 'uppercase' }}>
              TOTAL AUDIENCE REACH
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white' }}>
              {totalReach.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.2)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34D399'
            }}
          >
            <TrendingUp size={20} />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.65)', fontWeight: 700, textTransform: 'uppercase' }}>
              CREATOR SCORE
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white' }}>
              {user.creatorScore}/100 <span style={{ fontSize: '12px', fontWeight: 600, color: tierInfo.color }}>✦ {tierInfo.badgeEmoji} {tierInfo.label}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(236, 72, 153, 0.2)',
              border: '1px solid rgba(236, 72, 153, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#F472B6'
            }}
          >
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.65)', fontWeight: 700, textTransform: 'uppercase' }}>
              CREATOR CREDITS
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white' }}>
              {user.creatorCredits} Available <span style={{ fontSize: '12px', fontWeight: 600, color: '#A78BFA' }}>Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
