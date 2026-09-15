import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { creatorAnalyticsService } from '../services/creatorAnalyticsService';
import { challengeService } from '../services/challengeService';
import { CreatorDashboardHeader } from '../components/creator/CreatorDashboardHeader';
import { PerformanceSummaryGrid } from '../components/creator/PerformanceSummaryGrid';
import { TrendChart } from '../components/creator/TrendChart';
import { CreatorTierCard } from '../components/creator/CreatorTierCard';
import { DumpReasonsChart } from '../components/creator/DumpReasonsChart';
import { CreatorStatsCard } from '../components/creator/CreatorStatsCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ShareModal } from '../components/common/ShareModal';
import { ArrowLeft, Plus, LogIn, Sparkles, Target } from 'lucide-react';
import type { Challenge } from '../types';

export const CreatorDashboardView: React.FC = () => {
  const { user, isGuest, navigateTo, requireAuth } = useApp();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedChallengeForShare, setSelectedChallengeForShare] = useState<Challenge | null>(null);

  const overview = creatorAnalyticsService.getCreatorOverview();
  const myChallenges = challengeService.getMyChallenges();

  if (isGuest) {
    return (
      <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', padding: 'var(--space-8) var(--space-4)' }}>
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-primary-bg)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            margin: '0 auto var(--space-4)',
            boxShadow: '0 8px 24px rgba(109, 61, 245, 0.2)'
          }}
        >
          ðŸ“Š
        </div>

        <h1 className="text-h1" style={{ marginBottom: 'var(--space-2)' }}>
          Creator Lab
        </h1>

        <p className="text-body" style={{ maxWidth: '480px', margin: '0 auto var(--space-6)', color: 'var(--color-text-secondary)' }}>
          Sign in to track your challenge performance and audience reach.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', maxWidth: '360px', margin: '0 auto' }}>
          <Button
            variant="primary"
            size="xl"
            onClick={() => requireAuth('creator-dashboard')}
            icon={<LogIn size={20} />}
            fullWidth
          >
            Sign In
          </Button>

          <Button
            variant="ghost"
            size="md"
            onClick={() => navigateTo('home')}
            fullWidth
          >
            Explore Challenges First
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Top Back & Title Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={() => navigateTo('profile')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'transparent',
            border: 'none',
            color: 'var(--color-text-secondary)',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: 'var(--radius-md)',
            transition: 'color 0.15s'
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
        >
          <ArrowLeft size={16} />
          <span>Profile</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'var(--color-primary-bg)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Sparkles size={13} />
            <span>CREATOR LAB</span>
          </span>
        </div>
      </div>

      {/* 1. Creator Header */}
      <CreatorDashboardHeader
        user={user}
        tierInfo={overview.tierInfo}
        totalReach={overview.totalReach}
        onCreateClick={() => navigateTo('create')}
        onShareClick={() => {
          if (myChallenges.length > 0) {
            setSelectedChallengeForShare(myChallenges[0]);
            setShareModalOpen(true);
          } else {
            navigateTo('create');
          }
        }}
      />

      {/* 2. Performance Summary 4-Card Grid */}
      <PerformanceSummaryGrid overview={overview} />

      {/* 3. Charts Row: Trend Chart (Left) + Tier Card (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'var(--space-6)',
          alignItems: 'start'
        }}
      >
        <TrendChart data={overview.weeklyTrend} />
        <CreatorTierCard tierInfo={overview.tierInfo} />
      </div>

      {/* 4. Dump Reasons Breakdown Chart */}
      <DumpReasonsChart reasons={overview.dumpReasonsBreakdown} />

      {/* 5. My Challenges List */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 className="text-h2" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontSize: '1.25rem' }}>
              <Target size={20} color="var(--color-primary)" /> My Published Challenges ({myChallenges.length})
            </h2>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigateTo('create')}
            icon={<Plus size={16} strokeWidth={2.5} />}
          >
            New Challenge
          </Button>
        </div>

        {myChallenges.length === 0 ? (
          <EmptyState
            variant="orbit"
            icon="ðŸš€"
            title="You haven't created a challenge yet"
            description="Build viral missions for TikTok, Instagram, YouTube, and X. Earn Creator Credits as users submit verified proofs!"
            actionText="Launch Challenge"
            onAction={() => navigateTo('create')}
            secondaryActionText="Explore Ideas"
            onSecondaryAction={() => navigateTo('discovery')}
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 'var(--space-6)'
            }}
          >
            {myChallenges.map(challenge => (
              <CreatorStatsCard
                key={challenge.id}
                challenge={challenge}
              />
            ))}
          </div>
        )}
      </section>

      {/* Share Modal */}
      {selectedChallengeForShare && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          challenge={selectedChallengeForShare}
        />
      )}
    </div>
  );
};
