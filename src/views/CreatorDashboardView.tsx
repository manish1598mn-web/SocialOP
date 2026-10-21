import React, { useState, useMemo } from 'react';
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
  const { user, isGuest, navigateTo, requireAuth, updateChallengeStatus } = useApp();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedChallengeForShare, setSelectedChallengeForShare] = useState<Challenge | null>(null);

  // §3's pattern: the services are read in the render body, so the memos are keyed to the
  // data version rather than to the identity of whatever `refreshData()` last rebuilt. The
  // direct calls this replaces had no dependency at all, which is why pausing a challenge
  // could leave the card showing its old status until something unrelated re-rendered.
  const dataVersion = challengeService.getDataVersion();
  const overview = useMemo(() => {
    if (dataVersion < 0) throw new Error('Invalid dataVersion');
    return creatorAnalyticsService.getCreatorOverview();
  }, [dataVersion]);
  const myChallenges = useMemo(() => {
    if (dataVersion < 0) return [];
    return challengeService.getMyChallenges();
  }, [dataVersion]);

  // The header's Share button used to share `myChallenges[0]` — array order, not recency —
  // behind the label "Share Profile", so it shared a challenge while claiming to share the
  // creator, and named neither. The newest challenge is chosen explicitly and passed to the
  // header, which shows the button only when there is one to share (§8.3).
  const shareTarget = useMemo(
    () => [...myChallenges].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0],
    [myChallenges]
  );

  if (isGuest) {
    return (
      <div
        className="card"
        style={{
          maxWidth: '640px',
          margin: 'var(--space-8) auto',
          textAlign: 'center',
          padding: 'clamp(28px, 5vw, 48px) var(--space-6)',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-2xl)',
          boxShadow: 'var(--shadow-card)'
        }}
      >
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            backgroundColor: 'rgba(109, 61, 245, 0.15)',
            border: '1px solid rgba(109, 61, 245, 0.3)',
            color: 'var(--accent-purple)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            margin: '0 auto var(--space-5)',
            boxShadow: '0 0 30px rgba(109, 61, 245, 0.25)'
          }}
        >
          📊
        </div>

        <h1 className="text-h1" style={{ marginBottom: 'var(--space-2)', color: 'var(--text-primary)' }}>
          Creator Lab
        </h1>

        <p className="text-body" style={{ maxWidth: '480px', margin: '0 auto var(--space-6)', color: 'var(--text-secondary)' }}>
          Sign in to track your challenge performance, audience reach, and tier progression.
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
            color: 'var(--text-secondary)',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            padding: '6px 12px',
            borderRadius: 'var(--radius-md)',
            transition: 'color 0.15s'
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent-purple)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
        >
          <ArrowLeft size={16} />
          <span>Profile</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 800,
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(109, 61, 245, 0.12)',
              border: '1px solid rgba(109, 61, 245, 0.3)',
              color: 'var(--accent-purple)',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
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
        shareTargetTitle={shareTarget?.title}
        onCreateClick={() => navigateTo('create')}
        onShareClick={() => {
          if (!shareTarget) return;
          setSelectedChallengeForShare(shareTarget);
          setShareModalOpen(true);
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
            <h2 className="text-h2" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>
              <Target size={20} color="var(--accent-purple)" /> My Published Challenges ({myChallenges.length})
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
            icon="🚀"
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
                onToggleStatus={updateChallengeStatus}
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
