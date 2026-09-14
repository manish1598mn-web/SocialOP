import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CompletionCelebration } from '../components/gamification/CompletionCelebration';
import { INITIAL_CHALLENGES } from '../services/mockData';
import { challengeService } from '../services/challengeService';
import type { CommunityProof } from '../types';
import { ProofCard } from '../components/showcase/ProofCard';
import { useToast } from '../context/ToastContext';

export const CompletionView: React.FC = () => {
  const { completionSummary, navigateTo } = useApp();
  const { showToast } = useToast();
  const [showSimilarProofs, setShowSimilarProofs] = useState(false);
  const [similarProofs, setSimilarProofs] = useState<CommunityProof[]>([]);

  const challenge = completionSummary?.challenge || INITIAL_CHALLENGES[0];
  const xpEarned = completionSummary?.xpEarned || 100;
  const creditsEarned = completionSummary?.creditsEarned || 1;
  const unlockedCreator = completionSummary?.unlockedCreator ?? true;

  // Show similar community proofs after a delay
  useEffect(() => {
    const timer = setTimeout(() => {
      const proofs = challengeService.getCommunityProofs()
        .filter(p => p.challengeId === challenge.id || p.platform === challenge.platform)
        .slice(0, 3);
      setSimilarProofs(proofs);
      setShowSimilarProofs(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, [challenge.id, challenge.platform]);

  const handleProofReact = (proofId: string, type: 'like' | 'fire') => {
    const updated = challengeService.toggleProofReaction(proofId, type);
    if (updated) {
      setSimilarProofs(prev => prev.map(p => (p.id === proofId ? { ...updated } : p)));
      if (type === 'fire') {
        showToast('Dropped fire! 🔥', 'success', { duration: 1500 });
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <CompletionCelebration
        challenge={challenge}
        xpEarned={xpEarned}
        creditsEarned={creditsEarned}
        unlockedCreator={unlockedCreator}
        onCreateChallenge={() => navigateTo('create')}
        onNextChallenge={() => navigateTo('home')}
      />

      {/* Community proofs from same challenge */}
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
            <span style={{ fontSize: '1.2rem' }}>👀</span>
            <h3 className="text-h3" style={{ margin: 0, textAlign: 'center' }}>
              Others who completed this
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
