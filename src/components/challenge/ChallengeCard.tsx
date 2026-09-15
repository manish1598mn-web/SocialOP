import React, { useState } from 'react';
import type { Challenge } from '../../types';
import { ParticipationStats } from './ParticipationStats';
import { Button } from '../common/Button';
import { Check, Share2, TrendingUp } from 'lucide-react';
import { ShareModal } from '../common/ShareModal';
import { useApp } from '../../context/AppContext';
import { activateOnKey } from '../../utils/a11y';

interface ChallengeCardProps {
  challenge: Challenge;
  onAccept?: (challengeId: string) => void;
  showAccept?: boolean;
  rank?: number;
  dailyVelocity?: number;
  matchBadge?: string;
  matchReason?: string;
}

const ChallengeCardImpl: React.FC<ChallengeCardProps> = ({
  challenge,
  onAccept,
  showAccept = true,
  rank,
  dailyVelocity,
  matchBadge,
  matchReason
}) => {
  const { navigateTo, acceptChallenge } = useApp();
  const [showShare, setShowShare] = useState(false);

  const handleCardClick = () => {
    navigateTo('challenge-detail', challenge.id);
  };

  const handleAcceptClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAccept) {
      onAccept(challenge.id);
    } else {
      const ok = await acceptChallenge(challenge.id);
      if (ok) {
        navigateTo('active');
      }
    }
  };

  return (
    <>
      <div
        className="card"
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={activateOnKey(handleCardClick)}
        style={{
          padding: 'var(--space-5)',
          borderRadius: 'var(--radius-xl)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          cursor: 'pointer',
          height: '100%',
          background: 'var(--color-surface)',
          border: rank === 1 ? '1.5px solid var(--color-primary)' : '1.5px solid var(--color-border)',
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.borderColor = 'var(--color-primary-light)';
          e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.borderColor = rank === 1 ? 'var(--color-primary)' : 'var(--color-border)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        }}
      >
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

          {/* Rank Badge / Velocity Row */}
          {(rank !== undefined || dailyVelocity !== undefined) && !matchBadge && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
              {rank !== undefined && (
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
                  {rank <= 3 ? '🔥' : '⚡'} #{rank} Trending
                </span>
              )}

              {dailyVelocity !== undefined && (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--color-success)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px'
                  }}
                >
                  <TrendingUp size={12} />
                  +{dailyVelocity} today
                </span>
              )}
            </div>
          )}

          {/* Header Row: Category & Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span className="badge" style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', background: 'var(--color-bg)', color: 'var(--color-primary)', textTransform: 'capitalize' }}>
                #{challenge.category}
              </span>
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
          <div style={{ marginBottom: 'var(--space-3)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
            <ParticipationStats
              activeCount={challenge.activeCount}
              size="sm"
            />
          </div>

          {showAccept && (
            <Button
              variant="primary"
              size="sm"
              fullWidth
              onClick={handleAcceptClick}
              icon={<Check size={16} />}
            >
              Accept Challenge
            </Button>
          )}
        </div>
      </div>

      <ShareModal challenge={challenge} isOpen={showShare} onClose={() => setShowShare(false)} />
    </>
  );
};

// Memoized: rendered in mapped challenge grids/carousels, so it should only
// re-render when its own props change rather than on every parent render (Phase 10).
export const ChallengeCard = React.memo(ChallengeCardImpl);
