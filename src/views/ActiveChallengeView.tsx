import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ParticipationStats } from '../components/challenge/ParticipationStats';
import { MissionTimer } from '../components/challenge/MissionTimer';
import { ProofCard } from '../components/showcase/ProofCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ArrowLeft, CheckCircle2, RotateCcw, Share2, Lock, Flame } from 'lucide-react';
import { ShareModal } from '../components/common/ShareModal';
import { ReportModal } from '../components/safety/ReportModal';
import { ChallengeProgressPipeline } from '../components/challenge/ChallengeProgressPipeline';
import { challengeService } from '../services/challengeService';

export const ActiveChallengeView: React.FC = () => {
  const { 
    activeChallenge, 
    activeUserChallenge,
    updateChallengeProgress,
    isGuest, 
    navigateTo, 
    dumpChallenge, 
    requireAuth, 
    acceptChallenge 
  } = useApp();
  const [showShare, setShowShare] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [ctaPressed, setCtaPressed] = useState(false);

  // Accepted time calculation (memoized to avoid impure re-evaluations during render)
  const acceptedAt = useMemo(() => new Date(Date.now() - 1000 * 60 * 5).toISOString(), []);

  // Track the CTA nav delay timer so it is cancelled on unmount (A14).
  // Declared above the early return below to keep hook order stable.
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const currentStage = activeUserChallenge?.progressStage || 'accepted';
  const stageCtaLabel = currentStage === 'posted'
    ? 'VERIFY SUBMISSION NOW âœ¨'
    : currentStage === 'creating'
    ? "I'VE POSTED â†’ VERIFY LINK ðŸš€"
    : 'SUBMIT PROOF âœ¨';

  if (!activeChallenge) {
    return (
      <EmptyState
        icon="ðŸŽ¯"
        title="No active challenge"
        description="You don't have an active orbit right now. Jump in and get an exciting social challenge to complete!"
        actionText="GET A CHALLENGE"
        onAction={() => navigateTo('home')}
      />
    );
  }

  // Top showcase proofs for this particular task
  const proofs = challengeService.getCommunityProofs(activeChallenge.id);

  // Fallback trending proofs for inspiration if this task has no proofs yet
  const trendingProofs = challengeService.getCommunityProofs()
    .filter(p => p.challengeId !== activeChallenge.id)
    .slice(0, 2);

  // Other tasks to explore
  const otherChallenges = challengeService.getAllChallenges()
    .filter(c => c.id !== activeChallenge.id)
    .slice(0, 3);

  const handleDump = () => {
    const dumpedId = activeChallenge.id;
    dumpChallenge(dumpedId, undefined, async () => {
      // Await the re-accept before navigating so 'active' doesn't render before
      // the challenge is restored (A13).
      await acceptChallenge(dumpedId);
      navigateTo('active');
    });
    navigateTo('home');
  };

  const handleCompleteClick = () => {
    if (isGuest) {
      requireAuth('verify');
    } else {
      setCtaPressed(true);
      navTimerRef.current = setTimeout(() => {
        navigateTo('verify');
      }, 200);
    }
  };

  const handleSwitchMission = async (challengeId: string) => {
    await acceptChallenge(challengeId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <div style={{ maxWidth: '740px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', paddingBottom: '100px' }}>
        {/* Navigation / Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={() => navigateTo('home')}
            className="btn btn-ghost btn-sm"
            style={{ gap: '6px' }}
          >
            <ArrowLeft size={18} />
            <span>Home</span>
          </button>

          <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 800 }}>
            IN PROGRESS
          </span>
        </div>

        {/* Mission Timer */}
        <MissionTimer
          acceptedAt={acceptedAt}
        />

        {/* Challenge Progress Pipeline */}
        <ChallengeProgressPipeline
          challengeId={activeChallenge.id}
          currentStage={activeUserChallenge?.progressStage || 'accepted'}
          timestamps={activeUserChallenge?.progressTimestamps}
          onAdvanceStage={(stage) => updateChallengeProgress(activeChallenge.id, stage)}
          onVerifyClick={handleCompleteClick}
        />

        {/* Main Active Task Card */}
        <div
          className="card anim-slide-in"
          style={{
            padding: 'clamp(24px, 5vw, 40px)',
            borderRadius: 'var(--radius-2xl)',
            border: '2px solid var(--color-primary-light)',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF8FE 100%)',
            boxShadow: 'var(--shadow-xl)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.4rem' }}>ðŸŽ¯</span>
              <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'capitalize' }}>
                #{activeChallenge.category}
              </span>
            </div>

            <button
              onClick={() => setShowShare(true)}
              className="btn-icon btn-ghost"
              style={{ borderRadius: '50%', width: '38px', height: '38px' }}
              title="Share"
            >
              <Share2 size={18} />
            </button>
          </div>

          <h1 className="text-h1" style={{ color: 'var(--color-text-primary)', marginBottom: 'var(--space-3)' }}>
            {activeChallenge.title}
          </h1>

          <p className="text-body" style={{ fontSize: 'var(--text-base)', marginBottom: activeChallenge.platform === 'universal' ? 'var(--space-3)' : 'var(--space-6)' }}>
            {activeChallenge.description}
          </p>

          {activeChallenge.platform === 'universal' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                background: 'var(--color-primary-bg)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-primary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                marginBottom: 'var(--space-6)',
                border: '1px solid rgba(109, 61, 245, 0.2)'
              }}
            >
              <span>ðŸŒ</span>
              <span>Universal Challenge: Complete this prompt on TikTok, Instagram, X, WhatsApp, or in real life!</span>
            </div>
          )}

          {/* Social Proof Bar */}
          <div
            style={{
              padding: 'var(--space-3) var(--space-4)',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              marginBottom: 'var(--space-6)'
            }}
          >
            <ParticipationStats
              activeCount={activeChallenge.activeCount}
              completedCount={activeChallenge.completedCount}
              size="md"
            />
          </div>

          {/* Guest conversion banner hint */}
          {isGuest && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-bg)',
                border: '1px solid rgba(109, 61, 245, 0.25)',
                marginBottom: 'var(--space-6)',
                fontSize: 'var(--text-xs)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--color-primary)',
                fontWeight: 600
              }}
            >
              <Lock size={15} style={{ flexShrink: 0 }} />
              <span>Complete on your social account and submit your link to claim your +100 Social XP reward.</span>
            </div>
          )}

          {/* Desktop Action CTAs */}
          <div className="desktop-actions" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <Button
              variant="primary"
              size="xl"
              onClick={handleCompleteClick}
              icon={<CheckCircle2 size={24} strokeWidth={2.8} />}
              fullWidth
              style={{
                fontSize: '1.18rem',
                fontWeight: 800,
                letterSpacing: '0.04em',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                border: 'none',
                boxShadow: '0 8px 24px rgba(16, 185, 129, 0.35)',
                transform: ctaPressed ? 'scale(0.98)' : 'scale(1)',
                transition: 'transform 0.15s ease'
              }}
            >
              {stageCtaLabel}
            </Button>

            <Button
              variant="dump"
              size="lg"
              onClick={handleDump}
              icon={<RotateCcw size={18} />}
              fullWidth
            >
              SKIP THIS TASK
            </Button>
          </div>
        </div>

        {/* SECTION 1: TOP SHOWCASE OF THIS PARTICULAR TASK */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.25rem' }}>ðŸ“¸</span>
                <h3 className="text-h2" style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>
                  Top Showcase for this Task
                </h3>
              </div>
              <p className="text-body-sm" style={{ margin: '2px 0 0 0', color: 'var(--color-text-secondary)', fontSize: '12px' }}>
                Verified proof submissions from orbiters who completed "{activeChallenge.title}"
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateTo('showcase')}
              style={{ fontSize: '12px', fontWeight: 700 }}
            >
              Full Feed â†’
            </Button>
          </div>

          {proofs.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 'var(--space-4)'
              }}
            >
              {proofs.map(proof => (
                <ProofCard
                  key={proof.id}
                  proof={proof}
                  showChallengeLink={false}
                />
              ))}
            </div>
          ) : (
            <div
              style={{
                padding: 'var(--space-5)',
                borderRadius: 'var(--radius-xl)',
                backgroundColor: 'var(--color-surface)',
                border: '1.5px dashed var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '12px'
              }}
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(109, 61, 245, 0.1)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.3rem'
                }}
              >
                ðŸŒŸ
              </div>
              <div>
                <strong style={{ fontSize: '14px', color: 'var(--color-text-primary)' }}>
                  Be the first to feature on this task's showcase!
                </strong>
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '4px 0 0 0' }}>
                  Complete this prompt on social media, paste your link, and get verified recognition right here.
                </p>
              </div>

              {/* Trending community inspiration proofs */}
              {trendingProofs.length > 0 && (
                <div style={{ width: '100%', marginTop: 'var(--space-2)', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '8px', letterSpacing: '0.06em' }}>
                    <Flame size={13} color="#FF79B0" /> Trending Proofs from the Community
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: 'var(--space-3)'
                    }}
                  >
                    {trendingProofs.map(proof => (
                      <ProofCard
                        key={proof.id}
                        proof={proof}
                        showChallengeLink={true}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* SECTION 2: OTHER TASKS TO EXPLORE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.25rem' }}>ðŸ§­</span>
              <div>
                <h3 className="text-h2" style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>
                  Other Tasks to Explore
                </h3>
                <p className="text-body-sm" style={{ margin: '2px 0 0 0', color: 'var(--color-text-secondary)', fontSize: '12px' }}>
                  Looking for a different vibe? Switch to other trending tasks in your orbit
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateTo('discovery')}
              style={{ fontSize: '12px', fontWeight: 700 }}
            >
              Explore Feed â†’
            </Button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
            {otherChallenges.map(c => (
              <div
                key={c.id}
                style={{
                  padding: '18px 20px',
                  borderRadius: 'var(--radius-xl)',
                  backgroundColor: 'var(--color-surface)',
                  border: '1.5px solid var(--color-border)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="badge" style={{ fontSize: '11px', color: 'var(--color-text-secondary)', background: 'var(--color-bg)', fontWeight: 700, textTransform: 'capitalize' }}>
                        #{c.category}
                      </span>
                    </div>
                  </div>

                  <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', fontWeight: 800, color: 'var(--color-text-primary)', lineHeight: 1.35 }}>
                    {c.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.45 }}>
                    {c.description.slice(0, 95)}...
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid var(--color-border)' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                    ðŸ‘¥ {c.acceptedCount.toLocaleString()} orbiters
                  </span>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSwitchMission(c.id)}
                    style={{ fontSize: '11.5px', fontWeight: 800, padding: '6px 14px' }}
                  >
                    Switch to This
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Floating Action Bar */}
      <div
        className="mobile-floating-bar"
        style={{
          position: 'fixed',
          bottom: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: '720px',
          padding: '12px 16px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-surface-translucent)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.1), 0 0 0 1px var(--color-border)',
          display: 'none',
          gap: 'var(--space-2)',
          zIndex: 50,
          animation: 'slideUpFromBottom 0.3s ease-out'
        }}
      >
        <Button
          variant="primary"
          size="lg"
          onClick={handleCompleteClick}
          icon={<CheckCircle2 size={20} strokeWidth={2.8} />}
          fullWidth
          style={{
            fontSize: '0.95rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            border: 'none'
          }}
        >
          {stageCtaLabel}
        </Button>

        <Button
          variant="dump"
          size="md"
          onClick={handleDump}
          icon={<RotateCcw size={16} />}
          fullWidth
          style={{ fontSize: '0.85rem' }}
        >
          SKIP
        </Button>
      </div>

      <ShareModal challenge={activeChallenge} isOpen={showShare} onClose={() => setShowShare(false)} />
      <ReportModal challenge={activeChallenge} isOpen={showReport} onClose={() => setShowReport(false)} />

      <style>{`
        @media (max-width: 768px) {
          .mobile-floating-bar {
            display: flex !important;
          }
          .desktop-actions {
            display: none !important;
          }
          .swipe-hint {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
};
