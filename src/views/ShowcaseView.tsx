import React, { useState } from 'react';
import { challengeService } from '../services/challengeService';
import { leaderboardService } from '../services/leaderboardService';
import { ProofCard } from '../components/showcase/ProofCard';
import { ProofStoryModal } from '../components/showcase/ProofStoryModal';
import { Flame, ShieldCheck, Clock, Play } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/common/EmptyState';

type SortOption = 'fire' | 'verified' | 'recent';

export const ShowcaseView: React.FC = () => {
  const { navigateTo } = useApp();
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
        }
      }
    }
  };

  const filteredProofs = [...proofs].sort((a, b) => {
    if (sortBy === 'fire') return b.fireCount - a.fireCount;
    if (sortBy === 'verified') return b.confidenceScore - a.confidenceScore;
    return 0; // recent
  });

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
            <h1 className="text-h1">COMMUNITY PROOF FEED</h1>
          </div>
          <p className="text-body-sm">
            Real submissions and responses from community members across social media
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

          {/* Live Ticker Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-success-bg)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: 'var(--color-success)',
              fontWeight: 800,
              fontSize: 'var(--text-xs)'
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-success)', animation: 'pulse 1.5s infinite' }} />
            <span>{proofs.length > 0 ? `${proofs.length} verified submissions` : 'Verification Engine Ready'}</span>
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
