import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { challengeService } from '../services/challengeService';
import { ChallengeCard } from '../components/challenge/ChallengeCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ShareModal } from '../components/common/ShareModal';
import { CHALLENGE_CHAINS } from '../services/rankingEngine/challengeRankingEngine';
import type { Challenge, ChallengeCategory } from '../types';
import { 
  Sparkles, 
  Flame, 
  TrendingUp, 
  Check, 
  ArrowRight, 
  ArrowLeft
} from 'lucide-react';

type TabCategory = ChallengeCategory | 'all' | 'foryou' | 'chains';

const CATEGORY_TABS: { id: TabCategory; label: string; emoji: string }[] = [
  { id: 'all', label: 'All', emoji: '✦' },
  { id: 'foryou', label: 'For You', emoji: '✨' },
  { id: 'chains', label: 'Journeys', emoji: '🔗' },
  { id: 'social', label: 'Social', emoji: '🌟' },
  { id: 'fun', label: 'Fun', emoji: '😂' },
  { id: 'friends', label: 'Friends', emoji: '👥' },
  { id: 'conversation', label: 'Banter', emoji: '💬' },
  { id: 'creative', label: 'Creative', emoji: '🎨' },
  { id: 'photo', label: 'Photo', emoji: '📸' },
  { id: 'video', label: 'Video', emoji: '🎥' }
];

type SortOption = 'viral' | 'active' | 'completion' | 'newest';

export interface DiscoveryFeedViewProps {
  initialMode?: string;
}

