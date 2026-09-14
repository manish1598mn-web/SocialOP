import React, { useState, useEffect } from 'react';
import { Swords, Flame, UserCheck, Trophy, Plus, Shield } from 'lucide-react';
import type { Duel, Challenge } from '../types';
import { duelService } from '../services/duelService';
import { challengeService } from '../services/challengeService';
import { DuelShowdownCard } from '../components/duel/DuelShowdownCard';
import { DuelInviteModal } from '../components/duel/DuelInviteModal';
import { Button } from '../components/common/Button';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

type TabKey = 'showdowns' | 'my_battles' | 'rules';

export const DuelsHubView: React.FC = () => {
  const { user, isGuest, requireAuth } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<TabKey>('showdowns');
  const [duels, setDuels] = useState<Duel[]>(() => duelService.getAllDuels());
  const [selectedDuelForShare, setSelectedDuelForShare] = useState<Duel | null>(null);
  
  // Challenge selector for creating duel
  const [showChallengePicker, setShowChallengePicker] = useState(false);
  const [selectedChallengeForDuel, setSelectedChallengeForDuel] = useState<Challenge | null>(null);

  // Invite code input
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Check URL query on mount for direct invite code e.g. ?duel=DUEL-XXXX
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('duel');
    if (code) {
      const foundDuel = duelService.getDuelByInviteCode(code);
      if (foundDuel) {
        setJoinCodeInput(code);
        showToast(`⚔️ Found duel invitation: "${foundDuel.challengeTitle}"!`, 'info');
      }
    }
  }, [showToast]);

  const refreshDuels = () => {
    setDuels(duelService.getAllDuels());
  };

  const handleVoteSuccess = (updatedDuel: Duel) => {
    setDuels(prev => prev.map(d => d.id === updatedDuel.id ? updatedDuel : d));
  };

  const handleJoinWithCode = () => {
    if (isGuest) {
      requireAuth('duels');
      return;
    }
    const code = joinCodeInput.trim().toUpperCase();
    if (!code) {
      showToast('Please enter a 8-character invite code', 'warning');
      return;
    }

    setIsJoining(true);
    try {
      const accepted = duelService.acceptDuel(code, user);
      refreshDuels();
      setJoinCodeInput('');
      setActiveTab('my_battles');
      showToast(`⚔️ Accepted duel for "${accepted.challengeTitle}"! Submit your proof to start voting!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not accept duel', 'danger');
    } finally {
      setIsJoining(false);
    }
  };

  const allChallenges = challengeService.getAllChallenges();
  const filteredChallenges = allChallenges;

  const liveDuels = duels.filter(d => d.status === 'voting');
  const userDuelsData = duelService.getUserDuels(user.id);
  const myBattles = [...userDuelsData.voting, ...userDuelsData.active, ...userDuelsData.pending, ...userDuelsData.completed];

  const totalArenaVotes = duels.reduce((acc, d) => acc + (d.totalVotes || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header & Arena Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #311042 50%, #0f172a 100%)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6)',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 12px 36px rgba(99, 102, 241, 0.2)'
        }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(8px)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '10px' }}>
                <Swords size={14} color="#818cf8" />
                <span>HEAD-TO-HEAD BATTLE ARENA</span>
              </div>
              <h1 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.5px', marginBottom: '8px', lineHeight: 1.2 }}>
                Duel Arena ⚔️
              </h1>
              <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.8)', maxWidth: '560px', margin: 0 }}>
                Pick any universal challenge, send an invite code to a rival, and let the global community vote on who nailed it best!
              </p>
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  if (isGuest) {
                    requireAuth('create');
                    return;
                  }
                  setShowChallengePicker(true);
                }}
                icon={<Plus size={16} />}
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                  border: 'none',
                  boxShadow: '0 4px 14px rgba(236, 72, 153, 0.4)'
                }}
              >
                Start a New Duel
              </Button>
            </div>
          </div>

          {/* Arena Stats Bar */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 'var(--space-3)',
              background: 'rgba(0, 0, 0, 0.3)',
              backdropFilter: 'blur(10px)',
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase', fontWeight: 700 }}>
                Live Showdowns
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f43f5e' }}>
                {liveDuels.length} Active
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase', fontWeight: 700 }}>
                Community Votes Cast
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#38bdf8' }}>
                {totalArenaVotes.toLocaleString()}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase', fontWeight: 700 }}>
                Judge XP Reward
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fbbf24' }}>
                +10 XP / vote
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase', fontWeight: 700 }}>
                Winner Bonus
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399' }}>
                2x Double XP 🏆
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enter Invite Code Quick Box */}
      <div
        style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-4)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-3)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'rgba(99, 102, 241, 0.1)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Shield size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
              Have a Duel Invite Code?
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)' }}>
              Got challenged by a friend? Enter their code (e.g. DUEL-VIBE9) to accept.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '380px' }}>
          <input
            type="text"
            placeholder="Enter invite code..."
            value={joinCodeInput}
            onChange={e => setJoinCodeInput(e.target.value.toUpperCase())}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-bg)',
              color: 'var(--color-text-primary)',
              fontSize: '0.88rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
          />
          <Button
            variant="primary"
            size="sm"
            disabled={!joinCodeInput.trim() || isJoining}
            onClick={handleJoinWithCode}
          >
            Accept Duel
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ borderBottom: '1px solid var(--color-border)', display: 'flex', gap: 'var(--space-4)' }}>
        <button
          onClick={() => setActiveTab('showdowns')}
          style={{
            padding: '10px 16px',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'showdowns' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'showdowns' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: activeTab === 'showdowns' ? 700 : 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.92rem'
          }}
        >
          <Flame size={16} /> Live Showdowns ({liveDuels.length})
        </button>

        <button
          onClick={() => setActiveTab('my_battles')}
          style={{
            padding: '10px 16px',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'my_battles' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'my_battles' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: activeTab === 'my_battles' ? 700 : 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.92rem'
          }}
        >
          <UserCheck size={16} /> My Battles ({myBattles.length})
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          style={{
            padding: '10px 16px',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'rules' ? '2px solid var(--color-primary)' : '2px solid transparent',
            color: activeTab === 'rules' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: activeTab === 'rules' ? 700 : 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.92rem'
          }}
        >
          <Trophy size={16} /> Arena Rules & Judging
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'showdowns' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {liveDuels.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-8)', background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
              <Swords size={48} style={{ color: 'var(--color-text-tertiary)', marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>No Active Live Showdowns</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 16px' }}>
                Be the first to challenge a rival! Start a duel and both of you submit proof to open community voting.
              </p>
              <Button
                variant="primary"
                onClick={() => setShowChallengePicker(true)}
                icon={<Plus size={16} />}
              >
                Create First Duel
              </Button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 'var(--space-4)' }}>
              {liveDuels.map(duel => (
                <DuelShowdownCard
                  key={duel.id}
                  duel={duel}
                  onVoteSuccess={handleVoteSuccess}
                  onOpenInvite={d => setSelectedDuelForShare(d)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'my_battles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {isGuest ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-8)', background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
              <Shield size={40} style={{ color: 'var(--color-primary)', marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>Sign in to View Your Battles</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginBottom: '16px' }}>
                Track head-to-head challenges you created, incoming rival matches, and match outcomes.
              </p>
              <Button variant="primary" onClick={() => requireAuth('duels')}>
                Sign In
              </Button>
            </div>
          ) : myBattles.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-8)', background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
              <Swords size={40} style={{ color: 'var(--color-text-tertiary)', marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>You have no battles yet</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginBottom: '16px' }}>
                Challenge a friend to any universal task to claim bragging rights and double XP!
              </p>
              <Button variant="primary" onClick={() => setShowChallengePicker(true)} icon={<Plus size={16} />}>
                Challenge a Friend
              </Button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 'var(--space-4)' }}>
              {myBattles.map(duel => (
                <DuelShowdownCard
                  key={duel.id}
                  duel={duel}
                  onVoteSuccess={handleVoteSuccess}
                  onOpenInvite={d => setSelectedDuelForShare(d)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'rules' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
          <div style={{ background: 'var(--color-surface)', padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>⚔️</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>1. Challenge & Accept</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Pick any universal challenge and generate a unique Duel Link. Send it via WhatsApp, Discord, or link. Once your rival accepts, the match begins!
            </p>
          </div>

          <div style={{ background: 'var(--color-surface)', padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>📸</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>2. Submit Proof</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Both players have 24 hours to execute the challenge anywhere and submit their proof URL or screenshot. As soon as both submit, the duel enters the Live Arena!
            </p>
          </div>

          <div style={{ background: 'var(--color-surface)', padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🗳️</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>3. Community Judging</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              The global community votes side-by-side for 24 hours. Every judge earns +10 XP for evaluating. The participant with the most votes wins the match and 2x XP prize!
            </p>
          </div>
        </div>
      )}

      {/* Challenge Picker Modal for creating a new duel */}
      {showChallengePicker && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 'var(--space-4)'
          }}
          onClick={() => setShowChallengePicker(false)}
        >
          <div
            style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius-xl)',
              maxWidth: '560px',
              width: '100%',
              maxHeight: '85vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: 'var(--shadow-xl)',
              border: '1px solid var(--color-border)'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Swords size={20} color="var(--color-primary)" />
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Pick a Challenge to Duel</h2>
              </div>
              <button
                onClick={() => setShowChallengePicker(false)}
                style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                ✕
              </button>
            </div>

            <div style={{ overflowY: 'auto', padding: 'var(--space-4) var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {filteredChallenges.map(c => (
                <div
                  key={c.id}
                  onClick={() => {
                    setSelectedChallengeForDuel(c);
                    setShowChallengePicker(false);
                  }}
                  style={{
                    padding: 'var(--space-3) var(--space-4)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-surface-hover)',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
                      {c.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      #{c.category} • +100 Orbit XP
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" icon={<Swords size={12} />}>
                    Select
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Duel Invite Modal */}
      {selectedChallengeForDuel && (
        <DuelInviteModal
          challenge={selectedChallengeForDuel}
          isOpen={Boolean(selectedChallengeForDuel)}
          onClose={() => setSelectedChallengeForDuel(null)}
          onDuelCreated={() => {
            refreshDuels();
            setActiveTab('my_battles');
          }}
        />
      )}

      {selectedDuelForShare && (
        <DuelInviteModal
          challenge={{
            id: selectedDuelForShare.challengeId,
            title: selectedDuelForShare.challengeTitle,
            description: 'Head-to-head duel showdown',
            platform: 'universal',
            contentType: 'post',
            category: selectedDuelForShare.challengeCategory,
            difficulty: 'medium',
            estimatedTime: '15m',
            creatorId: 'sys',
            creatorName: 'SocialOP',
            creatorHandle: '@socialop',
            status: 'published',
            acceptedCount: 2,
            activeCount: 2,
            completedCount: 0,
            dumpedCount: 0,
            createdAt: selectedDuelForShare.createdAt
          }}
          isOpen={Boolean(selectedDuelForShare)}
          onClose={() => setSelectedDuelForShare(null)}
        />
      )}
    </div>
  );
};
