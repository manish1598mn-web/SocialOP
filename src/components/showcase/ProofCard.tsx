import React, { useState } from 'react';
import type { CommunityProof } from '../../types';
import { ExternalLink, Flame, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/formatTime';
import { activateOnKey } from '../../utils/a11y';

interface ProofCardProps {
  proof: CommunityProof;
  onReact?: (proofId: string, type: 'like' | 'fire') => void;
  showChallengeLink?: boolean;
  onClick?: () => void;
}

const ProofCardImpl: React.FC<ProofCardProps> = ({
  proof,
  onReact,
  showChallengeLink = true,
  onClick
}) => {
  const { navigateTo } = useApp();
  const [hasFired, setHasFired] = useState(proof.hasFired || false);
  const [fireCount, setFireCount] = useState(proof.fireCount);

  const handleFire = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasFired) {
      setFireCount(prev => Math.max(0, prev - 1));
      setHasFired(false);
    } else {
      setFireCount(prev => prev + 1);
      setHasFired(true);
    }
    if (onReact) onReact(proof.id, 'fire');
  };

  return (
    <div
      className="card"
      style={{
        padding: '0',
        borderRadius: 'var(--radius-2xl)',
        background: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = 'var(--color-primary-light)';
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      }}
    >
      {/* Media Preview Header */}
      {proof.mediaPreviewUrl && (
        <div 
          onClick={onClick}
          role={onClick ? 'button' : undefined}
          tabIndex={onClick ? 0 : undefined}
          onKeyDown={onClick ? activateOnKey(onClick) : undefined}
          style={{ 
            position: 'relative', 
            width: '100%', 
            height: '180px', 
            overflow: 'hidden', 
            backgroundColor: '#1C1033',
            cursor: onClick ? 'pointer' : 'default'
          }}
        >
          <img
            src={proof.mediaPreviewUrl}
            alt={proof.challengeTitle}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />

          {onClick && (
            <div
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(15, 14, 23, 0.75)',
                color: '#FFFFFF',
                fontSize: '10px',
                fontWeight: 800,
                backdropFilter: 'blur(6px)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
              }}
            >
              <span>▶</span>
              <span>Watch Reel</span>
            </div>
          )}

          {/* The badge is a claim, so it is only made when something verified this
              submission. It used to be unconditional — which meant it was a latent
              `VERIFIED (0%)` on every proof, invisible only because no proof in this
              build has a media preview to render it. `isVerified` is now populated
              from the actual outcome (`challengeService.completeChallenge`), and the
              only writer of `true` is the cloud path, where `verify-proof` really
              fetched the post and scored it 60–90. `Math.round` because an older
              stored record could carry a fraction. */}
          {proof.isVerified && (
            <div
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(16, 185, 129, 0.9)',
                color: 'white',
                fontSize: '10px',
                fontWeight: 800,
                backdropFilter: 'blur(4px)'
              }}
            >
              <ShieldCheck size={12} />
              <span>VERIFIED ({Math.round(proof.confidenceScore)}%)</span>
            </div>
          )}
        </div>
      )}

      {/* Body Content */}
      <div style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {/* Author Details Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src={proof.authorAvatar}
              alt={proof.authorName}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--color-primary-bg)'
              }}
            />
            <div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                {proof.authorName}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                {proof.authorHandle} • {formatRelativeTime(proof.timestamp)}
              </div>
            </div>
          </div>
        </div>

        {/* Challenge Link Snippet */}
        {showChallengeLink && (
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigateTo('challenge-detail', proof.challengeId)}
            onKeyDown={activateOnKey(() => navigateTo('challenge-detail', proof.challengeId))}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              cursor: 'pointer',
              fontSize: 'var(--text-xs)',
              fontWeight: 700,
              color: 'var(--color-primary)',
              lineHeight: 1.3
            }}
            title="View this challenge"
          >
            🎯 {proof.challengeTitle}
          </div>
        )}

        {/* Caption */}
        {proof.caption && (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.4, margin: '2px 0' }}>
            {proof.caption}
          </p>
        )}

        {/* Actions & Reactions Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 'var(--space-3)',
            borderTop: '1px solid var(--color-border)',
            marginTop: 'var(--space-1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Fire Button (Unified Community Hype) */}
            <button
              onClick={handleFire}
              className="btn btn-ghost btn-sm"
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: hasFired ? 'var(--color-orange-bg)' : 'rgba(255, 138, 61, 0.08)',
                color: hasFired ? 'var(--color-orange)' : 'var(--color-text-secondary)',
                fontWeight: 800,
                fontSize: '11px',
                gap: '5px',
                border: hasFired ? '1px solid var(--color-orange)' : '1px solid rgba(255, 138, 61, 0.25)',
                transition: 'all 0.15s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={e => {
                if (!hasFired) {
                  e.currentTarget.style.backgroundColor = 'var(--color-orange-bg)';
                  e.currentTarget.style.borderColor = 'var(--color-orange)';
                  e.currentTarget.style.color = 'var(--color-orange)';
                }
              }}
              onMouseLeave={e => {
                if (!hasFired) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 138, 61, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(255, 138, 61, 0.25)';
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }
              }}
              title={hasFired ? 'Remove Fire' : 'Hype this proof 🔥'}
            >
              <Flame
                size={14}
                color="var(--color-orange)"
                fill={hasFired ? 'var(--color-orange)' : 'none'}
              />
              <span>{fireCount}</span>
            </button>

            {/* The story trigger used to live only on the media preview, which no
                proof in this build has — so clicking a card did nothing and the
                reel was reachable only from the feed's "Watch Stories" button. A
                button in the actions row rather than a click handler on the whole
                card: the card already contains two interactive children (the fire
                button and the challenge link), and nesting controls inside a
                clickable card is how they end up swallowing each other's clicks. */}
            {onClick && !proof.mediaPreviewUrl && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onClick();
                }}
                className="btn btn-ghost btn-sm"
                style={{
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  fontWeight: 800,
                  fontSize: '11px',
                  gap: '5px',
                  border: '1px solid var(--color-border)',
                  cursor: 'pointer'
                }}
                title="Open this proof in the story reel"
              >
                <span>▶</span>
                <span>Watch Story</span>
              </button>
            )}
          </div>

          {/* External Social URL link */}
          <a
            href={proof.submittedUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="btn btn-ghost btn-sm"
            style={{
              padding: '5px 10px',
              fontSize: '11px',
              gap: '4px',
              color: 'var(--color-text-muted)',
              borderRadius: 'var(--radius-full)'
            }}
          >
            <span>View Post</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>
    </div>
  );
};

// Memoized: rendered in mapped feed lists, so it should only re-render when its
// own props change rather than on every parent render (Phase 10).
export const ProofCard = React.memo(ProofCardImpl);
