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
import { Plus, ArrowRight, Sparkles, X, Tag, Camera, Flame, Compass, CheckCircle2, ShieldCheck, Zap, Star } from 'lucide-react';
import { OrbitPulseTicker } from '../components/common/OrbitPulseTicker';
import { SocialOrbit } from '../components/common/SocialOrbit';
import { PlatformStatsStrip } from '../components/common/PlatformStatsStrip';
import { platformStatsService } from '../services/platformStatsService';
import { activateOnKey } from '../utils/a11y';
import { useAcceptChallenge } from '../hooks/useAcceptChallenge';
import { CHALLENGE_CATEGORIES } from '../utils/challengeCategories';
import { PERSONA_AVATAR_PRESETS } from '../utils/personaAvatars';

export const HomeView: React.FC = () => {
  const {
    user,
    isGuest,
    navigateTo,
    dumpChallenge,
    activeChallenge,
    requireAuth,
    selectedCategory,
    setSelectedCategory
  } = useApp();
  const { showToast } = useToast();
  const { requestAccept, confirmAccept, replaceDialog } = useAcceptChallenge();
  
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

  // `getTrendingChallenges` ranks by accepted/completed counts, and every seed
  // ships those at 0 — so with no engagement `Array.sort` is stable and this row
  // is simply the first four seeds in definition order. The ranking is left
  // alone (it becomes meaningful the moment anything is accepted); only the
  // heading waits for it, so the section is never labelled "Trending" over an
  // arbitrary slice. Same class as the fresh-install no-op sorts in Discovery.
  const trendingLabel = trendingChallenges.some(
    c => c.acceptedCount + c.completedCount > 0
  )
    ? 'Trending Now'
    : 'Official Challenges';

  // Bumped by every persisted mutation, so the ranking memos below depend on the
  // data actually changing rather than on `user`'s object identity — which
  // `refreshData` rebuilds on every call, including refreshes where nothing the
  // ranking reads had moved.
  const dataVersion = challengeService.getDataVersion();

  const heroRankedMeta = React.useMemo(() => {
    void dataVersion;
    if (!heroChallenge) return null;
    const ranked = challengeService.getRankedChallenges({ limit: 12 });
    return ranked.find(r => r.challenge.id === heroChallenge.id);
  }, [heroChallenge, dataVersion]);

  const personalizedRecommendations = React.useMemo(() => {
    // Depends on `user` because it is an argument here, though
    // `getPersonalizedRecommendations` documents the parameter as unused — the
    // ranking reads the active user from challengeService. Left as-is: the
    // dependency list is complete for what the body references.
    return getPersonalizedRecommendations(user, 3);
  }, [user]);


  // These two memoised calls above are deliberately NOT merged into one ranking
  // pass. They would agree today only because `RankingPipelineOptions.mode` is
  // never read by the engine — all five modes return the same order — so `limit` is
  // the sole variable and the interleave is prefix-stable. Collapsing them would
  // hard-code that quirk into this view and silently break the day `mode` starts
  // meaning something.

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
    const ok = await confirmAccept(challengeId);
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
        showToast('Dropped fire on proof! 🔥', 'success', { duration: 1500 });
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
            background: 'linear-gradient(135deg, rgba(255, 122, 0, 0.12) 0%, rgba(255, 77, 141, 0.10) 100%)',
            border: '1.5px solid rgba(255, 122, 0, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem', animation: 'bounceSubtle 1.5s infinite' }}>🔥</span>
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
              icon="🔍"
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
                  onAccept={requestAccept}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 1. HERO SECTION: SOCIAL ORBIT ECOSYSTEM & IMMEDIATE INTERACTION */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {/* Flagship Cosmic Hero Stage */}
        <div className="hero-stage">
          <div className="hero-grid">
            {/* Left Column: Vision, Headline, CTAs, Social Proof */}
            <div className="hero-content">
              {/* Creator Live Status Pill */}
              <div className="hero-badge-pill" role="status">
                <span className="live-pulse-dot" aria-hidden="true" />
                <span className="hero-sub-pill">
                  <span>🪐</span>
                  <span>LIVE NETWORK</span>
                </span>
                <span style={{ opacity: 0.4 }}>•</span>
                <span>Hey {isGuest ? 'Orbiter' : user.displayName.split(' ')[0]}</span>
                <Sparkles size={14} color="var(--accent-gold)" />
              </div>

              {/* Display Headline */}
              <h1 className="hero-headline">
                Discover Challenges. Create. Inspire.{' '}
                <span className="text-gradient-orbit">Repeat.</span>
              </h1>

              {/* Supporting Copy */}
              <p className="hero-copy">
                Turn your creative spark into viral momentum. Discover trending challenges, collaborate with creators worldwide, and prove your skills to climb the cosmic ranks.
              </p>

              {/* Hero CTAs */}
              <div className="hero-cta-group">
                <Button
                  variant="primary"
                  size="lg"
                  icon={<Compass size={18} />}
                  onClick={() => navigateTo('discovery')}
                  style={{
                    borderRadius: 'var(--radius-full)',
                    padding: '13px 26px',
                    fontWeight: 800,
                    boxShadow: '0 4px 18px rgba(109, 61, 245, 0.35)',
                  }}
                >
                  Explore Challenges
                </Button>
                <Button
                  variant="glass"
                  size="lg"
                  icon={<Plus size={18} />}
                  onClick={() => navigateTo(user.creatorUnlocked ? 'create' : 'discovery')}
                  style={{
                    borderRadius: 'var(--radius-full)',
                    padding: '13px 24px',
                    fontWeight: 700,
                  }}
                >
                  Create a Challenge
                </Button>
              </div>

              {/* Creator Social Proof Strip */}
              <div className="hero-proof-bar">
                <div className="hero-avatar-stack" aria-label="Active community creators">
                  {PERSONA_AVATAR_PRESETS.slice(0, 4).map((p) => (
                    <img
                      key={p.id}
                      src={p.url}
                      alt={p.label}
                      className="hero-avatar-item"
                      title={p.label}
                    />
                  ))}
                </div>
                <div className="hero-proof-info">
                  <div className="hero-proof-stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={13} fill="var(--accent-gold)" color="var(--accent-gold)" />
                    ))}
                    <span style={{ marginLeft: '4px', color: 'var(--text-primary)' }}>4.9/5</span>
                  </div>
                  <span className="hero-proof-subtext">
                    14,200+ Creators Active • Verified XP Proofs
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Social Orbit Network & Floating Chips */}
            <div className="hero-orbit-stage">
              {/* Floating Gamified Badge 1: Top-Right */}
              <div className="hero-floating-chip top-right" role="status" aria-label="Trending Mission POV Comedy with 14.2K orbiters">
                <div
                  className="hero-floating-chip-icon"
                  style={{ background: 'rgba(255, 107, 0, 0.15)', color: 'var(--accent-orange)' }}
                >
                  <Flame size={17} />
                </div>
                <div className="hero-floating-chip-body">
                  <span className="hero-floating-chip-label">Trending Now</span>
                  <span className="hero-floating-chip-val">POV Comedy • 14.2K</span>
                </div>
              </div>

              {/* Scalable Orbit Centerpiece (Container auto-measured via ResizeObserver).
                  Size is the ceiling, not the size: the stage dictates the final square. */}
              <SocialOrbit size={460} />

              {/* Floating Gamified Badge 2: Bottom-Left */}
              <div className="hero-floating-chip bottom-left" role="status" aria-label="Bounty reward +150 XP for verified proof">
                <div
                  className="hero-floating-chip-icon"
                  style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)' }}
                >
                  <Zap size={17} />
                </div>
                <div className="hero-floating-chip-body">
                  <span className="hero-floating-chip-label">Active Bounty</span>
                  <span className="hero-floating-chip-val">+150 XP • Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Phase 12: Reusable Honest Platform Stats Strip */}
        <PlatformStatsStrip />

        {/* Mission Queue: Next Challenge */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
            <span className="text-caption" style={{ fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
              ✦ MISSION QUEUE
            </span>
          </div>

          {heroChallenge ? (
            <ChallengeHeroCard
              challenge={heroChallenge}
              onAccept={handleHeroAccept}
              onDump={handleHeroDump}
              animState={animState}
              matchBadge={heroRankedMeta?.matchBadge}
              matchReason={heroRankedMeta?.matchReason}
              bucket={heroRankedMeta?.bucket}
            />
          ) : (
            <EmptyState
              variant="orbit"
              icon="🌌"
              title="Your orbit is empty"
              description="Let's find something worth creating. You've reviewed all active recommendations!"
              actionText="Find a Challenge"
              onAction={() => navigateTo('discovery')}
              secondaryActionText="Launch Challenge"
              onSecondaryAction={() => navigateTo('create')}
            />
          )}
        </div>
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
              <Flame size={18} color="var(--color-orange)" /> {trendingLabel}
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
                onAccept={requestAccept}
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
          onAccept={requestAccept}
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
                  : '—'}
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
              Browse all {platformStatsService.getTotalChallenges()} challenges across {CHALLENGE_CATEGORIES.length} categories — or dump to roll fresh dares.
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
          <span>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Zap size={14} color="var(--color-orange)" />
            <strong style={{ color: 'var(--color-text-primary)' }}>Public link verification for supported platforms</strong>
          </span>
          <span>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <CheckCircle2 size={14} color="var(--color-success)" />
            <strong style={{ color: 'var(--color-text-primary)' }}>Anti-Fake Strict URL Validation</strong>
          </span>
        </div>
      </section>

      {/* Accept-guard confirmation. Rendered here because a hook cannot render its
          own node — omitting it would silently drop the replace guard on this
          screen. */}
      {replaceDialog}
    </div>
  );
};
