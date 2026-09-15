import React, { useEffect, useState } from 'react';
import { loadConfetti, fireConfetti, prefersReducedMotion } from '../../utils/confetti';
import { Button } from '../common/Button';
import { Plus, ArrowRight, Flame, Trophy, TrendingUp, ShieldCheck, Copy, Check, QrCode } from 'lucide-react';
import type { Challenge } from '../../types';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { calculateLevel } from '../../services/gamificationService';
import { shareService } from '../../services/shareService';
import { ShareModal } from '../common/ShareModal';
import { sounds } from '../../utils/soundEffects';

interface CompletionCelebrationProps {
  challenge: Challenge;
  xpEarned: number;
  creditsEarned: number;
  unlockedCreator: boolean;
  onCreateChallenge: () => void;
  onNextChallenge: () => void;
}

export const CompletionCelebration: React.FC<CompletionCelebrationProps> = ({
  challenge,
  xpEarned,
  creditsEarned,
  unlockedCreator,
  onCreateChallenge,
  onNextChallenge
}) => {
  const { user } = useApp();
  const { showToast } = useToast();
  const [showShareSection, setShowShareSection] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [copiedShareText, setCopiedShareText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareModalTab, setShareModalTab] = useState<'social' | 'qr'>('social');

  const levelInfo = calculateLevel(user.xp);
  const prevLevelInfo = calculateLevel(user.xp - xpEarned);
  const didLevelUp = levelInfo.level > prevLevelInfo.level;

  // Mount-only celebration. All timers and the rAF confetti loop are tracked and
  // cancelled on unmount so nothing runs after the view is left (A18/A19).
  useEffect(() => {
    sounds.playSquadFanfare();

    // Respect the user's reduced-motion preference (register F12): skip the
    // continuous confetti animation loop and the level-up particle burst for
    // users who opt out of non-essential motion. The informational UI (share
    // section, level-up panel) still appears; only the motion is suppressed.
    const reduceMotion = prefersReducedMotion();

    const colors = ['#6D3DF5', '#FF4D8D', '#00D2B4', '#FF8A3D', '#2979FF'];
    let rafId = 0;
    let cancelled = false;

    if (!reduceMotion) {
      // Load canvas-confetti on demand (Phase 10). The rAF side-cannon loop
      // starts once the library resolves; if the component unmounts first,
      // `cancelled` prevents the loop from ever starting.
      void loadConfetti().then(confetti => {
        if (!confetti || cancelled) return;
        const end = Date.now() + 1200;
        const frame = () => {
          confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, colors });
          confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors });
          if (!cancelled && Date.now() < end) {
            rafId = requestAnimationFrame(frame);
          }
        };
        rafId = requestAnimationFrame(frame);
      });
    }

    const shareTimer = setTimeout(() => setShowShareSection(true), 1500);

    let levelTimer: ReturnType<typeof setTimeout> | undefined;
    if (didLevelUp) {
      levelTimer = setTimeout(() => {
        setShowLevelUp(true);
        sounds.playLevelUp();
        void fireConfetti({
          particleCount: 80,
          spread: 100,
          origin: { y: 0.5 },
          colors: ['#6D3DF5', '#FFB800', '#FF4D8D']
        });
      }, 800);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(shareTimer);
      if (levelTimer) clearTimeout(levelTimer);
    };
    // Mount-only: props are fixed for the lifetime of a single completion view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shareUrl = shareService.getCanonicalUrl(challenge.id);
  const bragText = `ðŸ† I just conquered "${challenge.title}" on @SocialOP! Earned +${xpEarned} Social XP ðŸ”¥ Think you can beat it?`;

  const handleCopyShareText = () => {
    navigator.clipboard.writeText(`${bragText}\n${shareUrl}`);
    setCopiedShareText(true);
    shareService.trackShare(challenge.id, 'copy_brag');
    showToast('Brag caption copied with link! ðŸ†', 'success');
    setTimeout(() => setCopiedShareText(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    shareService.trackShare(challenge.id, 'copy_link');
    showToast('Challenge link copied to clipboard! ðŸ“‹', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShareTwitter = () => {
    shareService.trackShare(challenge.id, 'x');
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(bragText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const handleShareWhatsApp = () => {
    shareService.trackShare(challenge.id, 'whatsapp');
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${bragText}\n${shareUrl}`)}`, '_blank');
  };

  const handleShareInstagram = () => {
    shareService.trackShare(challenge.id, 'instagram');
    navigator.clipboard.writeText(`${bragText}\n${shareUrl}`);
    showToast('Brag caption copied! Paste in your Story or Post ðŸ“¸', 'info', { duration: 3500 });
    window.open('https://www.instagram.com/', '_blank');
  };

  const handleShareSnapchat = () => {
    shareService.trackShare(challenge.id, 'snapchat');
    navigator.clipboard.writeText(shareUrl);
    showToast('Link copied! Attach to your Snap ðŸ‘»', 'info', { duration: 3500 });
    window.open('https://www.snapchat.com/', '_blank');
  };

  return (
    <div
      style={{
        maxWidth: '580px',
        margin: '0 auto',
        textAlign: 'center',
        padding: 'var(--space-6) var(--space-4)',
        animation: 'cardSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {/* Big Trophy / Emoji */}
      <div
        style={{
          width: '96px',
          height: '96px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFEBF3 0%, var(--color-primary-bg) 100%)',
          border: '2px solid var(--color-primary-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3.25rem',
          margin: '0 auto var(--space-4)',
          boxShadow: 'var(--shadow-primary)',
          animation: 'bounceSubtle 2s infinite'
        }}
      >
        ðŸŽ‰
      </div>

      <span
        className="text-caption"
        style={{
          background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 800,
          letterSpacing: '0.1em',
          fontSize: '0.9rem'
        }}
      >
        COMPLETED
      </span>

      <h1 className="text-display" style={{ margin: 'var(--space-2) 0 var(--space-3)', color: 'var(--color-text-primary)' }}>
        Mission Complete!
      </h1>

      <p className="text-body" style={{ marginBottom: 'var(--space-6)', maxWidth: '440px', margin: '0 auto var(--space-6)' }}>
        Your proof for <strong style={{ color: 'var(--color-text-primary)' }}>"{challenge.title.slice(0, 45)}..."</strong> was verified!
      </p>

      {/* Rewards Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)'
        }}
      >
        <div
          className="card"
          style={{
            padding: 'var(--space-4)',
            background: 'linear-gradient(135deg, #F0EBFE 0%, #FFFFFF 100%)',
            border: '1.5px solid rgba(109, 61, 245, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)'
          }}
        >
          <div style={{ fontSize: '1.8rem' }}>â­</div>
          <div style={{ textAlign: 'left' }}>
            <div className="text-caption" style={{ color: 'var(--color-primary)' }}>EXPERIENCE</div>
            <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-primary)' }}>
              +{xpEarned} Social XP
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: 'var(--space-4)',
            background: 'linear-gradient(135deg, #FFEBF3 0%, #FFFFFF 100%)',
            border: '1.5px solid rgba(255, 77, 141, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)'
          }}
        >
          <div style={{ fontSize: '1.8rem' }}>ðŸ’Ž</div>
          <div style={{ textAlign: 'left' }}>
            <div className="text-caption" style={{ color: 'var(--color-pink)' }}>CREATOR REWARD</div>
            <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-pink)' }}>
              +{creditsEarned} Creator Credit
            </div>
          </div>
        </div>
      </div>

      {/* Streak Indicator */}
      {user.streakDays > 0 && (
        <div
          style={{
            padding: '10px 16px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-orange-bg)',
            border: '1.5px solid rgba(255, 138, 61, 0.2)',
            marginBottom: 'var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            animation: 'cardSlideIn 0.3s ease-out 0.5s backwards'
          }}
        >
          <Flame size={18} color="var(--color-orange)" />
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-orange)' }}>
            ðŸ”¥ {user.streakDays}-DAY STREAK!
          </span>
          {user.streakDays >= 3 && (
            <span style={{
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 138, 61, 0.2)',
              fontSize: '11px',
              fontWeight: 800,
              color: 'var(--color-orange)'
            }}>
              {user.streakDays >= 14 ? '3Ã—' : user.streakDays >= 7 ? '2Ã—' : '1.5Ã—'} XP MULTIPLIER
            </span>
          )}
        </div>
      )}

      {/* Level Up Animation */}
      {showLevelUp && didLevelUp && (
        <div
          style={{
            padding: 'var(--space-5)',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, #1C1033 0%, #2D1B69 100%)',
            color: 'white',
            marginBottom: 'var(--space-4)',
            position: 'relative',
            overflow: 'hidden',
            animation: 'cardSlideIn 0.4s ease-out'
          }}
        >
          {/* Glow ring behind level badge */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              animation: 'levelUpRing 1.5s ease-out infinite'
            }}
          />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
              <TrendingUp size={20} color="#FFB800" />
              <span style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: '#FFB800', letterSpacing: '0.06em' }}>
                LEVEL UP!
              </span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>
              Level {levelInfo.level}
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'rgba(255, 255, 255, 0.7)' }}>
              {levelInfo.title}
            </div>
          </div>
        </div>
      )}

      {/* Creator Mode Unlock Card */}
      {unlockedCreator && (
        <div
          className="card"
          style={{
            padding: 'var(--space-6)',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, #2D1B69 0%, #15112B 100%)',
            color: 'white',
            marginBottom: 'var(--space-5)',
            boxShadow: 'var(--shadow-xl)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '-30px',
              right: '-30px',
              width: '120px',
              height: '120px',
              background: 'radial-gradient(circle, rgba(255, 77, 141, 0.4) 0%, transparent 70%)',
              borderRadius: '50%'
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontSize: '1.3rem' }}>ðŸ”“</span>
            <span style={{ fontWeight: 800, letterSpacing: '0.06em', fontSize: 'var(--text-sm)', color: '#00D2B4' }}>
              CREATOR MODE UNLOCKED
            </span>
          </div>

          <h3 className="text-h2" style={{ color: 'white', marginBottom: '8px' }}>
            You can now create your own challenge!
          </h3>
          <p style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: 'var(--text-sm)', maxWidth: '400px', margin: '0 auto' }}>
            Publish a fun challenge, see real people accept it, and watch your creator stats climb.
          </p>
        </div>
      )}

      {/* Verified Achievement Certificate & Brag Section */}
      {showShareSection && (
        <div style={{ marginBottom: 'var(--space-5)', animation: 'cardSlideIn 0.3s ease-out' }}>
          {/* Certificate Card */}
          <div
            style={{
              borderRadius: 'var(--radius-2xl)',
              background: 'linear-gradient(135deg, rgba(28, 16, 51, 0.96) 0%, rgba(18, 12, 38, 0.98) 100%)',
              border: '2px solid transparent',
              backgroundImage: 'linear-gradient(135deg, #1C1033, #150F28), linear-gradient(135deg, #6D3DF5, #FF4D8D, #00D2B4, #FFB800)',
              backgroundOrigin: 'border-box',
              backgroundClip: 'padding-box, border-box',
              padding: 'var(--space-5)',
              color: 'white',
              boxShadow: '0 16px 36px rgba(109, 61, 245, 0.25)',
              position: 'relative',
              overflow: 'hidden',
              marginBottom: 'var(--space-4)'
            }}
          >
            {/* Top Seal / Badge */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #00D2B4 0%, #2979FF 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 12px rgba(0, 210, 180, 0.5)'
                  }}
                >
                  <ShieldCheck size={18} color="white" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '10px', fontWeight: 900, letterSpacing: '0.12em', color: '#00D2B4', textTransform: 'uppercase' }}>
                    Officially Verified
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255, 255, 255, 0.8)' }}>
                    SocialOP Challenge Proof
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#FFB800',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Trophy size={13} color="#FFB800" />
                <span>CERTIFICATE</span>
              </div>
            </div>

            {/* Challenge Title */}
            <div style={{ textAlign: 'left', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.6)', fontWeight: 600 }}>
                  CHL-{challenge.id.slice(0, 6).toUpperCase()}
                </span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white', margin: 0, lineHeight: 1.3 }}>
                {challenge.title}
              </h3>
            </div>

            {/* Certificate Metrics Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
                padding: '10px',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                marginBottom: '14px'
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 700 }}>XP EARNED</div>
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#FFB800' }}>+{xpEarned}</div>
              </div>
              <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(255, 255, 255, 0.1)', borderRight: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <div style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 700 }}>REWARD</div>
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#FF4D8D' }}>+{creditsEarned} Cr</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 700 }}>STATUS</div>
                <div style={{ fontSize: '13px', fontWeight: 900, color: '#00D2B4' }}>PASSED âœ“</div>
              </div>
            </div>

            {/* Brag caption preview */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.8)',
                textAlign: 'left',
                lineHeight: 1.45,
                marginBottom: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase' }}>
                  Brag Caption
                </span>
                <button
                  onClick={handleCopyShareText}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#00D2B4',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {copiedShareText ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedShareText ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              {bragText}
            </div>

            {/* Brag Action Buttons Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '8px',
                marginBottom: '10px'
              }}
            >
              <button
                onClick={handleShareTwitter}
                className="btn btn-sm"
                style={{
                  background: '#000000',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '8px 4px',
                  gap: '4px'
                }}
              >
                <span style={{ fontWeight: 900, fontSize: '14px' }}>ð•</span>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>Post on X</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="btn btn-sm"
                style={{
                  background: '#25D366',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '8px 4px',
                  gap: '4px'
                }}
              >
                <span style={{ fontSize: '14px' }}>ðŸ’¬</span>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>WhatsApp</span>
              </button>

              <button
                onClick={handleShareInstagram}
                className="btn btn-sm"
                style={{
                  background: 'linear-gradient(45deg, #F58529, #DD2A7B, #8134AF)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '8px 4px',
                  gap: '4px'
                }}
              >
                <span style={{ fontSize: '14px' }}>ðŸ“¸</span>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>Instagram</span>
              </button>

              <button
                onClick={handleShareSnapchat}
                className="btn btn-sm"
                style={{
                  background: '#FFFC00',
                  color: '#000000',
                  border: 'none',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '8px 4px',
                  gap: '4px'
                }}
              >
                <span style={{ fontSize: '14px' }}>ðŸ‘»</span>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>Snapchat</span>
              </button>
            </div>

            {/* Copy Link and More Options Bar */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={handleCopyLink}
                className="btn btn-secondary btn-sm"
                style={{
                  flex: 1,
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '12px',
                  fontWeight: 700,
                  gap: '6px'
                }}
              >
                {copiedLink ? <Check size={14} color="#00D2B4" /> : <Copy size={14} />}
                <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
              </button>

              <button
                onClick={() => {
                  setShareModalTab('qr');
                  setShowShareModal(true);
                }}
                className="btn btn-secondary btn-sm"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '12px',
                  fontWeight: 700,
                  gap: '6px'
                }}
              >
                <QrCode size={14} />
                <span>QR Code</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ShareModal
        challenge={challenge}
        isOpen={showShareModal}
        initialTab={shareModalTab}
        onClose={() => setShowShareModal(false)}
      />

      {/* CTA Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <Button
          variant="primary"
          size="xl"
          onClick={onCreateChallenge}
          icon={<Plus size={22} strokeWidth={3} />}
          fullWidth
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
            fontSize: '1.05rem',
            fontWeight: 800
          }}
        >
          Create Challenge
        </Button>

        <Button
          variant="secondary"
          size="lg"
          onClick={onNextChallenge}
          icon={<ArrowRight size={18} />}
          iconPosition="right"
          fullWidth
        >
          Next Challenge
        </Button>
      </div>
    </div>
  );
};
