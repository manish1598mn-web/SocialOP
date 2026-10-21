import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { challengeService } from '../services/challengeService';
import { ChallengeCard } from '../components/challenge/ChallengeCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ShareModal } from '../components/common/ShareModal';
import { CategoryScroller } from '../components/challenge/CategoryScroller';
import { getCategoryColor } from '../utils/colors';
import type { Challenge } from '../types';
import { useAcceptChallenge } from '../hooks/useAcceptChallenge';
import {
  Sparkles,
  Flame,
  TrendingUp,
  Check,
  Clock,
  ArrowRight,
  ArrowLeft,
  Zap
} from 'lucide-react';

/**
 * "For You" is an ordering, not a category, so it lives here rather than among the
 * category filters. It used to be a category tab, which meant it competed with the
 * sort control that sits directly beside it — and won: the sort buttons were still
 * rendered but silently ignored whenever that tab was selected.
 */
type SortOption = 'for_you' | 'viral' | 'gravity' | 'active' | 'completion' | 'newest';

export const DiscoveryFeedView: React.FC = () => {
  const { navigateTo, selectedCategory, setSelectedCategory } = useApp();
  const { requestAccept, replaceDialog } = useAcceptChallenge();
  const [sortBy, setSortBy] = useState<SortOption>('viral');
  const [selectedShareChallenge, setSelectedShareChallenge] = useState<Challenge | null>(null);

  // The data version, not `user`. `refreshData` rebuilds the user object on every
  // call, so its identity changed on refreshes where nothing the ranking reads had
  // moved. This counter is bumped by `saveToStorage`, which every mutation calls,
  // so it changes exactly when the ranking's inputs do.
  const dataVersion = challengeService.getDataVersion();

  const allChallenges = useMemo(() => {
    void dataVersion;
    return challengeService.getAllChallenges();
  }, [dataVersion]);

  /**
   * The ranked feed — computed ONLY when the For You sort is selected.
   *
   * This previously ran unconditionally on every recompute and its result was read
   * by a single branch, so browsing any plain category still scored ~100 challenges
   * and built a 100-entry Map to serve content that was never rendered. The hook
   * stays unconditional; only its body is gated.
   */
  const rankedFeed = useMemo(() => {
    if (sortBy !== 'for_you' || dataVersion < 0) return null;
    // The pipeline applies the category filter itself (see the filter stage in
    // challengeRankingEngine), so its output is already the filtered set in ranked
    // order — no second pass needed.
    return challengeService.getRankedChallenges({
      limit: allChallenges.length,
      categoryFilter: selectedCategory
    });
  }, [sortBy, selectedCategory, dataVersion, allChallenges]);

  /** Ranked metadata by challenge id, for the match badge and reason. */
  const rankedIndex = useMemo(() => {
    if (!rankedFeed) return null;
    // Built with set() rather than `new Map(feed.map(...))`: the map callback infers
    // an array, not a tuple, which the Map constructor overloads reject.
    const index = new Map<string, { score: number; reason: string; badge: string }>();
    rankedFeed.forEach(r => {
      index.set(r.challenge.id, {
        score: r.finalScore,
        reason: r.matchReason,
        badge: r.matchBadge
      });
    });
    return index;
  }, [rankedFeed]);

  const filteredAndSorted = useMemo(() => {
    if (rankedFeed) return rankedFeed.map(r => r.challenge);

    const base = allChallenges.filter(c => selectedCategory === 'all' || c.category === selectedCategory);

    return base.sort((a, b) => {
      if (sortBy === 'viral') {
        return (b.acceptedCount + b.completedCount * 1.5) - (a.acceptedCount + a.completedCount * 1.5);
      }
      if (sortBy === 'gravity') {
        const gravityA = Math.min(100, (a.acceptedCount * 1.5) + (a.completedCount * 3) + (a.isTrending ? 25 : 0));
        const gravityB = Math.min(100, (b.acceptedCount * 1.5) + (b.completedCount * 3) + (b.isTrending ? 25 : 0));
        return gravityB - gravityA;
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
  }, [allChallenges, selectedCategory, sortBy, rankedFeed]);

  const topTrend = filteredAndSorted[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: '1200px', margin: '0 auto', width: '100%', paddingBottom: '80px' }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>🧭</span>
            <h1 className="text-h1" style={{ fontSize: '1.6rem', color: 'var(--text-primary)' }}>
              Explore Missions
            </h1>
          </div>
          <p className="text-body-sm" style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
            Browse verified challenges across social platforms or filter by orbit category.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => navigateTo('home')}
            className="btn btn-ghost btn-sm"
            style={{
              borderRadius: 'var(--radius-full)',
              fontSize: '11px',
              padding: '6px 14px',
              border: '1px solid var(--border-subtle)',
              gap: '6px'
            }}
          >
            <ArrowLeft size={13} />
            <span>Home</span>
          </button>

          <div
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-surface-glass)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--accent-purple)',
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

      {/* Spotlight: the first item of the current view */}
      {topTrend && (() => {
        const catColor = getCategoryColor(topTrend.category);
        return (
          <div
            className="card anim-slide-in"
            style={{
              padding: 'clamp(20px, 4vw, 32px)',
              borderRadius: 'var(--radius-2xl)',
              background: `linear-gradient(135deg, var(--bg-surface-elevated) 0%, ${catColor.color}15 100%)`,
              border: `1.5px solid ${catColor.border}`,
              boxShadow: `0 12px 32px rgba(0, 0, 0, 0.25), 0 0 25px ${catColor.glow}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Top Category Accent Line */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: `linear-gradient(90deg, transparent 0%, ${catColor.color} 50%, transparent 100%)`,
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    background: catColor.color,
                    color: '#ffffff',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '11px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    boxShadow: `0 0 10px ${catColor.glow}`
                  }}
                >
                  🔥 SPOTLIGHT
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em'
                  }}
                >
                  #{topTrend.category}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                <span>👥 <strong style={{ color: 'var(--text-primary)' }}>{topTrend.activeCount.toLocaleString()}</strong> active</span>
                <span>✅ <strong style={{ color: 'var(--text-primary)' }}>{topTrend.completedCount.toLocaleString()}</strong> completed</span>
              </div>
            </div>

            <div>
              <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px', lineHeight: 1.3 }}>
                {topTrend.title}
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.45, maxWidth: '640px', margin: 0 }}>
                {topTrend.description}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', paddingTop: '4px' }}>
              <Button
                variant="accent-pink"
                size="md"
                onClick={() => requestAccept(topTrend.id)}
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
              >
                Details
              </Button>
            </div>
          </div>
        );
      })()}

      {/* Filter & Sort Toolbar */}
      <div
        className="card"
        style={{
          padding: 'var(--space-4)',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--bg-surface-glass)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-3)'
        }}
      >
        {/* Sort Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Sort Challenges:</span>
          </div>

          {/* Sort Tabs */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSortBy('for_you')}
              className={`btn btn-sm ${sortBy === 'for_you' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '4px 10px', gap: '4px' }}
            >
              <Sparkles size={12} />
              <span>For You</span>
            </button>

            <button
              onClick={() => setSortBy('viral')}
              className={`btn btn-sm ${sortBy === 'viral' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '4px 10px', gap: '4px' }}
            >
              <Flame size={12} />
              <span>Most Viral</span>
            </button>

            <button
              onClick={() => setSortBy('gravity')}
              className={`btn btn-sm ${sortBy === 'gravity' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '4px 10px', gap: '4px' }}
            >
              <Zap size={12} />
              <span>Gravity</span>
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
              <Clock size={12} />
              <span>Newest</span>
            </button>
          </div>
        </div>

        {/* Category Scroller (Phase 16 & 17) */}
        <CategoryScroller
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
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
          const personalizedInfo = rankedIndex?.get(challenge.id);

          let matchBadge: string | undefined = undefined;
          let matchReason: string | undefined = undefined;

          if (personalizedInfo) {
            matchBadge = personalizedInfo.badge || `${personalizedInfo.score}% Match 🎯`;
            matchReason = personalizedInfo.reason;
          }

          return (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              // The rank is a position in the current ordering, so it is only
              // meaningful when that ordering is the ranking. Under "Newest" the
              // card would otherwise label its sort position as a trending rank.
              rank={rankedIndex ? undefined : index + 1}
              matchBadge={matchBadge}
              matchReason={matchReason}
              onAccept={requestAccept}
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
          onAction={allChallenges.length === 0 ? () => navigateTo('create') : () => setSelectedCategory('all')}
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

      {/* Accept-guard confirmation. A hook cannot render its own node, so omitting
          this would silently drop the replace guard on this screen. */}
      {replaceDialog}
    </div>
  );
};
