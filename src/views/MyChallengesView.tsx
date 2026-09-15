import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Challenge } from '../types';
import { challengeService } from '../services/challengeService';
import { CreatorStatsCard } from '../components/creator/CreatorStatsCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { activateOnKey } from '../utils/a11y';
import { 
  Plus, 
  LogIn, 
  BarChart2, 
  CheckCircle2, 
  Clock, 
  ExternalLink,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const MyChallengesView: React.FC = () => {
  const { isGuest, navigateTo, requireAuth } = useApp();
  const [activeTab, setActiveTab] = useState<'created' | 'participated'>('created');

  const createdChallenges = challengeService.getMyChallenges();
  const userChallenges = challengeService.getUserChallenges();
  const allChallenges = challengeService.getAllChallenges();

  // Map participated records to full challenge details. If the underlying
  // challenge no longer exists (removed, or its creator is blocked), drop the
  // record rather than fabricating a placeholder with invented counts (A92/D17).
  const participatedItems = userChallenges
    .map(uc => {
      const challenge = allChallenges.find(c => c.id === uc.challengeId);
      return challenge ? { ...uc, challenge } : null;
    })
    .filter((item): item is { challenge: Challenge } & typeof userChallenges[number] => item !== null);

  // Lists
  const filteredCreated = createdChallenges;
  const filteredParticipated = participatedItems;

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
          My Challenges
        </h1>

        <p className="text-body" style={{ maxWidth: '480px', margin: '0 auto var(--space-6)', color: 'var(--color-text-secondary)' }}>
          Sign in to track your created challenges and completion history.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', maxWidth: '360px', margin: '0 auto' }}>
          <Button
            variant="primary"
            size="xl"
            onClick={() => requireAuth('my-challenges')}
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
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-4)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>ðŸŽ¯</span>
            <h1 className="text-h1" style={{ margin: 0 }}>My Orbit</h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            size="md"
            onClick={() => navigateTo('creator-dashboard')}
            icon={<BarChart2 size={16} />}
          >
            Creator Lab
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => navigateTo('create')}
            icon={<Plus size={18} strokeWidth={3} />}
          >
            Launch Challenge
          </Button>
        </div>
      </div>

      {/* Creator Analytics Quick Banner */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigateTo('creator-dashboard')}
        onKeyDown={activateOnKey(() => navigateTo('creator-dashboard'))}
        className="card"
        style={{
          padding: '16px 20px',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, #FAF8FE 0%, #F3EEFD 100%)',
          border: '1.5px solid rgba(109, 61, 245, 0.25)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          transition: 'all 0.15s ease'
        }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--color-primary)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(109, 61, 245, 0.25)')}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-pink))',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--color-text-primary)' }}>
              Creator Analytics & Tier
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
              Velocity charts, reach impressions, and skip reasons â†’
            </div>
          </div>
        </div>

        <Button variant="ghost" size="sm" icon={<ArrowRight size={14} />} iconPosition="right">
          Open Hub
        </Button>
      </div>

      {/* Tab Switcher: Created vs Participated */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--color-border)',
          gap: '24px'
        }}
      >
        <button
          onClick={() => setActiveTab('created')}
          style={{
            padding: '12px 4px',
            border: 'none',
            background: 'transparent',
            borderBottom: activeTab === 'created' ? '3px solid var(--color-primary)' : '3px solid transparent',
            color: activeTab === 'created' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: activeTab === 'created' ? 800 : 600,
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.15s'
          }}
        >
          <span>Created</span>
          <span
            style={{
              padding: '2px 7px',
              borderRadius: '999px',
              background: activeTab === 'created' ? 'var(--color-primary-bg)' : 'var(--color-bg)',
              fontSize: '11px',
              fontWeight: 800
            }}
          >
            {createdChallenges.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('participated')}
          style={{
            padding: '12px 4px',
            border: 'none',
            background: 'transparent',
            borderBottom: activeTab === 'participated' ? '3px solid var(--color-primary)' : '3px solid transparent',
            color: activeTab === 'participated' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: activeTab === 'participated' ? 800 : 600,
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.15s'
          }}
        >
          <span>Participated</span>
          <span
            style={{
              padding: '2px 7px',
              borderRadius: '999px',
              background: activeTab === 'participated' ? 'var(--color-primary-bg)' : 'var(--color-bg)',
              fontSize: '11px',
              fontWeight: 800
            }}
          >
            {userChallenges.length}
          </span>
        </button>
      </div>

      {/* TAB 1: CREATED CHALLENGES */}
      {activeTab === 'created' && (
        <>
          {filteredCreated.length === 0 ? (
            <EmptyState
              variant="orbit"
              icon="ðŸš€"
              title="No challenges created yet"
              description="Create missions for the global community, grow your creator score, and track participant analytics."
              actionText="Launch Your First Challenge"
              onAction={() => navigateTo('create')}
              secondaryActionText="Explore Missions"
              onSecondaryAction={() => navigateTo('home')}
            />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 'var(--space-6)'
              }}
            >
              {filteredCreated.map(challenge => (
                <CreatorStatsCard
                  key={challenge.id}
                  challenge={challenge}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* TAB 2: PARTICIPATED MISSIONS */}
      {activeTab === 'participated' && (
        <>
          {filteredParticipated.length === 0 ? (
            <EmptyState
              variant="orbit"
              icon="ðŸŽ¯"
              title="No active missions yet"
              description="Your first creation is waiting in orbit. Accept a social challenge and begin your streak!"
              actionText="Explore Challenges"
              onAction={() => navigateTo('home')}
              secondaryActionText="View Showcase"
              onSecondaryAction={() => navigateTo('showcase')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {filteredParticipated.map(item => {
                const isVerified = item.status === 'verified';
                const isAccepted = item.status === 'accepted';

                return (
                  <div
                    key={item.id}
                    className="card"
                    style={{
                      padding: '16px 20px',
                      borderRadius: 'var(--radius-xl)',
                      background: 'var(--color-surface)',
                      border: '1.5px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '14px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '50%',
                          background: isVerified ? 'rgba(16, 185, 129, 0.15)' : 'var(--color-primary-bg)',
                          color: isVerified ? '#10B981' : 'var(--color-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {isVerified ? <CheckCircle2 size={22} /> : <Clock size={20} />}
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <span
                            className="badge"
                            style={{
                              fontSize: '10px',
                              padding: '2px 7px',
                              borderRadius: '6px',
                              background: 'var(--color-bg)',
                              color: 'var(--color-text-secondary)',
                              fontWeight: 700,
                              textTransform: 'capitalize'
                            }}
                          >
                            #{item.challenge.category}
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '2px 7px',
                              borderRadius: '6px',
                              background: isVerified ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                              color: isVerified ? 'var(--color-success)' : 'var(--color-warning)'
                            }}
                          >
                            {isVerified ? 'VERIFIED âœ“' : 'IN PROGRESS'}
                          </span>
                        </div>

                        <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-text-primary)' }}>
                          "{item.challenge.title}"
                        </div>

                        <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                          Accepted {new Date(item.acceptedAt).toLocaleDateString()} â€¢ +{item.earnedXp || 10} XP earned
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {isAccepted && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigateTo('active')}
                          icon={<ArrowRight size={14} />}
                        >
                          Continue Mission
                        </Button>
                      )}

                      {isVerified && item.submittedUrl && (
                        <a
                          href={item.submittedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'var(--color-primary)',
                            padding: '6px 12px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--color-primary-bg)',
                            textDecoration: 'none'
                          }}
                        >
                          <span>Proof Link</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