export const DiscoveryFeedView: React.FC<DiscoveryFeedViewProps> = ({ initialMode }) => {
  const { navigateTo, acceptChallenge, user } = useApp();
  const [activeCategory, setActiveCategory] = useState<TabCategory>(initialMode === 'foryou' ? 'foryou' : 'all');
  const [sortBy, setSortBy] = useState<SortOption>('viral');
  const [selectedShareChallenge, setSelectedShareChallenge] = useState<Challenge | null>(null);

  const allChallenges = challengeService.getAllChallenges();

  const rankedFeed = useMemo(() => {
    return challengeService.getRankedChallenges({
      mode: 'for_you',
      limit: allChallenges.length
    });
  }, [user, allChallenges]);

  const personalizedMap = useMemo(() => {
    const map = new Map<string, { score: number; reason: string; badge: string; bucket: string }>();
    rankedFeed.forEach(r => {
      map.set(r.challenge.id, {
        score: r.finalScore,
        reason: r.matchReason,
        badge: r.matchBadge,
        bucket: r.bucket
      });
    });
    return map;
  }, [rankedFeed]);

  const chainMap = useMemo(() => new Map(CHALLENGE_CHAINS.map(c => [c.challengeId, c])), []);

  const filteredAndSorted = useMemo(() => {
    if (activeCategory === 'chains') {
      const chainChallengeIds = new Set(CHALLENGE_CHAINS.map(c => c.challengeId));
      return allChallenges.filter(c => chainChallengeIds.has(c.id));
    }

    if (activeCategory === 'foryou') {
      return rankedFeed.map(r => r.challenge);
    }

    const base = allChallenges.filter(c => {
      if (activeCategory !== 'all' && c.category !== activeCategory) return false;
      return true;
    });

    return base.sort((a, b) => {
      if (sortBy === 'viral') {
        return (b.acceptedCount + b.completedCount * 1.5) - (a.acceptedCount + a.completedCount * 1.5);
      }
      if (sortBy === 'active') {
        return b.activeCount - a.activeCount;
      }
      if (sortBy === 'completion') {
        const rateA = a.completedCount / (a.completedCount + a.dumpedCount || 1);
        const rateB = b.completedCount / (b.completedCount + b.dumpedCount || 1);
        return rateB - rateA;
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });
  }, [allChallenges, activeCategory, sortBy, rankedFeed]);

  const topTrend = filteredAndSorted[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: '1200px', margin: '0 auto', width: '100%', paddingBottom: '80px' }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>🧭</span>
            <h1 className="text-h1" style={{ fontSize: '1.6rem', color: 'var(--color-text-primary)' }}>
              Explore
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => navigateTo('home')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.color = 'var(--color-primary)';
              e.currentTarget.style.borderColor = 'var(--color-primary)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = 'var(--color-text-secondary)';
              e.currentTarget.style.borderColor = 'var(--color-border)';
            }}
          >
            <ArrowLeft size={13} />
            <span>Home</span>
          </button>

          <div
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-primary-bg)',
              border: '1px solid rgba(108, 61, 245, 0.25)',
              color: 'var(--color-primary)',
              fontSize: 'var(--text-xs)',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Sparkles size={14} />
            <span>{filteredAndSorted.length} Challenges</span>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '4px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        {CATEGORY_TABS.map(tab => {
          const isTabActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: isTabActive ? 800 : 600,
                background: isTabActive ? 'var(--color-primary)' : 'var(--color-surface)',
                color: isTabActive ? '#FFFFFF' : 'var(--color-text-secondary)',
                border: isTabActive ? 'none' : '1px solid var(--color-border)',
                boxShadow: isTabActive ? '0 4px 12px rgba(108, 61, 245, 0.35)' : 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* #1 Trending Spotlight Card (If available) */}
      {topTrend && (
        <div
          className="card anim-slide-in"
          style={{
            padding: 'clamp(20px, 4vw, 32px)',
            borderRadius: 'var(--radius-2xl)',
            background: 'linear-gradient(135deg, #1C1033 0%, #2A1254 100%)',
            color: 'white',
            border: '2px solid rgba(255, 184, 0, 0.4)',
            boxShadow: '0 12px 32px rgba(28, 16, 51, 0.35)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  background: 'linear-gradient(135deg, #FFB800 0%, #FF8A3D 100%)',
                  color: 'white',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '11px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                🔥 SPOTLIGHT
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: 'var(--text-xs)', color: 'rgba(255, 255, 255, 0.8)' }}>
              <span>👥 <strong>{topTrend.activeCount.toLocaleString()}</strong> active</span>
              <span>✅ <strong>{topTrend.completedCount.toLocaleString()}</strong> completed</span>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'white', marginBottom: '8px', lineHeight: 1.3 }}>
              {topTrend.title}
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.4, maxWidth: '640px' }}>
              {topTrend.description}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', paddingTop: '4px' }}>
            <Button
              variant="accent-pink"
              size="md"
              onClick={async () => {
                const ok = await acceptChallenge(topTrend.id);
                if (ok) navigateTo('active');
              }}
              icon={<Check size={18} strokeWidth={3} />}
              style={{ fontWeight: 800 }}
            >
              Accept Challenge
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => navigateTo('challenge-detail', topTrend.id)}
              icon={<ArrowRight size={16} />}
              iconPosition="right"
              style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.2)' }}
            >
              Details
            </Button>
          </div>
        </div>
      )}

      {/* Filter & Sort Toolbar */}
      <div
        className="card"
        style={{
          padding: 'var(--space-3) var(--space-4)',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-3)'
        }}
      >
        {/* Sort Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Sort Challenges:</span>
          </div>

          {/* Sort Tabs */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSortBy('viral')}
              className={`btn btn-sm ${sortBy === 'viral' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '4px 10px', gap: '4px' }}
            >
              <Flame size={12} />
              <span>Most Viral</span>
            </button>

            <button
              onClick={() => setSortBy('active')}
              className={`btn btn-sm ${sortBy === 'active' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '4px 10px', gap: '4px' }}
            >
              <TrendingUp size={12} />
              <span>Doing Now</span>
            </button>

            <button
              onClick={() => setSortBy('completion')}
              className={`btn btn-sm ${sortBy === 'completion' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '4px 10px', gap: '4px' }}
            >
              <Check size={12} />
              <span>Completion</span>
            </button>

            <button
              onClick={() => setSortBy('newest')}
              className={`btn btn-sm ${sortBy === 'newest' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '4px 10px', gap: '4px' }}
            >
              <Sparkles size={12} />
              <span>Newest</span>
            </button>
          </div>
        </div>

        {/* Category Tabs Pill Row */}
        <div 
          style={{ 
            display: 'flex', 
            gap: '6px', 
            overflowX: 'auto', 
            paddingTop: 'var(--space-2)', 
            borderTop: '1px solid var(--color-border)', 
            scrollbarWidth: 'none' 
          }}
        >
          {CATEGORY_TABS.map(tab => {
            const isSelected = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '11px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: isSelected ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                  background: isSelected ? 'var(--color-primary)' : 'var(--color-bg)',
                  color: isSelected ? '#FFFFFF' : 'var(--color-text-secondary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Challenges Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 'var(--space-4)'
        }}
      >
        {filteredAndSorted.map((challenge, index) => {
          const calculatedVelocity = challenge.activeCount > 0 ? challenge.activeCount : undefined;
          const personalizedInfo = personalizedMap.get(challenge.id);
          const chainInfo = chainMap.get(challenge.id);

          let matchBadge: string | undefined = undefined;
          let matchReason: string | undefined = undefined;

          if (activeCategory === 'chains' && chainInfo) {
            matchBadge = `🔗 Part ${chainInfo.step}/${chainInfo.totalSteps}`;
            matchReason = chainInfo.chainTitle;
          } else if (activeCategory === 'foryou' && personalizedInfo) {
            matchBadge = personalizedInfo.badge || `${personalizedInfo.score}% Match 🎯`;
            matchReason = personalizedInfo.reason;
          }

          return (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              rank={activeCategory !== 'foryou' && activeCategory !== 'chains' ? index + 1 : undefined}
              dailyVelocity={calculatedVelocity}
              matchBadge={matchBadge}
              matchReason={matchReason}
              onAccept={async id => {
                const ok = await acceptChallenge(id);
                if (ok) navigateTo('active');
              }}
            />
          );
        })}
      </div>

      {/* Empty Platform State */}
      {filteredAndSorted.length === 0 && (
        <EmptyState
          variant="orbit"
          icon={allChallenges.length === 0 ? "🚀" : "🔍"}
          title={allChallenges.length === 0 ? "Be the First Challenge Creator" : "No challenges match this filter"}
          description={
            allChallenges.length === 0
              ? "The platform is clean and ready. Launch your first social challenge or republish missions from your saved catalog!"
              : "No challenges match your active criteria. Try switching categories or clearing search filters."
          }
          actionText={allChallenges.length === 0 ? "Launch First Challenge" : "Clear All Filters"}
          onAction={allChallenges.length === 0 ? () => navigateTo('create') : () => setActiveCategory('all')}
          secondaryActionText={allChallenges.length > 0 ? "Create Challenge" : undefined}
          onSecondaryAction={allChallenges.length > 0 ? () => navigateTo('create') : undefined}
        />
      )}

      {/* Share Modal Integration */}
      {selectedShareChallenge && (
        <ShareModal
          isOpen={true}
          onClose={() => setSelectedShareChallenge(null)}
          challenge={selectedShareChallenge}
        />
      )}
    </div>
  );
};
