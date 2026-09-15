import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { ChallengeHeroCard } from '../components/challenge/ChallengeHeroCard';
import { ChallengeCard } from '../components/challenge/ChallengeCard';
import { ProofCard } from '../components/showcase/ProofCard';
import { RecommendedForYouSection } from '../components/discovery/RecommendedForYouSection';
import { getPersonalizedRecommendations } from '../services/recommendationService';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { challengeService } from '../services/challengeService';
import type { Challenge, DumpFeedbackReason, CommunityProof } from '../types';
import { Plus, ArrowRight, Sparkles, X, Tag, Camera, Flame, Compass, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { OrbitPulseTicker } from '../components/common/OrbitPulseTicker';
import { platformStatsService } from '../services/platformStatsService';
import { activateOnKey } from '../utils/a11y';

export const HomeView: React.FC = () => {
  const { 
    user,
    isGuest, 
    navigateTo, 
    acceptChallenge, 
    dumpChallenge, 
    activeChallenge, 
    requireAuth,
    selectedCategory,
    setSelectedCategory
  } = useApp();
  const { showToast } = useToast();
  
  const [heroChallenge, setHeroChallenge] = useState<Challenge | undefined>(() => challengeService.getNextChallenge());
  const [animState, setAnimState] = useState<'idle' | 'dumping' | 'entering' | 'accepting'>('idle');
  const [showcaseProofs, setShowcaseProofs] = useState<CommunityProof[]>(() => 
    challengeService.getCommunityProofs().slice(0, 3)
  );

  // Mirror animState in a ref so the re-entrancy guard reads the current value,
  // not a stale closure (A11). Track all pending animation timers so they can be
  // cancelled on unmount (A10).
  const animStateRef = useRef(animState);
  useEffect(() => { animStateRef.current = animState; }, [animState]);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter(t => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);
  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  const allChallenges = challengeService.getAllChallenges();
  const trendingChallenges = challengeService.getTrendingChallenges().slice(0, 4);

  const heroRankedMeta = React.useMemo(() => {
    if (!heroChallenge) return null;
    const ranked = challengeService.getRankedChallenges({ limit: 12 });
    return ranked.find(r => r.challenge.id === heroChallenge.id);
    // `user` is intentionally a dependency: getRankedChallenges reads the user's
    // preference profile internally, so the hero's ranking metadata must refresh
    // when the profile changes even though `user` isn't referenced in the body (C14).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroChallenge, user]);

  const personalizedRecommendations = React.useMemo(() => {
    return getPersonalizedRecommendations(user, 3);
  }, [user]);

  // Filtered challenges if user selected a category in the sidebar
  const categoryFilteredChallenges = selectedCategory !== 'all' 
    ? allChallenges.filter(c => c.category === selectedCategory) 
    : [];

  const handleHeroDump = useCallback((challengeId: string, reason?: DumpFeedbackReason) => {
    // Read the live value via ref so rapid key-repeats don't slip past a stale
    // closure guard (A11).
    if (animStateRef.current !== 'idle') return;
    const dumped = heroChallenge;
    setAnimState('dumping');
    scheduleTimer(() => {
      const next = dumpChallenge(challengeId, reason, () => {
        // Undo path: restore the dumped challenge and settle back to idle.
        if (dumped) {
          setHeroChallenge(dumped);
          setAnimState('entering');
          scheduleTimer(() => setAnimState('idle'), 300);
        }
      });
      setHeroChallenge(next);
      setAnimState('entering');
      scheduleTimer(() => setAnimState('idle'), 300);
    }, 250);
  }, [dumpChallenge, heroChallenge, scheduleTimer]);

  // Keyboard fast browsing: Pressing ArrowDown or 'd' rolls the next challenge
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      if ((e.key === 'ArrowDown' || e.key === 'd' || e.key === 'D') && heroChallenge) {
        e.preventDefault();
        handleHeroDump(heroChallenge.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [heroChallenge, handleHeroDump]);

  const handleHeroAccept = async (challengeId: string) => {
    if (animStateRef.current !== 'idle') return;
    setAnimState('accepting');
    const ok = await acceptChallenge(challengeId);
    if (ok) {
      scheduleTimer(() => {
        setAnimState('idle');
        navigateTo('active');
      }, 350);
    } else {
      setAnimState('idle');
    }
  };

  const handleProofReact = (proofId: string, type: 'like' | 'fire') => {
    const updated = challengeService.toggleProofReaction(proofId, type);
    if (updated) {
      setShowcaseProofs(prev => prev.map(p => (p.id === proofId ? { ...updated } : p)));
      if (type === 'fire') {
        showToast('Dropped fire on proof! ðŸ”¥', 'success', { duration: 1500 });
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Active Mission Alert Banner (If user has an active challenge) */}
      {activeChallenge && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigateTo('active')}
          onKeyDown={activateOnKey(() => navigateTo('active'))}
          className="card"
          style={{
            padding: '10px 16px',
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, #FFF3EB 0%, #FFE4D1 100%)',
            border: '1.5px solid rgba(255, 138, 61, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem', animation: 'bounceSubtle 1.5s infinite' }}>ðŸ”¥</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '10px', color: 'var(--color-orange)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                ORBIT IN PROGRESS
              </div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-xs)', color: 'var(--color-text-primary)' }}>
                "{activeChallenge.title.slice(0, 50)}..."
              </div>
            </div>
          </div>
          <Button variant="accent-pink" size="sm" icon={<ArrowRight size={13} />} iconPosition="right" style={{ fontSize: '11px', padding: '4px 10px' }}>
            Continue
          </Button>
        </div>
      )}

      {/* Real-time Orbit Community Pulse Ticker */}
      <OrbitPulseTicker />

      {/* Active Category Filter Pill if Selected in Sidebar */}
      {selectedCategory !== 'all' && (
        <div
          style={{
            padding: '8px 14px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-primary-bg)',
            border: '1.5px solid var(--color-primary-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Tag size={14} color="var(--color-primary)" />
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary)' }}>
              Category: <strong style={{ textTransform: 'capitalize' }}>#{selectedCategory}</strong> ({categoryFilteredChallenges.length} challenges)
            </span>
          </div>

          <button
            onClick={() => setSelectedCategory('all')}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 800, gap: '4px', padding: '2px 8px' }}
          >
            <X size={13} />
            <span>Clear</span>
          </button>
        </div>
      )}

      {/* Category Filter Results Section (If a specific category is active) */}
      {selectedCategory !== 'all' && (
        <section>
          {categoryFilteredChallenges.length === 0 ? (
            <EmptyState
              variant="minimal"
              icon="ðŸ”"
              title="No challenges in this category"
              description={`There are currently no active missions filed under #${selectedCategory}.`}
              actionText="Reset Filter"
              onAction={() => setSelectedCategory('all')}
              secondaryActionText="Create One"
              onSecondaryAction={() => navigateTo('create')}
            />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 'var(--space-4)'
              }}
            >
              {categoryFilteredChallenges.map(challenge => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  onAccept={id => {
                    acceptChallenge(id);
                    navigateTo('active');
                  }}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 1. HERO SECTION: IMMEDIATE INTERACTION WITH NEW CHALLENGE */}
      <section>
        {/* Personal Greeting Header */}
        <div style={{ marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h1 className="text-h2" style={{ color: 'var(--color-text-primary)', fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
              Hey {isGuest ? 'Orbiter' : user.displayName.split(' ')[0]} ðŸ‘‹
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button 
              onClick={() => navigateTo('discovery')}
              className="badge" 
              style={{ 
                backgroundColor: 'var(--color-primary-bg)', 
                color: 'var(--color-primary)', 
                fontWeight: 800, 
                fontSize: '11px', 
                gap: '6px',
                cursor: 'pointer',
                border: '1px solid rgba(109, 61, 245, 0.25)',
                padding: '6px 14px',
                borderRadius: '999px',
                transition: 'all 0.15s ease',
                boxShadow: '0 2px 8px rgba(109, 61, 245, 0.15)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                e.currentTarget.style.color = '#FFFFFF';
                e.currentTarget.style.transform = 'scale(1.04)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'var(--color-primary-bg)';
                e.currentTarget.style.color = 'var(--color-primary)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <span>ðŸ§­</span> EXPLORE â†’
            </button>
          </div>
        </div>

        {heroChallenge ? (
          <ChallengeHeroCard
            challenge={heroChallenge}
            onAccept={handleHeroAccept}
            onDump={handleHeroDump}
            animState={animState}
            matchBadge={heroRankedMeta?.matchBadge}
            matchReason={heroRankedMeta?.matchReason}
            matchScore={heroRankedMeta?.finalScore}
            bucket={heroRankedMeta?.bucket}
          />
        ) : (
          <EmptyState
            variant="orbit"
            icon="ðŸŒŒ"
            title="Your orbit is empty"
            description="Let's find something worth creating. You've reviewed all active recommendations!"
            actionText="Find a Challenge"
            onAction={() => navigateTo('discovery')}
            secondaryActionText="Launch Challenge"
            onSecondaryAction={() => navigateTo('create')}
          />
        )}
      </section>

      {/* 2. TRENDING CHALLENGES SECTION (When available) */}
      {trendingChallenges.length > 0 && (
        <section>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 'var(--space-3)'
            }}
          >
            <h2 className="text-h2" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '1.15rem' }}>
              <Flame size={18} color="var(--color-orange)" /> Trending Now
            </h2>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateTo('discovery')}
              icon={<ArrowRight size={13} />}
              iconPosition="right"
              style={{ fontSize: '11px', padding: '4px 8px' }}
            >
              View All
            </Button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 'var(--space-3)'
            }}
          >
            {trendingChallenges.map(challenge => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                onAccept={id => {
                  acceptChallenge(id);
                  navigateTo('active');
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. SHOWCASE CONTENT SECTION (COMMUNITY PROOFS - When available) */}
      {showcaseProofs.length > 0 && (
        <section>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 'var(--space-3)'
            }}
          >
            <h2 className="text-h2" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '1.15rem' }}>
              <Camera size={18} color="var(--color-pink)" /> Community Proof
            </h2>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateTo('showcase')}
              icon={<ArrowRight size={13} />}
              iconPosition="right"
              style={{ fontSize: '11px', padding: '4px 8px' }}
            >
              Proof Feed
            </Button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 'var(--space-3)'
            }}
          >
            {showcaseProofs.map(proof => (
              <ProofCard
                key={proof.id}
                proof={proof}
                onReact={handleProofReact}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4. PERSONALIZED RECOMMENDATIONS (FOR YOUR ORBIT - When available) */}
      {personalizedRecommendations.length > 0 && (
        <RecommendedForYouSection
          recommendations={personalizedRecommendations}
          onAccept={id => {
            acceptChallenge(id);
            navigateTo('active');
          }}
          onExploreAll={() => navigateTo('discovery')}
        />
      )}

      {/* 5. PLATFORM RECORDS STAT BAR & CREATOR CTA */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {/* Sleek 2-Metric Genuine Platform Stats Bar */}
        <div
          className="card"
          style={{
            padding: '16px 20px',
            borderRadius: 'var(--radius-xl)',
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px',
            alignItems: 'center',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {/* 1. Available Missions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '6px 8px',
              borderRight: '1px solid var(--color-border)'
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                backgroundColor: 'var(--color-primary-bg)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Compass size={22} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-primary)', lineHeight: 1.1 }}>
                {platformStatsService.getTotalChallenges()}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '3px' }}>
                Available Missions
              </div>
            </div>
          </div>

          {/* 2. Completion Rate */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '6px 8px'
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-success)', lineHeight: 1.1 }}>
                {platformStatsService.getTotalCompletions() + platformStatsService.getTotalDumped() > 0 
                  ? `${platformStatsService.getCompletionRate()}%` 
                  : 'â€”'}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '3px' }}>
                Completion Rate
              </div>
            </div>
          </div>
        </div>

        {/* Crisp Creator CTA Card */}
        <div
          className="card"
          style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #1C1033 0%, #351A68 100%)',
            color: 'white',
            borderRadius: 'var(--radius-xl)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            boxShadow: '0 8px 24px rgba(28, 16, 51, 0.28)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 121, 176, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Sparkles size={20} color="#FF79B0" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'white' }}>
                Launch a Mission on SocialOP
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', marginTop: '2px' }}>
                Set the dare, attach bounties, and invite friends or rivals to prove their feats.
              </div>
            </div>
          </div>

          <Button
            variant="accent-pink"
            size="sm"
            onClick={() => isGuest ? requireAuth('create') : navigateTo('create')}
            icon={<Plus size={14} strokeWidth={3} />}
            style={{ fontSize: '12px', padding: '8px 18px', fontWeight: 800 }}
          >
            {isGuest ? 'Sign In & Create' : 'Create Mission'}
          </Button>
        </div>

        {/* How SocialOP Works 3-Step Ecosystem */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-3)',
            marginTop: 'var(--space-2)'
          }}
        >
          {/* Step 1 */}
          <div
            className="card"
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 900
                }}
              >
                1
              </div>
              <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--color-text-primary)' }}>
                Pick or Roll Mission
              </div>
            </div>
            <p style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.45 }}>
              Browse 150+ challenges across Video, Fitness, IRL, Meme, and Creator vibes â€” or dump to roll fresh dares.
            </p>
          </div>

          {/* Step 2 */}
          <div
            className="card"
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(236, 72, 153, 0.12)',
                  color: 'var(--color-pink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 900
                }}
              >
                2
              </div>
              <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--color-text-primary)' }}>
                Drop Public Social Link
              </div>
            </div>
            <p style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.45 }}>
              Post your proof to TikTok, Reels, YouTube Shorts, or X and submit the public link for instant verification.
            </p>
          </div>

          {/* Step 3 */}
          <div
            className="card"
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  color: 'var(--color-success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 900
                }}
              >
                3
              </div>
              <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--color-text-primary)' }}>
                Climb the Orbit Ranks
              </div>
            </div>
            <p style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.45 }}>
              Earn Social XP, keep streaks alive with Streak Freezes, unlock Cosmic Trophies, and top the leaderboard.
            </p>
          </div>
        </div>

        {/* Trust & Safety Protocol Badging */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '14px',
            padding: '10px 14px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'rgba(109, 61, 245, 0.04)',
            border: '1px dashed var(--color-border)',
            fontSize: '11px',
            color: 'var(--color-text-muted)'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <ShieldCheck size={14} color="var(--color-primary)" />
            <strong style={{ color: 'var(--color-text-primary)' }}>100% Public Verification</strong>
          </span>
          <span>â€¢</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Zap size={14} color="var(--color-orange)" />
            <strong style={{ color: 'var(--color-text-primary)' }}>Realtime AI & Community Moderation</strong>
          </span>
          <span>â€¢</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <CheckCircle2 size={14} color="var(--color-success)" />
            <strong style={{ color: 'var(--color-text-primary)' }}>Anti-Fake Strict URL Validation</strong>
          </span>
        </div>
      </section>
    </div>
  );
};
