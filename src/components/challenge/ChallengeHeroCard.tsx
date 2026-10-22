import React, { useState, useRef, useCallback } from 'react';
import type { Challenge, DumpFeedbackReason } from '../../types';
import { ParticipationStats } from './ParticipationStats';
import { SocialGravityBadge } from './SocialGravityBadge';
import { PlatformBadge } from './PlatformBadge';
import { Button } from '../common/Button';
import { MoreVertical, Share2, ShieldAlert, Check, RotateCcw, Sparkles, ExternalLink, Zap, Clock } from 'lucide-react';
import { ShareModal } from '../common/ShareModal';
import { ReportModal } from '../safety/ReportModal';
import { useApp } from '../../context/AppContext';

interface ChallengeHeroCardProps {
  challenge: Challenge;
  onAccept: (challengeId: string) => Promise<void>;
  onDump: (challengeId: string, reason?: DumpFeedbackReason) => void;
  animState: 'idle' | 'dumping' | 'entering' | 'accepting';
  matchBadge?: string;
  matchReason?: string;
  bucket?: string;
}

export const ChallengeHeroCard: React.FC<ChallengeHeroCardProps> = ({
  challenge,
  onAccept,
  onDump,
  animState,
  matchBadge,
  matchReason,
  bucket
}) => {
  const { activeChallenge, navigateTo } = useApp();
  const [showShare, setShowShare] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [acceptFlash, setAcceptFlash] = useState(false);

  const isCurrentActive = activeChallenge?.id === challenge.id;
  const xpReward = challenge.difficulty === 'hard' ? 200 : challenge.difficulty === 'medium' ? 100 : 50;
  const difficulty = challenge.difficulty || 'easy';
  const difficultyColor =
    difficulty === 'hard'
      ? 'var(--accent-pink)'
      : difficulty === 'medium'
      ? 'var(--color-orange)'
      : 'var(--accent-green)';

  // Swipe gesture state
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const getCardAnimClass = () => {
    switch (animState) {
      case 'dumping':
        return 'anim-dump-exit';
      case 'entering':
        return 'anim-dump-enter';
      case 'accepting':
        return 'anim-accept-exit';
      default:
        return 'anim-slide-in';
    }
  };

  const handleDumpClick = useCallback(() => {
    onDump(challenge.id);
  }, [onDump, challenge.id]);

  const handleAcceptClick = useCallback(async () => {
    setAcceptFlash(true);
    setTimeout(() => setAcceptFlash(false), 600);
    await onAccept(challenge.id);
  }, [onAccept, challenge.id]);


  // Touch swipe handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (animState !== 'idle') return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    setIsSwiping(true);
  }, [animState]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current || !isSwiping) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = Math.abs(touch.clientY - touchStartRef.current.y);
    
    // Only track horizontal swipes (not vertical scroll)
    if (deltaY > Math.abs(deltaX) * 1.2) return;
    
    setSwipeOffset(deltaX);
  }, [isSwiping]);

  const handleTouchEnd = useCallback(() => {
    if (!touchStartRef.current) return;
    
    const threshold = 100;
    
    if (swipeOffset < -threshold) {
      // Swiped left → Dump
      handleDumpClick();
    } else if (swipeOffset > threshold) {
      // Swiped right → Accept
      handleAcceptClick();
    }
    
    touchStartRef.current = null;
    setSwipeOffset(0);
    setIsSwiping(false);
  }, [swipeOffset, handleDumpClick, handleAcceptClick]);

  // Completion rate for progress ring
  const totalInteractions = challenge.completedCount + challenge.dumpedCount;
  const completionRate = totalInteractions > 0
    ? Math.round((challenge.completedCount / totalInteractions) * 100)
    : 0;

  // Mini progress ring SVG
  const ringSize = 38;
  const strokeWidth = 3;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;
  const ringColor = completionRate > 70 ? 'var(--color-success)' : completionRate > 40 ? 'var(--color-orange)' : 'var(--color-pink)';

  // Dynamic card border on accept flash
  const cardBorderColor = acceptFlash
    ? 'rgba(16, 185, 129, 0.6)'
    : swipeOffset > 60
      ? 'rgba(16, 185, 129, 0.4)'
      : swipeOffset < -60
        ? 'rgba(239, 68, 68, 0.3)'
        : 'var(--color-border)';

  // Swipe hint overlays
  const showAcceptHint = swipeOffset > 60;
  const showDumpHint = swipeOffset < -60;

  return (
    <>
      <div
        ref={cardRef}
        className={`card hero-challenge-card ${getCardAnimClass()}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          padding: 'clamp(14px, 3.5vw, 32px)',
          borderRadius: 'var(--radius-2xl)',
          border: `1.5px solid ${cardBorderColor}`,
          background: acceptFlash
            ? 'linear-gradient(180deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.04) 100%)'
            : 'var(--bg-surface-elevated)',
          boxShadow: acceptFlash
            ? '0 0 40px rgba(16, 185, 129, 0.2), var(--shadow-xl)'
            : 'var(--shadow-xl)',
          position: 'relative',
          overflow: 'hidden',
          transition: isSwiping ? 'none' : 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          transform: isSwiping
            ? `translateX(${swipeOffset * 0.6}px) rotate(${swipeOffset * 0.03}deg)`
            : 'translateX(0)',
          userSelect: 'none'
        }}
      >
        {/* Swipe Hint Overlays */}
        {showAcceptHint && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(16, 185, 129, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 5,
              pointerEvents: 'none',
              animation: 'cardSlideIn 0.15s ease-out'
            }}
          >
            <span style={{
              fontSize: '2.5rem',
              fontWeight: 800,
              color: 'var(--color-success)',
              opacity: 0.7,
              textShadow: '0 2px 12px rgba(16, 185, 129, 0.3)'
            }}>
              ✓ ACCEPT
            </span>
          </div>
        )}
        {showDumpHint && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(239, 68, 68, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 5,
              pointerEvents: 'none',
              animation: 'cardSlideIn 0.15s ease-out'
            }}
          >
            <span style={{
              fontSize: '2.5rem',
              fontWeight: 800,
              color: 'var(--color-danger)',
              opacity: 0.6,
              textShadow: '0 2px 12px rgba(239, 68, 68, 0.2)'
            }}>
              ↻ SKIP
            </span>
          </div>
        )}

        {/* Top Header Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-4)',
            flexWrap: 'wrap',
            gap: 'var(--space-2)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <span
              className="text-caption"
              style={{
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 800,
                letterSpacing: '0.08em',
                fontSize: '0.8rem'
              }}
            >
              SPOTLIGHT MISSION
            </span>
            <span
              className="badge"
              style={{
                backgroundColor: 'var(--color-primary-bg)',
                color: 'var(--color-primary)',
                fontWeight: 700,
                fontSize: '11px',
                textTransform: 'capitalize'
              }}
            >
              #{challenge.category}
            </span>
            <PlatformBadge platform={challenge.platform} size="sm" />
            <SocialGravityBadge
              acceptedCount={challenge.acceptedCount}
              completedCount={challenge.completedCount}
              isTrending={challenge.isTrending}
            />
            {matchBadge && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  background: bucket === 'exploration'
                    ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%)'
                    : 'linear-gradient(135deg, rgba(109, 61, 245, 0.15) 0%, rgba(255, 77, 141, 0.15) 100%)',
                  color: bucket === 'exploration' ? 'var(--color-success)' : 'var(--color-primary-light)',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid rgba(109, 61, 245, 0.25)',
                  boxShadow: '0 2px 8px rgba(109, 61, 245, 0.12)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title={matchReason}
              >
                <span>{matchBadge}</span>
              </span>
            )}
          </div>

          {/* Actions & Menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', position: 'relative' }}>
            {/* Completion Rate Ring or New Badge */}
            {totalInteractions > 0 ? (
              <div
                style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                title={`${completionRate}% completion rate`}
              >
                <svg width={ringSize} height={ringSize} style={{ transform: 'rotate(-90deg)' }}>
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--color-border)"
                    strokeWidth={strokeWidth}
                  />
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                  />
                </svg>
                <span
                  style={{
                    position: 'absolute',
                    fontSize: '9px',
                    fontWeight: 800,
                    color: ringColor
                  }}
                >
                  {completionRate}%
                </span>
              </div>
            ) : (
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-full)',
                  background: 'rgba(109, 61, 245, 0.08)',
                  color: 'var(--color-primary)',
                  letterSpacing: '0.04em'
                }}
              >
                NEW
              </span>
            )}

            <button
              onClick={() => setShowShare(true)}
              className="btn-icon btn-ghost"
              title="Share challenge"
              style={{ width: '38px', height: '38px', borderRadius: '50%' }}
            >
              <Share2 size={18} />
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="btn-icon btn-ghost"
              title="More options"
              style={{ width: '38px', height: '38px', borderRadius: '50%' }}
            >
              <MoreVertical size={18} />
            </button>

            {menuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '6px',
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--color-border)',
                  padding: '6px',
                  zIndex: 20,
                  minWidth: '160px',
                  animation: 'modalSlideUp 0.15s ease-out'
                }}
              >
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setShowShare(true);
                  }}
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start', gap: '8px' }}
                >
                  <Share2 size={15} />
                  <span>Share</span>
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setShowReport(true);
                  }}
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start', gap: '8px', color: 'var(--color-danger)' }}
                >
                  <ShieldAlert size={15} />
                  <span>Report</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Challenge Title with Brief button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 'var(--space-3)',
            marginBottom: 'var(--space-2)'
          }}
        >
          <h2
            className="text-h1 hero-card-title"
            onClick={() => navigateTo('challenge-detail', challenge.id)}
            style={{
              color: 'var(--color-text-primary)',
              lineHeight: 1.25,
              fontWeight: 800,
              cursor: 'pointer',
              margin: 0,
              transition: 'color 0.15s ease'
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent-purple-light)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-primary)')}
            title="Click to view full mission brief"
          >
            {challenge.title}
          </h2>

          <button
            type="button"
            onClick={() => navigateTo('challenge-detail', challenge.id)}
            className="btn btn-ghost btn-sm"
            style={{
              flexShrink: 0,
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--accent-purple-light)',
              border: '1px solid rgba(109, 61, 245, 0.25)',
              borderRadius: 'var(--radius-full)',
              padding: '4px 10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="View full mission instructions and guidelines"
          >
            <span>Brief</span>
            <ExternalLink size={12} />
          </button>
        </div>

        {/* Mission Attributes Badge Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-3)'
          }}
        >
          {/* XP Reward */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11.5px',
              fontWeight: 800,
              color: 'var(--accent-gold)',
              background: 'rgba(255, 184, 0, 0.12)',
              border: '1px solid rgba(255, 184, 0, 0.3)',
              padding: '3px 9px',
              borderRadius: 'var(--radius-full)'
            }}
          >
            <span>🔥 +{xpReward} XP</span>
          </span>

          {/* Difficulty */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 800,
              color: difficultyColor,
              background: `color-mix(in srgb, ${difficultyColor} 12%, transparent)`,
              border: `1px solid color-mix(in srgb, ${difficultyColor} 30%, transparent)`,
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              textTransform: 'capitalize'
            }}
          >
            <Zap size={11} strokeWidth={2.5} />
            <span>{difficulty}</span>
          </span>

          {/* Estimated Time */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--color-text-secondary)',
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)'
            }}
          >
            <Clock size={11} />
            <span>{challenge.estimatedTime || '15 mins'}</span>
          </span>
        </div>

        {/* Description */}
        <p
          className="text-body"
          style={{
            fontSize: 'var(--text-base)',
            marginBottom: matchReason ? 'var(--space-2)' : 'var(--space-4)',
            color: 'var(--color-text-secondary)',
            maxWidth: '680px'
          }}
        >
          {challenge.description}
        </p>

        {/* Algorithm Explainability Insight */}
        {matchReason && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(109, 61, 245, 0.05)',
              border: '1px solid rgba(109, 61, 245, 0.15)',
              fontSize: '11.5px',
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-4)',
              width: 'fit-content'
            }}
          >
            <Sparkles size={13} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
            <span><strong style={{ color: 'var(--color-text-primary)' }}>Why you see this:</strong> {matchReason}</span>
          </div>
        )}

        {/* Metadata & Social Proof */}
        <div
          style={{
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--color-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            marginBottom: 'var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'var(--space-3)'
          }}
        >
          <ParticipationStats
            activeCount={challenge.activeCount}
            completedCount={challenge.completedCount}
            size="md"
          />

          {challenge.creatorHandle && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              <span>Created by</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{challenge.creatorHandle}</span>
            </div>
          )}
        </div>

        {/* Primary & Secondary Action Buttons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)',
            gap: 'var(--space-3)'
          }}
          className="hero-action-buttons"
        >
          {isCurrentActive ? (
            <Button
              variant="primary"
              size="xl"
              onClick={() => navigateTo('active')}
              icon={<Check size={22} strokeWidth={3} />}
              style={{
                fontSize: '1.05rem',
                fontWeight: 800,
                letterSpacing: '0.02em',
                background: 'linear-gradient(135deg, var(--accent-green) 0%, #059669 100%)',
                color: '#ffffff',
                boxShadow: '0 4px 20px rgba(16, 185, 129, 0.35)'
              }}
            >
              CONTINUE MISSION 🚀
            </Button>
          ) : (
            <Button
              variant="primary"
              size="xl"
              onClick={handleAcceptClick}
              icon={<Check size={22} strokeWidth={3} />}
              disabled={animState !== 'idle'}
              style={{
                fontSize: '1.05rem',
                fontWeight: 800,
                letterSpacing: '0.02em',
                animation: acceptFlash ? 'scalePop 0.4s ease' : 'none'
              }}
            >
              ACCEPT MISSION (+{xpReward} XP) 🚀
            </Button>
          )}

          <Button
            variant="dump"
            size="xl"
            onClick={handleDumpClick}
            icon={<RotateCcw size={18} />}
            disabled={animState !== 'idle'}
            title="Skip to next challenge in orbit"
            style={{
              fontWeight: 700,
              fontSize: '0.95rem'
            }}
          >
            SKIP ↻
          </Button>
        </div>
      </div>

      <ShareModal challenge={challenge} isOpen={showShare} onClose={() => setShowShare(false)} />
      <ReportModal challenge={challenge} isOpen={showReport} onClose={() => setShowReport(false)} />
    </>
  );
};
