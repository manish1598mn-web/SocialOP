import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Challenge } from '../../types';
import { sounds } from '../../utils/soundEffects';
import { 
  Check, 
  X, 
  RotateCw, 
  Sparkles, 
  Share2, 
  ArrowRight
} from 'lucide-react';
import { ShareModal } from '../common/ShareModal';

interface OrbitSwipeDeckProps {
  challenges: Challenge[];
  onAccept: (challengeId: string) => void;
  onDump: (challengeId: string) => void;
  onViewDetails?: (challengeId: string) => void;
}

export const OrbitSwipeDeck: React.FC<OrbitSwipeDeckProps> = ({
  challenges,
  onAccept,
  onDump,
  onViewDetails
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState<'accept' | 'dump' | null>(null);
  const [shareChallenge, setShareChallenge] = useState<Challenge | null>(null);

  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const currentChallenge = challenges[currentIndex % challenges.length];
  const nextChallenge = challenges[(currentIndex + 1) % challenges.length];

  const handleDragStart = (clientX: number, clientY: number) => {
    if (isAnimatingOut) return;
    setIsDragging(true);
    startPosRef.current = { x: clientX, y: clientY };
  };

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!startPosRef.current) return;
    const dx = clientX - startPosRef.current.x;
    const dy = (clientY - startPosRef.current.y) * 0.4;
    setDragOffset({ x: dx, y: dy });
  }, []);

  const handleDragEnd = useCallback(() => {
    if (!startPosRef.current) return;
    const threshold = 110;

    if (dragOffset.x > threshold) {
      // Swiped Right -> Accept
      setIsAnimatingOut('accept');
      sounds.playStereoSwipe('right');
      sounds.playAccept();
      setTimeout(() => {
        if (currentChallenge) onAccept(currentChallenge.id);
        setCurrentIndex(prev => prev + 1);
        setDragOffset({ x: 0, y: 0 });
        setIsAnimatingOut(null);
        setIsFlipped(false);
      }, 260);
    } else if (dragOffset.x < -threshold) {
      // Swiped Left -> Dump
      setIsAnimatingOut('dump');
      sounds.playStereoSwipe('left');
      sounds.playDump();
      setTimeout(() => {
        if (currentChallenge) onDump(currentChallenge.id);
        setCurrentIndex(prev => prev + 1);
        setDragOffset({ x: 0, y: 0 });
        setIsAnimatingOut(null);
        setIsFlipped(false);
      }, 260);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }

    setIsDragging(false);
    startPosRef.current = null;
  }, [dragOffset.x, currentChallenge, onAccept, onDump]);

  // Touch handlers
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    handleDragStart(t.clientX, t.clientY);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const t = e.touches[0];
    handleDragMove(t.clientX, t.clientY);
  };
  const onTouchEnd = () => handleDragEnd();

  // Mouse handlers
  const onMouseDown = (e: React.MouseEvent) => {
    handleDragStart(e.clientX, e.clientY);
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleDragMove(e.clientX, e.clientY);
  };
  const onMouseUp = () => {
    if (isDragging) handleDragEnd();
  };
  const onMouseLeave = () => {
    if (isDragging) handleDragEnd();
  };

  const triggerAccept = useCallback(() => {
    if (isAnimatingOut || !currentChallenge) return;
    setIsAnimatingOut('accept');
    sounds.playStereoSwipe('right');
    sounds.playAccept();
    setTimeout(() => {
      onAccept(currentChallenge.id);
      setCurrentIndex(prev => prev + 1);
      setDragOffset({ x: 0, y: 0 });
      setIsAnimatingOut(null);
      setIsFlipped(false);
    }, 260);
  }, [isAnimatingOut, currentChallenge, onAccept]);

  const triggerDump = useCallback(() => {
    if (isAnimatingOut || !currentChallenge) return;
    setIsAnimatingOut('dump');
    sounds.playStereoSwipe('left');
    sounds.playDump();
    setTimeout(() => {
      onDump(currentChallenge.id);
      setCurrentIndex(prev => prev + 1);
      setDragOffset({ x: 0, y: 0 });
      setIsAnimatingOut(null);
      setIsFlipped(false);
    }, 260);
  }, [isAnimatingOut, currentChallenge, onDump]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        triggerAccept();
      } else if (e.key === 'ArrowLeft') {
        triggerDump();
      } else if (e.key === 'ArrowUp' || e.key === ' ') {
        e.preventDefault();
        sounds.playSwipe();
        setIsFlipped(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerAccept, triggerDump]);

  if (!currentChallenge) return null;

  const rotationDeg = isAnimatingOut === 'accept' 
    ? 24 
    : isAnimatingOut === 'dump' 
      ? -24 
      : dragOffset.x * 0.07;

  const translateX = isAnimatingOut === 'accept' 
    ? 450 
    : isAnimatingOut === 'dump' 
      ? -450 
      : dragOffset.x;

  const translateY = isAnimatingOut ? 20 : dragOffset.y;

  const acceptOpacity = Math.min(1, Math.max(0, (dragOffset.x - 30) / 75));
  const dumpOpacity = Math.min(1, Math.max(0, (-dragOffset.x - 30) / 75));

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '420px', margin: '0 auto' }}>
      {/* Deck Container with 3D perspective */}
      <div
        style={{
          position: 'relative',
          height: '490px',
          perspective: '1200px',
          userSelect: 'none'
        }}
      >
        {/* Next Card Peek (Underneath) */}
        {nextChallenge && (
          <div
            className="card"
            style={{
              position: 'absolute',
              top: '14px',
              left: '12px',
              right: '12px',
              bottom: '0',
              borderRadius: 'var(--radius-2xl)',
              background: 'linear-gradient(180deg, var(--color-surface) 0%, #FAF8FE 100%)',
              border: '1.5px solid var(--color-border)',
              transform: 'scale(0.95)',
              opacity: 0.65,
              pointerEvents: 'none',
              zIndex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 'var(--space-5)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 800 }}>
                UPCOMING ORBIT
              </span>
              <span className="badge" style={{ fontSize: '11px', background: 'var(--color-bg)', color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>
                #{nextChallenge.category}
              </span>
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
              {nextChallenge.title}
            </h3>
            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '11px' }}>
              +100 Orbit XP
            </div>
          </div>
        )}

        {/* Top Active Card */}
        <div
          ref={cardRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseLeave}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 10,
            cursor: isDragging ? 'grabbing' : 'grab',
            transform: `translate3d(${translateX}px, ${translateY}px, 0px) rotate(${rotationDeg}deg)`,
            transition: isDragging ? 'none' : 'transform 0.28s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Main Card Shell */}
          <div
            className="card"
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 'var(--radius-2xl)',
              background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF8FE 100%)',
              border: '1.5px solid var(--color-border)',
              boxShadow: isDragging 
                ? '0 24px 48px rgba(109, 61, 245, 0.22)' 
                : '0 16px 36px rgba(18, 17, 26, 0.08)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 'clamp(20px, 5vw, 28px)'
            }}
          >
            {/* Dynamic ACCEPT Stamp Overlay */}
            <div
              style={{
                position: 'absolute',
                top: '24px',
                left: '20px',
                padding: '6px 14px',
                border: '3px solid #00FFA3',
                borderRadius: 'var(--radius-md)',
                color: '#00D284',
                fontWeight: 900,
                fontSize: '1.2rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                transform: 'rotate(-14deg)',
                opacity: isAnimatingOut === 'accept' ? 1 : acceptOpacity,
                backgroundColor: 'rgba(0, 255, 163, 0.12)',
                boxShadow: '0 0 20px rgba(0, 255, 163, 0.3)',
                pointerEvents: 'none',
                zIndex: 20,
                transition: 'opacity 0.1s ease'
              }}
            >
              ACCEPT ✓
            </div>

            {/* Dynamic DUMP Stamp Overlay */}
            <div
              style={{
                position: 'absolute',
                top: '24px',
                right: '20px',
                padding: '6px 14px',
                border: '3px solid #EF4444',
                borderRadius: 'var(--radius-md)',
                color: '#EF4444',
                fontWeight: 900,
                fontSize: '1.2rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                transform: 'rotate(14deg)',
                opacity: isAnimatingOut === 'dump' ? 1 : dumpOpacity,
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)',
                pointerEvents: 'none',
                zIndex: 20,
                transition: 'opacity 0.1s ease'
              }}
            >
              PASS ✕
            </div>

            {/* Front View */}
            {!isFlipped ? (
              <>
                {/* Header Tagline */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <span
                      className="badge"
                      style={{
                        backgroundColor: 'var(--color-primary-bg)',
                        color: 'var(--color-primary)',
                        fontWeight: 800,
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Sparkles size={12} color="var(--color-primary)" />
                      #{currentChallenge.category}
                    </span>
                  </div>

                  {/* Challenge Title */}
                  <h2
                    style={{
                      fontSize: 'clamp(1.25rem, 4vw, 1.5rem)',
                      fontWeight: 800,
                      lineHeight: 1.3,
                      color: 'var(--color-text-primary)',
                      marginBottom: '10px'
                    }}
                  >
                    {currentChallenge.title}
                  </h2>

                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.55,
                      margin: 0
                    }}
                  >
                    {currentChallenge.description}
                  </p>
                </div>

                {/* Center Orbital Graphic & XP Badge */}
                <div
                  style={{
                    margin: '14px 0',
                    padding: '16px',
                    borderRadius: 'var(--radius-xl)',
                    background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.05) 0%, rgba(255, 77, 141, 0.05) 100%)',
                    border: '1px dashed var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-around',
                    textAlign: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)' }}>
                      REWARD
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>
                      +100
                    </div>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Orbit XP</span>
                  </div>

                  <div style={{ width: '1px', height: '36px', backgroundColor: 'var(--color-border)' }} />

                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-orange)' }}>
                      DOING NOW
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>
                      {currentChallenge.activeCount || 18}
                    </div>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Challengers</span>
                  </div>

                  <div style={{ width: '1px', height: '36px', backgroundColor: 'var(--color-border)' }} />

                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-success)' }}>
                      ORBITERS
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>
                      {currentChallenge.acceptedCount || 42}
                    </div>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Accepted</span>
                  </div>
                </div>

                {/* Footer Creator & Flip Prompt */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <img
                      src={currentChallenge.creatorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80'}
                      alt={currentChallenge.creatorName}
                      style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                      By {currentChallenge.creatorName}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sounds.playSwipe();
                      setIsFlipped(true);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 800,
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <RotateCw size={12} />
                    <span>Flip for Rules</span>
                  </button>
                </div>
              </>
            ) : (
              /* Flipped Details View */
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                      Universal Proof Rules
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sounds.playSwipe();
                        setIsFlipped(false);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 800,
                        color: 'var(--color-text-muted)'
                      }}
                    >
                      ✕ Flip Back
                    </button>
                  </div>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                    How to Complete
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>1.</span>
                      <span>Do this challenge on any social platform (Instagram, TikTok, X, Snapchat, Threads, YouTube).</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>2.</span>
                      <span>Paste your public post or story link from your social media account.</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>3.</span>
                      <span>Tag with <strong>#SocialOP</strong> or <strong>#SocialOPChallenge</strong> to boost confidence score!</span>
                    </div>
                  </div>

                  {currentChallenge.instructions && currentChallenge.instructions.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '12px' }}>
                      {currentChallenge.instructions.map((inst, idx) => (
                        <div key={idx} style={{ fontSize: '10px', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-bg)', padding: '4px 8px', borderRadius: 'var(--radius-sm)' }}>
                          • {inst}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {onViewDetails && (
                    <button
                      type="button"
                      onClick={() => onViewDetails(currentChallenge.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 800,
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <span>Full Challenge Page</span>
                      <ArrowRight size={12} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sounds.playSwipe();
                      setIsFlipped(false);
                    }}
                    className="btn btn-sm btn-ghost"
                    style={{ fontSize: '11px' }}
                  >
                    Back to Card
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Swipe Action Controls Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '16px',
          marginTop: '16px'
        }}
      >
        {/* Pass / Dump */}
        <button
          type="button"
          onClick={triggerDump}
          className="btn-icon"
          aria-label="Pass challenge"
          style={{
            width: '52px',
            height: '52px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-surface)',
            border: '2px solid rgba(239, 68, 68, 0.25)',
            color: 'var(--color-danger)',
            boxShadow: 'var(--shadow-sm)',
            cursor: 'pointer',
            transition: 'transform 0.15s ease, background-color 0.15s ease'
          }}
        >
          <X size={22} strokeWidth={2.5} />
        </button>

        {/* Flip Details */}
        <button
          type="button"
          onClick={() => {
            sounds.playSwipe();
            setIsFlipped(prev => !prev);
          }}
          className="btn-icon"
          aria-label="Flip card for rules"
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            color: 'var(--color-primary)',
            boxShadow: 'var(--shadow-sm)',
            cursor: 'pointer'
          }}
        >
          <RotateCw size={18} />
        </button>

        {/* Share Modal Trigger */}
        <button
          type="button"
          onClick={() => setShareChallenge(currentChallenge)}
          className="btn-icon"
          aria-label="Share challenge"
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            color: 'var(--color-text-secondary)',
            boxShadow: 'var(--shadow-sm)',
            cursor: 'pointer'
          }}
        >
          <Share2 size={16} />
        </button>

        {/* Accept / Enter Orbit */}
        <button
          type="button"
          onClick={triggerAccept}
          className="btn-icon"
          aria-label="Accept challenge"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'var(--color-orbit-gradient)',
            border: 'none',
            color: '#FFFFFF',
            boxShadow: '0 8px 24px rgba(109, 61, 245, 0.4)',
            cursor: 'pointer',
            transition: 'transform 0.15s ease'
          }}
        >
          <Check size={26} strokeWidth={3} />
        </button>
      </div>

      {/* Keyboard hints */}
      <div
        style={{
          textAlign: 'center',
          marginTop: '10px',
          fontSize: '11px',
          color: 'var(--color-text-muted)',
          display: 'flex',
          justifyContent: 'center',
          gap: '12px'
        }}
      >
        <span>← Pass</span>
        <span>•</span>
        <span>Space to Flip</span>
        <span>•</span>
        <span>Accept →</span>
      </div>

      {shareChallenge && (
        <ShareModal
          challenge={shareChallenge}
          isOpen={!!shareChallenge}
          onClose={() => setShareChallenge(null)}
        />
      )}
    </div>
  );
};
