import React, { useState, useMemo } from 'react';
import { challengeService } from '../services/challengeService';
import { ChallengeCard } from '../components/challenge/ChallengeCard';
import { Button } from '../components/common/Button';
import type { ChallengeCategory } from '../types';
import { Sparkles, Flame, TrendingUp, Check, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

type SortOption = 'viral' | 'active' | 'completion' | 'newest';

export const TrendingView: React.FC = () => {
  const { navigateTo, acceptChallenge } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<ChallengeCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('viral');

  const allChallenges = challengeService.getAllChallenges();

  const filteredAndSorted = useMemo(() => {
    return allChallenges
      .filter(c => {
        if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
        return true;
      })
      .sort((a, b) => {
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
  }, [allChallenges, selectedCategory, sortBy]);

  // The #1 ranked challenge for spotlight
  const topTrend = filteredAndSorted[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>🔥</span>
            <h1 className="text-h1" style={{ fontSize: '1.6rem', color: 'var(--color-text-primary)' }}>
              Trending
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
            <span>Sort Trending By:</span>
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
          </div>
        </div>
      </div>

      {/* Ranked Challenges Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 'var(--space-4)'
        }}
      >
        {filteredAndSorted.map((challenge, index) => {
          // Only show daily velocity if there are real active participants
          const calculatedVelocity = challenge.activeCount > 0 ? challenge.activeCount : undefined;
          return (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              rank={index + 1}
              dailyVelocity={calculatedVelocity}
              onAccept={id => {
                acceptChallenge(id);
                navigateTo('active');
              }}
            />
          );
        })}
      </div>

      {/* Empty State */}
      {filteredAndSorted.length === 0 && (
        <div
          className="card"
          style={{
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-4)',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--color-surface)',
            border: '1.5px dashed var(--color-border)'
          }}
        >
          <span style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>🔍</span>
          <h3 className="text-h3" style={{ marginBottom: '4px' }}>No trending challenges found</h3>
          <p className="text-body-sm" style={{ maxWidth: '360px', margin: '0 auto var(--space-4)' }}>
            No challenges match your filters.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
            }}
            className="btn btn-secondary btn-sm"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};
