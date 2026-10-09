import React, { useState } from 'react';
import { challengeService } from '../services/challengeService';
import { leaderboardService } from '../services/leaderboardService';
import { ProofCard } from '../components/showcase/ProofCard';
import { ProofStoryModal } from '../components/showcase/ProofStoryModal';
import { Flame, ShieldCheck, Clock, Play } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/common/EmptyState';
import { getPreference } from '../utils/preferences';

type SortOption = 'fire' | 'verified' | 'recent';

export const ShowcaseView: React.FC = () => {
  const { navigateTo, refreshData } = useApp();
  const { showToast } = useToast();
  const [proofs, setProofs] = useState(() => challengeService.getCommunityProofs());
  const [sortBy, setSortBy] = useState<SortOption>('fire');
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);

  const handleReact = (proofId: string, type: 'like' | 'fire') => {
    const updated = challengeService.toggleProofReaction(proofId, type);
    if (updated) {
      setProofs(prev => prev.map(p => (p.id === proofId ? { ...updated } : p)));
      if (type === 'fire') {
        showToast('Dropped fire! 🔥', 'success', { duration: 1500 });
        // Progress the "Community Cheerleader" daily quest (quest_03) only when
        // a fire reaction is newly added, not when it is toggled off.
        if (updated.hasFired) {
          leaderboardService.recordQuestSignal('quest_03');
          // Quest progress lives in `leaderboardService`, so nothing else on the screen
          // knows it changed. Refreshing here re-renders the quest card, whose own
          // `getDataVersion` memo then reads the new progress — without this the user
          // finishes the quest and the Claim button does not appear until they navigate
          // away and back.
          refreshData();
        }
      }
    }
  };

  const filteredProofs = [...proofs].sort((a, b) => {
    if (sortBy === 'fire') return b.fireCount - a.fireCount;
    if (sortBy === 'verified') return b.confidenceScore - a.confidenceScore;
    return 0; // recent
  });

  // Counted, not assumed. The badge below used to print `proofs.length` as "verified
  // submissions", which was one word doing the work of a check: every proof it counted
  // was `isVerified: false`. `isVerified` is now populated from the real outcome, so
  // this number means what it says — and on a fresh install it is 0, which is the
  // honest figure.
  const verifiedCount = proofs.filter(p => p.isVerified).length;

  /**
   * Whether the empty grid below is empty because of the Settings "Community Showcase"
   * preference rather than because nothing was ever submitted. The two look identical on
   * screen and mean opposite things — one is a setting the user chose, the other is a
   * task they have not done — so the copy differs and this is what decides between them.
   */
  const proofsKeptPrivate = !getPreference('publicShowcase') && challengeService.getOwnProofCount() > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Hero Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 'var(--space-4)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '1.5rem' }}>📸</span>
            {/* Was "COMMUNITY PROOF FEED / Real submissions and responses from
                community members across social media". There is no community feed:
                `INITIAL_COMMUNITY_PROOFS` is empty, so the only proofs that ever exist
                here are the ones this user's own completions published. The heading now
                says whose work it is, matching the wording the mission screen uses for
                the same situation. */}
            <h1 className="text-h1">YOUR PROOF FEED</h1>
          </div>
          <p className="text-body-sm">
            The submissions your completed challenges published
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Watch Stories Button */}
          {filteredProofs.length > 0 && (
            <button
              onClick={() => setSelectedStoryIndex(0)}
              className="btn btn-sm btn-primary"
              style={{
                borderRadius: 'var(--radius-full)',
                padding: '8px 16px',
                gap: '6px',
                fontSize: 'var(--text-xs)',
                fontWeight: 800,
                boxShadow: '0 4px 14px rgba(109, 61, 245, 0.3)'
              }}
            >
              <Play size={14} fill="#FFFFFF" />
              <span>Watch Stories</span>
            </button>
          )}

          {/* Live Ticker Badge — the pulsing green dot is reserved for a state that
              deserves it. It used to animate over a count of unverified proofs. */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: verifiedCount > 0 ? 'var(--color-success-bg)' : 'var(--color-bg)',
              border: verifiedCount > 0 ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--color-border)',
              color: verifiedCount > 0 ? 'var(--color-success)' : 'var(--color-text-muted)',
              fontWeight: 800,
              fontSize: 'var(--text-xs)'
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: verifiedCount > 0 ? 'var(--color-success)' : 'var(--color-text-muted)',
                animation: verifiedCount > 0 ? 'pulse 1.5s infinite' : undefined
              }}
            />
            <span>
              {verifiedCount > 0
                ? `${verifiedCount} verified submission${verifiedCount === 1 ? '' : 's'}`
                : proofs.length > 0
                ? `${proofs.length} submission${proofs.length === 1 ? '' : 's'}, none verified`
                : 'No submissions yet'}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div
        className="card"
        style={{
          padding: 'var(--space-4) var(--space-5)',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)'
        }}
      >
        {/* Sort Tabs */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
            <span>Sort Proofs:</span>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSortBy('fire')}
              className={`btn btn-sm ${sortBy === 'fire' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', gap: '4px', fontSize: '11px' }}
            >
              <Flame size={14} />
              <span>Most Fire</span>
            </button>

            <button
              onClick={() => setSortBy('verified')}
              className={`btn btn-sm ${sortBy === 'verified' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', gap: '4px', fontSize: '11px' }}
            >
              <ShieldCheck size={14} />
              <span>Top Verified</span>
            </button>

            <button
              onClick={() => setSortBy('recent')}
              className={`btn btn-sm ${sortBy === 'recent' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', gap: '4px', fontSize: '11px' }}
            >
              <Clock size={14} />
              <span>Recent</span>
            </button>
          </div>
        </div>

      </div>

      {/* Proofs Grid */}
      {filteredProofs.length === 0 ? (
        proofsKeptPrivate ? (
          <EmptyState
            variant="orbit"
            icon="🕵️"
            title="Your proofs are private"
            description="Your Settings keep your submissions out of the community proof feed, so there is nothing to show here. Turn Community Showcase visibility back on to see them."
            actionText="Open Settings"
            onAction={() => navigateTo('settings')}
          />
        ) : (
          <EmptyState
            variant="orbit"
            icon="📷"
            title="No verified creations yet"
            description="Complete a challenge and submit your social post URL to be featured on the global community showcase!"
            actionText="Find a Mission"
            onAction={() => navigateTo('home')}
            secondaryActionText="Active Mission"
            onSecondaryAction={() => navigateTo('active')}
          />
        )
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: 'var(--space-6)'
          }}
        >
          {filteredProofs.map((proof, idx) => (
            <ProofCard
              key={proof.id}
              proof={proof}
              onReact={handleReact}
              onClick={() => setSelectedStoryIndex(idx)}
            />
          ))}
        </div>
      )}

      {/* Full-Screen Proof Story Reel Viewer */}
      {selectedStoryIndex !== null && (
        <ProofStoryModal
          proofs={filteredProofs}
          initialIndex={selectedStoryIndex}
          isOpen={selectedStoryIndex !== null}
          onClose={() => setSelectedStoryIndex(null)}
        />
      )}
    </div>
  );
};
