import React, { useState } from 'react';
import type { Challenge, DumpFeedbackReason } from '../../types';
import { ParticipationStats } from './ParticipationStats';
import { SocialGravityBadge } from './SocialGravityBadge';
import { Button } from '../common/Button';
import { Check, Share2, Trash2 } from 'lucide-react';
import { ShareModal } from '../common/ShareModal';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { activateOnKey } from '../../utils/a11y';
import { getCategoryColor } from '../../utils/colors';

interface ChallengeCardProps {
  challenge: Challenge;
  onAccept?: (challengeId: string) => void;
  onDump?: (challengeId: string, reason?: DumpFeedbackReason) => void;
  showAccept?: boolean;
  showDump?: boolean;
  rank?: number;
  matchBadge?: string;
  matchReason?: string;
}

const ChallengeCardImpl: React.FC<ChallengeCardProps> = ({
  challenge,
  onAccept,
  onDump,
  showAccept = true,
  showDump = true,
  rank,
  matchBadge,
  matchReason
}) => {
  const { navigateTo, acceptChallenge, dumpChallenge } = useApp();
  const { showToast } = useToast();
  const [showShare, setShowShare] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const [isDumping, setIsDumping] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const categoryColor = getCategoryColor(challenge.category);

  const handleCardClick = () => {
    if (isDumping) return;
    navigateTo('challenge-detail', challenge.id);
  };

  const handleAcceptClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAccepting || isAccepted) return;
    setIsAccepting(true);

    if (onAccept) {
      onAccept(challenge.id);
      setIsAccepted(true);
      setIsAccepting(false);
    } else {
      const ok = await acceptChallenge(challenge.id);
      if (ok) {
        setIsAccepted(true);
        setIsAccepting(false);
        showToast('Challenge added to your orbit!', 'success', {
          action: {
            label: 'Start Mission',
            onClick: () => navigateTo('active')
          }
        });
        setTimeout(() => {
          navigateTo('active');
        }, 350);
      } else {
        setIsAccepting(false);
      }
    }
  };

  const handleDumpClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDumping) return;
    setIsDumping(true);

    setTimeout(() => {
      if (onDump) {
        onDump(challenge.id, 'Not interesting');
      } else {
        dumpChallenge(challenge.id, 'Not interesting');
      }
    }, 220);
  };

  return (
    <>
      <div
        className="card"
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={activateOnKey(handleCardClick)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          padding: 'var(--space-5)',
          borderRadius: 'var(--radius-xl)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          cursor: 'pointer',
          height: '100%',
          background: isAccepted
            ? 'linear-gradient(180deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.04) 100%)'
            : 'var(--bg-surface-elevated)',
          border: isAccepted
            ? '1.5px solid var(--accent-green)'
            : isHovered
            ? `1.5px solid ${categoryColor.color}`
            : rank === 1
            ? '1.5px solid var(--accent-purple)'
            : '1px solid var(--border-subtle)',
          boxShadow: isAccepted
            ? '0 0 25px rgba(16, 185, 129, 0.25)'
            : isHovered
            ? `var(--shadow-lg), 0 0 20px ${categoryColor.glow}`
            : 'var(--shadow-card)',
          transform: isDumping
            ? 'translateX(-100px) rotate(-6deg) scale(0.92)'
            : isAccepted
            ? 'scale(1.02)'
            : isHovered
            ? 'translateY(-4px) scale(1.015)'
            : 'translateY(0)',
          opacity: isDumping ? 0 : 1,
          transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Phase 13: Top Category Accent Glow Strip */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2.5px',
            background: `linear-gradient(90deg, transparent 0%, ${categoryColor.color} 50%, transparent 100%)`,
            opacity: isHovered ? 1 : 0.65,
            transition: 'opacity 0.2s ease'
          }}
        />
        <div>
          {/* Personalized Match Badge Row */}
          {matchBadge && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: '4px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  background: 'rgba(0, 255, 163, 0.12)',
                  color: 'var(--color-text-primary)',
                  border: '1px solid rgba(0, 255, 163, 0.35)',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span style={{ color: 'var(--color-accent-neon)' }}>●</span>
                <span>{matchBadge}</span>
              </span>
              {matchReason && (
                <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                  {matchReason}
                </span>
              )}
            </div>
          )}

          {/* Rank Badge — the card's position in the ordering the user chose. This
              used to read "#N Trending", which labelled a sort position as a
              trending rank: card #47 under the "Newest" sort announced itself as
              the 47th most trending challenge. */}
          {rank !== undefined && !matchBadge && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-full)',
                  background: rank === 1
                    ? 'linear-gradient(135deg, #FFB800 0%, #FF8A3D 100%)'
                    : rank === 2
                    ? 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)'
                    : rank === 3
                    ? 'linear-gradient(135deg, #FF8A3D 0%, #FF4D8D 100%)'
                    : 'var(--color-bg)',
                  color: rank <= 3 ? 'white' : 'var(--color-text-secondary)',
                  border: rank > 3 ? '1px solid var(--color-border)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {rank <= 3 ? '🔥' : '⚡'} #{rank}
              </span>
            </div>
          )}

          {/* Header Row: Category & Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span className="badge" style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', background: 'var(--color-bg)', color: 'var(--color-primary-light)', textTransform: 'capitalize' }}>
                #{challenge.category}
              </span>
              <SocialGravityBadge
                acceptedCount={challenge.acceptedCount}
                completedCount={challenge.completedCount}
                isTrending={challenge.isTrending}
                size="sm"
              />
            </div>
            
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <button
                onClick={e => {
                  e.stopPropagation();
                  setShowShare(true);
                }}
                className="btn-icon btn-ghost"
                style={{ width: '30px', height: '30px', borderRadius: '50%' }}
                title="Share"
              >
                <Share2 size={14} />
              </button>
            </div>
          </div>

          {/* Title */}
          <h3
            className="text-h3"
            style={{
              fontSize: '1.05rem',
              fontWeight: 700,
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-2)',
              lineHeight: 1.35
            }}
          >
            {challenge.title}
          </h3>

          {/* Short description */}
          <p
            className="text-body-sm"
            style={{
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-4)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {challenge.description}
          </p>
        </div>

        {/* Footer & Actions */}
        <div>
          <div style={{ marginBottom: 'var(--space-3)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <ParticipationStats
              activeCount={challenge.activeCount}
              size="sm"
            />
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--accent-gold)' }}>
              {challenge.difficulty === 'hard' ? '+150 XP' : challenge.difficulty === 'medium' ? '+100 XP' : '+50 XP'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {showAccept && (
              <Button
                variant="primary"
                size="sm"
                fullWidth
                disabled={isAccepted || isAccepting}
                onClick={handleAcceptClick}
                icon={<Check size={16} />}
                style={
                  isAccepted
                    ? {
                        background: 'var(--accent-green)',
                        color: '#ffffff',
                        boxShadow: '0 0 16px rgba(16, 185, 129, 0.4)',
                        animation: 'cardAcceptSuccess 0.4s ease'
                      }
                    : undefined
                }
              >
                {isAccepted ? '✓ In Your Orbit' : isAccepting ? 'Accepting...' : 'Accept Challenge'}
              </Button>
            )}

            {showDump && (
              <button
                type="button"
                onClick={handleDumpClick}
                className="btn-icon btn-ghost"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
                title="Pass / Dump challenge"
                aria-label="Pass / Dump challenge"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>
      </div>

      <ShareModal challenge={challenge} isOpen={showShare} onClose={() => setShowShare(false)} />
    </>
  );
};

// Memoized: rendered in mapped challenge grids/carousels, so it should only
// re-render when its own props change rather than on every parent render (Phase 10).
export const ChallengeCard = React.memo(ChallengeCardImpl);
