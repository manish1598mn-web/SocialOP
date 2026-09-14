import React, { useState } from 'react';
import type { Challenge } from '../../types';
import { sounds } from '../../utils/soundEffects';
import { 
  Share2, 
  Check, 
  RotateCcw, 
  CheckCircle2, 
  Volume2,
  VolumeX
} from 'lucide-react';

interface DiscoveryCardProps {
  challenge: Challenge;
  isActive: boolean;
  onAccept: (challengeId: string) => Promise<void>;
  onDump: (challengeId: string) => void;
  onOpenShare: (challenge: Challenge) => void;
  deltaX?: number;
  deltaY?: number;
  isDragging?: boolean;
  animClass?: string;
}

const CATEGORY_THEMES: Record<string, { bg: string; accent: string; glow: string }> = {
  fun: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(249, 115, 22, 0.45), transparent 55%), radial-gradient(circle at 15% 85%, rgba(236, 72, 153, 0.35), transparent 55%), #0d0a1a',
    accent: '#F97316',
    glow: 'rgba(249, 115, 22, 0.3)'
  },
  creative: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(168, 85, 247, 0.45), transparent 55%), radial-gradient(circle at 15% 85%, rgba(59, 130, 246, 0.35), transparent 55%), #0a0918',
    accent: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.3)'
  },
  friends: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.45), transparent 55%), radial-gradient(circle at 15% 85%, rgba(6, 182, 212, 0.35), transparent 55%), #081418',
    accent: '#10B981',
    glow: 'rgba(16, 185, 129, 0.3)'
  },
  social: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(59, 130, 246, 0.45), transparent 55%), radial-gradient(circle at 15% 85%, rgba(108, 61, 245, 0.35), transparent 55%), #090e1f',
    accent: '#3B82F6',
    glow: 'rgba(59, 130, 246, 0.3)'
  },
  photo: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(244, 63, 94, 0.45), transparent 55%), radial-gradient(circle at 15% 85%, rgba(251, 146, 60, 0.35), transparent 55%), #140810',
    accent: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.3)'
  },
  video: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(6, 182, 212, 0.45), transparent 55%), radial-gradient(circle at 15% 85%, rgba(147, 51, 234, 0.35), transparent 55%), #08111e',
    accent: '#06B6D4',
    glow: 'rgba(6, 182, 212, 0.3)'
  },
  trending: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(236, 72, 153, 0.5), transparent 55%), radial-gradient(circle at 15% 85%, rgba(108, 61, 245, 0.4), transparent 55%), #12091c',
    accent: '#EC4899',
    glow: 'rgba(236, 72, 153, 0.3)'
  },
  default: {
    bg: 'radial-gradient(circle at 85% 15%, rgba(108, 61, 245, 0.45), transparent 55%), radial-gradient(circle at 15% 85%, rgba(30, 58, 138, 0.35), transparent 55%), #0d0c1d',
    accent: '#6C3DF5',
    glow: 'rgba(108, 61, 245, 0.3)'
  }
};

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({
  challenge,
  isActive: _isActive,
  onAccept,
  onDump,
  onOpenShare,
  deltaX = 0,
  deltaY = 0,
  isDragging = false,
  animClass = ''
}) => {
  const [isAccepting, setIsAccepting] = useState(false);
  const [isMuted, setIsMuted] = useState(() => sounds.getIsMuted());

  const theme = CATEGORY_THEMES[challenge.category] || CATEGORY_THEMES.default;

  // Completion rate calculation
  const totalEngagements = challenge.completedCount + challenge.dumpedCount;
  const completionRate = totalEngagements > 0 
    ? Math.round((challenge.completedCount / totalEngagements) * 100)
    : 84;



  const handleAudioToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const muted = sounds.toggleMute();
    setIsMuted(muted);
    if (!muted) sounds.playPop();
  };

  const handleAcceptClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAccepting) return;
    setIsAccepting(true);
    sounds.playAccept();
    await onAccept(challenge.id);
  };

  const handleDumpClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playDump();
    onDump(challenge.id);
  };

  // Drag transform styles
  const dragTransform = isDragging
    ? `translate3d(${deltaX * 0.45}px, ${deltaY}px, 0) rotate(${deltaX * 0.04}deg)`
    : undefined;

  return (
    <div
      className={`discovery-card ${animClass}`}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '460px',
        height: '100%',
        maxHeight: 'calc(100vh - var(--header-height-desktop) - 36px)',
        minHeight: '560px',
        margin: '0 auto',
        borderRadius: 'var(--radius-2xl)',
        background: theme.bg,
        border: '1.5px solid rgba(255, 255, 255, 0.12)',
        boxShadow: `0 24px 60px rgba(0, 0, 0, 0.6), 0 0 40px ${theme.glow}`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        color: '#FFFFFF',
        userSelect: 'none',
        transform: dragTransform,
        transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'transform'
      }}
    >
      {/* Visual Gesture Cue Overlays during dragging */}
      {isDragging && deltaX > 40 && (
        <div
          style={{
            position: 'absolute',
            top: '30px',
            left: '24px',
            zIndex: 35,
            background: 'rgba(16, 185, 129, 0.92)',
            color: 'white',
            padding: '8px 18px',
            borderRadius: '999px',
            fontWeight: 900,
            fontSize: '15px',
            letterSpacing: '0.08em',
            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
            transform: `scale(${Math.min(1.2, 0.8 + deltaX * 0.005)}) rotate(-10deg)`
          }}
        >
          ACCEPT ✓
        </div>
      )}

      {isDragging && deltaX < -40 && (
        <div
          style={{
            position: 'absolute',
            top: '30px',
            right: '24px',
            zIndex: 35,
            background: 'rgba(239, 68, 68, 0.92)',
            color: 'white',
            padding: '8px 18px',
            borderRadius: '999px',
            fontWeight: 900,
            fontSize: '15px',
            letterSpacing: '0.08em',
            boxShadow: '0 8px 24px rgba(239, 68, 68, 0.4)',
            transform: `scale(${Math.min(1.2, 0.8 + Math.abs(deltaX) * 0.005)}) rotate(10deg)`
          }}
        >
          DUMP ✕
        </div>
      )}

      {/* Subtle Background Glow Mesh */}
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: theme.accent,
          filter: 'blur(80px)',
          opacity: 0.25,
          pointerEvents: 'none',
          animation: 'ambientMeshGlow 6s ease-in-out infinite'
        }}
      />

      {/* CARD TOP HEADER: Creator + Platform + Audio */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 20px',
          zIndex: 10,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 100%)'
        }}
      >
        {/* Creator Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ position: 'relative' }}>
            <img
              src={challenge.creatorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
              alt={challenge.creatorName}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(255, 255, 255, 0.8)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '-2px',
                right: '-2px',
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                background: 'var(--color-primary)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                border: '1.5px solid #000'
              }}
            >
              ✦
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 800 }}>{challenge.creatorName}</span>
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  padding: '1px 6px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.18)',
                  letterSpacing: '0.04em'
                }}
              >
                {challenge.category}
              </span>
            </div>
            <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.65)' }}>
              {challenge.creatorHandle}
            </div>
          </div>
        </div>

        {/* Right Badges: Audio Mute */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleAudioToggle}
            title={isMuted ? 'Unmute UI sounds' : 'Mute UI sounds'}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.15s'
            }}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} color="var(--color-secondary)" />}
          </button>
        </div>
      </div>

      {/* CARD BODY: Title, Description, Metadata, Social Proof */}
      <div
        style={{
          padding: '0 24px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '16px',
          zIndex: 10
        }}
      >
        {/* Pills Row: Category & Finish rate */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 9px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              background: 'rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(6px)',
              textTransform: 'capitalize'
            }}
          >
            #{challenge.category}
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 9px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              background: 'rgba(16, 185, 129, 0.18)',
              color: '#34D399',
              border: '1px solid rgba(16, 185, 129, 0.3)'
            }}
          >
            <CheckCircle2 size={12} />
            {completionRate}% finish rate
          </span>
        </div>

        {/* Main Challenge Title */}
        <h2
          style={{
            fontSize: '1.55rem',
            fontWeight: 900,
            lineHeight: 1.25,
            letterSpacing: '-0.025em',
            margin: 0,
            textShadow: '0 2px 16px rgba(0, 0, 0, 0.5)'
          }}
        >
          {challenge.title}
        </h2>

        {/* Challenge Description with Hashtag Highlights */}
        <p
          style={{
            fontSize: '14px',
            lineHeight: 1.5,
            color: 'rgba(255, 255, 255, 0.85)',
            margin: 0
          }}
        >
          {challenge.description}
        </p>

        {/* Social Proof Strip: Live Challengers */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '6px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', marginLeft: '6px' }}>
              {['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60',
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60',
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60'
              ].map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="Challenger"
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: '2px solid #0d0a1a',
                    marginLeft: '-8px',
                    objectFit: 'cover'
                  }}
                />
              ))}
            </div>
            <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 600 }}>
              <strong>{challenge.acceptedCount.toLocaleString()}</strong> challengers accepted
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              color: '#34D399',
              fontWeight: 800
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34D399', display: 'inline-block' }} />
            {challenge.activeCount} active now
          </div>
        </div>
      </div>

      {/* FLOATING RIGHT ACTION RAIL (TikTok style vertical column) */}
      <div
        style={{
          position: 'absolute',
          right: '16px',
          bottom: '108px',
          zIndex: 25,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px'
        }}
      >


        {/* Share Button */}
        <button
          onClick={e => {
            e.stopPropagation();
            onOpenShare(challenge);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px'
          }}
          aria-label="Share challenge"
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.14)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
          >
            <Share2 size={20} color="white" />
          </div>
          <span style={{ fontSize: '11px', fontWeight: 800, textShadow: '0 2px 6px rgba(0,0,0,0.5)' }}>
            Share
          </span>
        </button>
      </div>

      {/* CARD BOTTOM ACTION BAR: Dump vs Accept */}
      <div
        style={{
          padding: '16px 20px',
          zIndex: 10,
          background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        {/* Dump / Skip Button */}
        <button
          onClick={handleDumpClick}
          style={{
            flex: '1',
            height: '48px',
            borderRadius: 'var(--radius-xl)',
            background: 'rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '13px',
            fontWeight: 800,
            letterSpacing: '0.04em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)';
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)';
            e.currentTarget.style.color = '#FCA5A5';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)';
          }}
        >
          <RotateCcw size={16} />
          <span>DUMP</span>
          <span style={{ fontSize: '10px', opacity: 0.6, fontWeight: 600 }}>[←]</span>
        </button>

        {/* Accept Challenge Button */}
        <button
          onClick={handleAcceptClick}
          disabled={isAccepting}
          className="anim-pulse-glow"
          style={{
            flex: '2',
            height: '48px',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            border: 'none',
            color: 'white',
            fontSize: '14px',
            fontWeight: 900,
            letterSpacing: '0.04em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'scale(1.02)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <Check size={18} strokeWidth={3} />
          <span>{isAccepting ? 'STARTING...' : 'ACCEPT MISSION'}</span>
          <span
            style={{
              padding: '2px 7px',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.25)',
              fontSize: '10px',
              fontWeight: 900
            }}
          >
            +10 XP
          </span>
        </button>
      </div>
    </div>
  );
};
