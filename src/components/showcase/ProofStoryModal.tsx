import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { CommunityProof } from '../../types';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { sounds } from '../../utils/soundEffects';
import { challengeService } from '../../services/challengeService';
import { formatRelativeTime } from '../../utils/formatTime';
import { 
  X, 
  ChevronLeft, 
  Sparkles
} from 'lucide-react';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface ProofStoryModalProps {
  proofs: CommunityProof[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

interface FloatingReaction {
  id: number;
  emoji: string;
  x: number;
}

export const ProofStoryModal: React.FC<ProofStoryModalProps> = ({
  proofs,
  initialIndex = 0,
  isOpen,
  onClose
}) => {
  const { acceptChallenge, navigateTo } = useApp();
  const { showToast } = useToast();

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [localProofs, setLocalProofs] = useState<CommunityProof[]>(proofs);

  const duration = 6000; // 6 seconds per story
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reactionTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const timers = reactionTimersRef.current;
    return () => {
      timers.forEach(t => clearTimeout(t));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setProgress(0);
  }, [initialIndex]);

  useEffect(() => {
    setLocalProofs(proofs);
  }, [proofs]);

  const currentProof = localProofs[currentIndex];

  const handleNext = useCallback(() => {
    if (currentIndex < localProofs.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setProgress(0);
    } else {
      onClose();
    }
  }, [currentIndex, localProofs.length, onClose]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setProgress(0);
    }
  }, [currentIndex]);

  // Story progression timer
  useEffect(() => {
    if (!isOpen || isPaused) return;

    const stepMs = 50;
    const progressIncrement = (stepMs / duration) * 100;

    intervalRef.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + progressIncrement;
      });
    }, stepMs);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isOpen, isPaused, handleNext]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused(p => !p);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleNext, handlePrev, onClose]);

  const handleSendReaction = (emoji: string) => {
    sounds.playPop();
    const newR: FloatingReaction = {
      id: Date.now() + Math.random(),
      emoji,
      x: Math.floor(Math.random() * 60) + 20
    };
    setReactions(prev => [...prev.slice(-8), newR]);

    if (currentProof) {
      const updated = challengeService.toggleProofReaction(currentProof.id, 'fire');
      if (updated) {
        setLocalProofs(prev => prev.map(p => p.id === updated.id ? updated : p));
      }
    }

    const timer = setTimeout(() => {
      reactionTimersRef.current.delete(timer);
      setReactions(prev => prev.filter(r => r.id !== newR.id));
    }, 1200);
    reactionTimersRef.current.add(timer);
  };

  const handleAcceptChallengeFromStory = async () => {
    if (!currentProof) return;
    const ok = await acceptChallenge(currentProof.challengeId);
    if (ok) {
      showToast(`Challenge accepted from @${currentProof.authorHandle}'s orbit! 🚀`, 'success');
      onClose();
      navigateTo('active');
    }
  };

  if (!currentProof) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Community proof story viewer"
      overlayStyle={{
        backgroundColor: 'rgba(5, 4, 15, 0.92)',
        backdropFilter: 'blur(12px)',
        zIndex: 2500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0'
      }}
    >
      {/* Floating Reaction Bursts */}
      {reactions.map(r => (
        <span
          key={r.id}
          style={{
            position: 'absolute',
            bottom: '120px',
            left: `${r.x}%`,
            fontSize: '2rem',
            pointerEvents: 'none',
            zIndex: 2600,
            animation: 'floatEmoji 1.2s ease-out forwards'
          }}
        >
          {r.emoji}
        </span>
      ))}

      {/* Main Reel Container */}
      <div
        onClick={e => e.stopPropagation()}
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '430px',
          height: '100%',
          maxHeight: '840px',
          backgroundColor: '#0F0E17',
          borderRadius: 'clamp(0px, 4vw, 28px)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      >
        {/* Top Segmented Story Progress Bar */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            right: '12px',
            display: 'flex',
            gap: '4px',
            zIndex: 40
          }}
        >
          {localProofs.map((p, idx) => {
            let fill = 0;
            if (idx < currentIndex) fill = 100;
            else if (idx === currentIndex) fill = progress;
            return (
              <div
                key={p.id}
                style={{
                  flex: 1,
                  height: '3px',
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                  borderRadius: '999px',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${fill}%`,
                    backgroundColor: '#FFFFFF',
                    transition: idx === currentIndex && !isPaused ? 'width 0.05s linear' : 'none'
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Top Author Header & Controls */}
        <div
          style={{
            position: 'absolute',
            top: '24px',
            left: '16px',
            right: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 40
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src={currentProof.authorAvatar}
              alt={currentProof.authorName}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid #00FFA3'
              }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '13px' }}>
                  {currentProof.authorName}
                </span>
                <span style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '11px' }}>
                  @{currentProof.authorHandle}
                </span>
              </div>
              {/* "Verified" was on every proof unconditionally. It is now the same
                  conditional claim as the badge on `ProofCard`, from the same field:
                  `isVerified` is true only for a submission the edge function
                  actually fetched and scored. The timestamp is shown either way,
                  because the time of submission is a fact in both cases. */}
              <span
                style={{
                  color: currentProof.isVerified ? '#00FFA3' : 'rgba(255, 255, 255, 0.55)',
                  fontSize: '10px',
                  fontWeight: 700
                }}
              >
                {currentProof.isVerified ? 'Verified Orbit Proof' : 'Submitted Proof'} •{' '}
                {formatRelativeTime(currentProof.timestamp)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-icon"
            aria-label="Close story"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'rgba(0, 0, 0, 0.45)',
              color: '#FFFFFF',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Media Canvas */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#000000',
            overflow: 'hidden'
          }}
        >
          {/* No proof in this build has a media preview: nothing fetches the post, so
              `mediaPreviewUrl` is `undefined` everywhere it is written. What used to
              be here was a hardcoded Unsplash photograph behind a `||` — which is not
              a fallback, it is the only image the reel ever showed, presented as
              someone's proof. Replaced with what is actually known about the
              submission. It is styled as the normal state, not an error state,
              because that is what it is. */}
          {currentProof.mediaPreviewUrl ? (
            <img
              src={currentProof.mediaPreviewUrl}
              alt={currentProof.challengeTitle}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '14px',
                padding: '0 var(--space-6)',
                textAlign: 'center',
                color: 'rgba(255, 255, 255, 0.92)'
              }}
            >
              <img
                src={currentProof.authorAvatar}
                alt=""
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid rgba(255, 255, 255, 0.25)'
                }}
              />
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 800 }}>
                {currentProof.authorName}
              </div>
              <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>
                🎯 {currentProof.challengeTitle}
              </div>
              {currentProof.caption && (
                <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.5, margin: 0, maxWidth: '34ch', color: 'rgba(255,255,255,0.82)' }}>
                  {currentProof.caption}
                </p>
              )}
              <div
                style={{
                  marginTop: '4px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px dashed rgba(255, 255, 255, 0.25)',
                  fontSize: '11px',
                  fontWeight: 600,
                  lineHeight: 1.5,
                  color: 'rgba(255, 255, 255, 0.62)',
                  maxWidth: '36ch'
                }}
              >
                No media preview — SocialOP does not fetch your post.
              </div>
            </div>
          )}

          {/* Left / Right Tap Zones */}
          <div
            onClick={handlePrev}
            style={{
              position: 'absolute',
              top: '60px',
              bottom: '120px',
              left: 0,
              width: '35%',
              cursor: 'pointer',
              zIndex: 30
            }}
          />
          <div
            onClick={handleNext}
            style={{
              position: 'absolute',
              top: '60px',
              bottom: '120px',
              right: 0,
              width: '35%',
              cursor: 'pointer',
              zIndex: 30
            }}
          />

          {/* Bottom Gradient Scrim */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '240px',
              background: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.85) 60%, #000000 100%)',
              pointerEvents: 'none',
              zIndex: 20
            }}
          />
        </div>

        {/* Bottom Challenge Info Card & CTA */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#0F0E17',
            padding: '16px 20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            zIndex: 40
          }}
        >
          {/* Challenge Title Banner */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(109, 61, 245, 0.3)',
                  color: '#A78BFA'
                }}
              >
                Featured Challenge
              </span>
              <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.6)' }}>
                +{currentProof.fireCount} Hypes
              </span>
            </div>
            <h3 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: 800, margin: 0, lineHeight: 1.3 }}>
              "{currentProof.challengeTitle}"
            </h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.75)', fontSize: '12px', margin: '4px 0 0', lineHeight: 1.4 }}>
              {currentProof.caption}
            </p>
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Button
              variant="orbit"
              size="md"
              onClick={handleAcceptChallengeFromStory}
              icon={<Sparkles size={16} />}
              style={{ flex: 1, fontWeight: 800 }}
            >
              Enter This Orbit
            </Button>

            {/* Single Unified Fire Hype Button */}
            <button
              type="button"
              onClick={() => handleSendReaction('🔥')}
              title="Drop Fire 🔥"
              style={{
                height: '42px',
                padding: '0 16px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(249, 115, 22, 0.2)',
                border: '1.5px solid var(--color-orange)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
              onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
              onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <span style={{ fontSize: '1.1rem' }}>🔥</span>
              <span>{currentProof.fireCount}</span>
            </button>
          </div>
        </div>

        {/* Desktop Side Nav Arrows */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          aria-label="Previous story"
          style={{
            position: 'absolute',
            left: '-60px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            border: 'none',
            color: '#FFFFFF',
            cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
            opacity: currentIndex === 0 ? 0.3 : 1,
            display: 'none' // enabled on desktop via CSS
          }}
          className="desktop-story-arrow"
        >
          <ChevronLeft size={24} />
        </button>
      </div>
    </Modal>
  );
};
