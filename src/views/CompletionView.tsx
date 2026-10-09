import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CompletionCelebration } from '../components/gamification/CompletionCelebration';
import { challengeService } from '../services/challengeService';
import type { CommunityProof } from '../types';
import { ProofCard } from '../components/showcase/ProofCard';
import { useToast } from '../context/ToastContext';
import { ChallengeLoopVisual } from '../components/common/ChallengeLoopVisual';

export const CompletionView: React.FC = () => {
  const { completionSummary, navigateTo } = useApp();
  const { showToast } = useToast();
  const [showSimilarProofs, setShowSimilarProofs] = useState(false);
  const [similarProofs, setSimilarProofs] = useState<CommunityProof[]>([]);

  // There is no completion to show without a summary (D24).
  //
  // This screen used to fall back to `INITIAL_CHALLENGES[0]` and `|| 100` / `|| 1` /
  // `?? true`, so a direct visit — a reload, a deep link, the back button — rendered a
  // full "Mission Complete!" celebration, a certificate and a creator-unlock panel for
  // challenge #1 with rewards the user never earned. The same fabricate-a-record class
  // §4 fixed in `ChallengeDetailView`: when there is no record, say so by going
  // somewhere that has one rather than inventing the record.
  const challenge = completionSummary?.challenge;
  useEffect(() => {
    if (!challenge) navigateTo('home');
  }, [challenge, navigateTo]);

  // Show similar community proofs after a delay
  useEffect(() => {
    if (!challenge) return;
    const timer = setTimeout(() => {
      const proofs = challengeService.getCommunityProofs()
        .filter(p => p.challengeId === challenge.id || p.platform === challenge.platform)
        .slice(0, 3);
      setSimilarProofs(proofs);
      setShowSimilarProofs(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, [challenge]);

  const handleProofReact = (proofId: string, type: 'like' | 'fire') => {
    const updated = challengeService.toggleProofReaction(proofId, type);
    if (updated) {
      setSimilarProofs(prev => prev.map(p => (p.id === proofId ? { ...updated } : p)));
      if (type === 'fire') {
        showToast('Dropped fire! 🔥', 'success', { duration: 1500 });
      }
    }
  };

  // Renders nothing on the frame before the redirect above runs, so the celebration is
  // never built from a missing summary. `navigateTo` is called in an effect rather than
  // during render because navigation during render is a side effect in the render phase.
  if (!completionSummary || !challenge) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <CompletionCelebration
        challenge={challenge}
        xpEarned={completionSummary.xpEarned}
        creditsEarned={completionSummary.creditsEarned}
        unlockedCreator={completionSummary.unlockedCreator}
        proofOutcome={completionSummary.proofOutcome}
        leveledUp={completionSummary.leveledUp}
        onCreateChallenge={() => navigateTo('create')}
        onNextChallenge={() => navigateTo('home')}
      />

      <div style={{ maxWidth: '640px', margin: '0 auto', width: '100%' }}>
        <ChallengeLoopVisual
          activeStage="complete"
          title="Mission Milestone Reached"
          subtitle="You reached the Complete phase! Next: Challenge friends or discover new missions."
        />
      </div>

      {/* Proofs from this challenge. Headed "Others who completed this" until §7, which
          was a claim the data cannot support: `INITIAL_COMMUNITY_PROOFS` is empty, so
          `getCommunityProofs()` returns only what this user's own completions published
          — and the filter below matches on the challenge just completed, so the first
          card is the proof this very celebration is about. §6 C9 fixed the identical
          claim on the showcase; this is the same fix, worded the same way. */}
      {showSimilarProofs && similarProofs.length > 0 && (
        <div
          style={{
            maxWidth: '580px',
            margin: '0 auto',
            width: '100%',
            animation: 'cardSlideIn 0.35s ease-out'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: 'var(--space-3)',
            justifyContent: 'center'
          }}>
            <span style={{ fontSize: '1.2rem' }}>📸</span>
            <h3 className="text-h3" style={{ margin: 0, textAlign: 'center' }}>
              Your proof for this challenge
            </h3>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 'var(--space-3)'
            }}
          >
            {similarProofs.map(proof => (
              <ProofCard
                key={proof.id}
                proof={proof}
                onReact={handleProofReact}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
