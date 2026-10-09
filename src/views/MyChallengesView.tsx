import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Challenge } from '../types';
import { challengeService } from '../services/challengeService';
import { CreatorStatsCard } from '../components/creator/CreatorStatsCard';
import { ChallengeProgressPipeline } from '../components/challenge/ChallengeProgressPipeline';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { activateOnKey } from '../utils/a11y';
import { getCategoryColor } from '../utils/colors';
import { 
  Plus, 
  LogIn, 
  BarChart2, 
  CheckCircle2, 
  Clock, 
  ExternalLink,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  Radio
} from 'lucide-react';

type TabType = 'accepted' | 'verifying' | 'completed' | 'created';

export const MyChallengesView: React.FC = () => {
  const { isGuest, navigateTo, requireAuth, updateChallengeStatus, updateChallengeProgress } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('accepted');

  const createdChallenges = challengeService.getMyChallenges();
  const userChallenges = challengeService.getUserChallenges();
  const allChallenges = challengeService.getAllChallenges();

  // Map participated records to full challenge details. If the underlying
  // challenge no longer exists (removed, or its creator is blocked), drop the record.
  const participatedItems = userChallenges
    .map(uc => {
      const challenge = allChallenges.find(c => c.id === uc.challengeId);
      return challenge ? { ...uc, challenge } : null;
    })
    .filter((item): item is { challenge: Challenge } & typeof userChallenges[number] => item !== null);

  // 4 Segmented Pipelines (Phase 24)
  const acceptedItems = participatedItems.filter(
    item => item.status === 'accepted' || item.status === 'in_progress'
  );

  const verifyingItems = participatedItems.filter(
    item => item.status === 'verifying' || item.status === 'submitted'
  );

  const completedItems = participatedItems.filter(
    item => item.status === 'verified'
  );

  const createdItems = createdChallenges;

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
          📊
        </div>

        <h1 className="text-h1" style={{ marginBottom: 'var(--space-2)' }}>
          My Orbit & Challenges
        </h1>

        <p className="text-body" style={{ maxWidth: '480px', margin: '0 auto var(--space-6)', color: 'var(--text-secondary)' }}>
          Sign in to track your accepted missions, verification pipeline, and creator analytics.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', maxWidth: '360px', margin: '0 auto' }}>
          <Button
            variant="primary"
            size="xl"
            onClick={() => requireAuth('my-challenges')}
            icon={<LogIn size={20} />}
            fullWidth
          >
            Sign In to Orbit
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

  const TABS: Array<{ id: TabType; label: string; count: number; icon: React.ReactNode }> = [
    { id: 'accepted', label: 'Accepted', count: acceptedItems.length, icon: <Clock size={14} /> },
    { id: 'verifying', label: 'Verifying', count: verifyingItems.length, icon: <Radio size={14} /> },
    { id: 'completed', label: 'Completed', count: completedItems.length, icon: <Check size={14} /> },
    { id: 'created', label: 'Created by Me', count: createdItems.length, icon: <Sparkles size={14} /> },
  ];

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
            <span style={{ fontSize: '1.4rem' }}>🎯</span>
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
        style={{
          padding: '16px 20px',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.14) 0%, rgba(22, 29, 47, 0.8) 100%)',
          border: '1.5px solid rgba(109, 61, 245, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          backdropFilter: 'blur(16px)',
          transition: 'var(--transition-smooth)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-magenta))',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 16px var(--accent-purple-glow)'
            }}
          >
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '13.5px', color: 'var(--text-primary)' }}>
              Creator Analytics & Tier Hub
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              Activity charts, audience engagement, and skip insights →
            </div>
          </div>
        </div>

        <Button variant="ghost" size="sm" icon={<ArrowRight size={14} />} iconPosition="right">
          Open Hub
        </Button>
      </div>

      {/* 4-Segmented Pipeline Tabs (Phase 24) */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          padding: '6px',
          background: 'var(--bg-surface-glass)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          overflowX: 'auto'
        }}
      >
        {TABS.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                background: isActive ? 'var(--accent-purple)' : 'transparent',
                color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                fontWeight: isActive ? 800 : 600,
                fontSize: '13px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'var(--transition-fast)'
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              <span
                style={{
                  padding: '1px 7px',
                  borderRadius: 'var(--radius-full)',
                  background: isActive ? 'rgba(255, 255, 255, 0.25)' : 'var(--bg-surface-elevated)',
                  color: isActive ? '#FFFFFF' : 'var(--text-muted)',
                  fontSize: '11px',
                  fontWeight: 800
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ACCEPTED CHALLENGES (ACTIVE PIPELINE) */}
      {activeTab === 'accepted' && (
        <>
          {acceptedItems.length === 0 ? (
            <EmptyState
              variant="orbit"
              icon="🎯"
              title="No active missions in your orbit"
              description="Your next creation is waiting. Accept a challenge and start your creative streak!"
              actionText="Explore Challenges"
              onAction={() => navigateTo('home')}
              secondaryActionText="View Showcase"
              onSecondaryAction={() => navigateTo('showcase')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              {acceptedItems.map(item => {
                const catColor = getCategoryColor(item.challenge.category);
                return (
                  <div
                    key={item.id}
                    className="card anim-slide-in"
                    style={{
                      padding: 'clamp(20px, 3.5vw, 26px)',
                      borderRadius: 'var(--radius-2xl)',
                      background: 'var(--bg-surface-elevated)',
                      border: '1.5px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-md)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-4)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Category Top Glow Line */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: `linear-gradient(90deg, ${catColor.color} 0%, ${catColor.border} 100%)`,
                        boxShadow: `0 0 10px ${catColor.glow}`
                      }}
                    />

                    {/* Header: Title, Category & Action buttons */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              padding: '2px 9px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: catColor.bg,
                              border: `1px solid ${catColor.border}`,
                              color: catColor.color,
                              fontWeight: 800,
                              textTransform: 'capitalize'
                            }}
                          >
                            #{item.challenge.category}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              padding: '2px 9px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(109, 61, 245, 0.15)',
                              border: '1px solid rgba(109, 61, 245, 0.3)',
                              color: 'var(--accent-purple)',
                              fontWeight: 700
                            }}
                          >
                            ACTIVE MISSION
                          </span>
                        </div>

                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                          "{item.challenge.title}"
                        </h3>

                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0', lineHeight: 1.4 }}>
                          {item.challenge.description}
                        </p>

                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
                          Accepted {new Date(item.acceptedAt).toLocaleDateString()} • +{item.earnedXp ?? 10} XP accept bonus
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigateTo('active', item.challenge.id)}
                          icon={<ArrowRight size={14} />}
                        >
                          Focus Mission
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigateTo('verify')}
                          icon={<ShieldCheck size={14} />}
                        >
                          Verify Proof
                        </Button>
                      </div>
                    </div>

                    {/* Integrated 5-Stage Stepper Pipeline */}
                    <div style={{ marginTop: 'var(--space-2)' }}>
                      <ChallengeProgressPipeline
                        currentStage={item.progressStage || (item.status === 'in_progress' ? 'creating' : 'accepted')}
                        timestamps={item.progressTimestamps}
                        onAdvanceStage={(stage) => updateChallengeProgress(item.challengeId, stage)}
                        onVerifyClick={() => navigateTo('verify')}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB 2: VERIFYING SUBMISSIONS */}
      {activeTab === 'verifying' && (
        <>
          {verifyingItems.length === 0 ? (
            <EmptyState
              variant="orbit"
              icon="🔍"
              title="No submissions pending verification"
              description="When you film and submit your challenge proof link, track automated and community verification progress here."
              actionText="View Accepted Challenges"
              onAction={() => setActiveTab('accepted')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {verifyingItems.map(item => {
                const catColor = getCategoryColor(item.challenge.category);
                return (
                  <div
                    key={item.id}
                    className="card anim-slide-in"
                    style={{
                      padding: '20px 24px',
                      borderRadius: 'var(--radius-xl)',
                      background: 'var(--bg-surface-elevated)',
                      border: '1.5px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '50%',
                          background: 'rgba(109, 61, 245, 0.15)',
                          color: 'var(--accent-purple)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 0 16px rgba(109, 61, 245, 0.3)'
                        }}
                      >
                        <Radio size={22} style={{ animation: 'spin 4s linear infinite' }} />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: catColor.bg,
                              border: `1px solid ${catColor.border}`,
                              color: catColor.color,
                              fontWeight: 800
                            }}
                          >
                            #{item.challenge.category}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(255, 184, 0, 0.15)',
                              color: 'var(--accent-gold)',
                              fontWeight: 800
                            }}
                          >
                            VERIFYING IN ORBIT...
                          </span>
                        </div>

                        <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>
                          "{item.challenge.title}"
                        </div>

                        <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                          Submitted link: <span style={{ color: 'var(--accent-purple)' }}>{item.submittedUrl || 'Link submitted'}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {item.submittedUrl && (
                        <a
                          href={item.submittedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                            padding: '8px 14px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-surface-glass)',
                            border: '1px solid var(--border-subtle)',
                            textDecoration: 'none'
                          }}
                        >
                          <span>Preview Proof</span>
                          <ExternalLink size={13} />
                        </a>
                      )}
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigateTo('verify')}
                        icon={<ShieldCheck size={15} />}
                      >
                        Check Diagnostics
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB 3: COMPLETED MISSIONS */}
      {activeTab === 'completed' && (
        <>
          {completedItems.length === 0 ? (
            <EmptyState
              variant="orbit"
              icon="🏆"
              title="No completed challenges yet"
              description="Complete your first challenge to earn XP, level up your creator rank, and build your community trophy cabinet!"
              actionText="Explore Challenges"
              onAction={() => navigateTo('home')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {completedItems.map(item => {
                const catColor = getCategoryColor(item.challenge.category);
                return (
                  <div
                    key={item.id}
                    className="card anim-slide-in"
                    style={{
                      padding: '18px 22px',
                      borderRadius: 'var(--radius-xl)',
                      background: 'var(--bg-surface-elevated)',
                      border: '1.5px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-sm)',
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
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          background: 'rgba(16, 185, 129, 0.15)',
                          color: 'var(--accent-green)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 0 16px rgba(16, 185, 129, 0.25)',
                          flexShrink: 0
                        }}
                      >
                        <CheckCircle2 size={24} />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <span
                            style={{
                              fontSize: '10.5px',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: catColor.bg,
                              border: `1px solid ${catColor.border}`,
                              color: catColor.color,
                              fontWeight: 800,
                              textTransform: 'capitalize'
                            }}
                          >
                            #{item.challenge.category}
                          </span>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(16, 185, 129, 0.15)',
                              color: 'var(--accent-green)'
                            }}
                          >
                            VERIFIED ✓
                          </span>
                        </div>

                        <div style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                          "{item.challenge.title}"
                        </div>

                        <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                          Completed {new Date(item.completedAt || item.acceptedAt).toLocaleDateString()} • +{item.earnedXp ?? 100} XP awarded
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {item.submittedUrl && (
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
                            color: 'var(--accent-purple)',
                            padding: '6px 14px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(109, 61, 245, 0.12)',
                            border: '1px solid rgba(109, 61, 245, 0.25)',
                            textDecoration: 'none'
                          }}
                        >
                          <span>Proof Link</span>
                          <ExternalLink size={12} />
                        </a>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigateTo('completion', item.challenge.id)}
                        icon={<Sparkles size={14} />}
                      >
                        Celebration
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB 4: CREATED BY ME */}
      {activeTab === 'created' && (
        <>
          {createdItems.length === 0 ? (
            <EmptyState
              variant="orbit"
              icon="🚀"
              title="No challenges created yet"
              description="Launch missions for the community, build your creator score, and track participant analytics!"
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
              {createdItems.map(challenge => (
                <CreatorStatsCard
                  key={challenge.id}
                  challenge={challenge}
                  onToggleStatus={updateChallengeStatus}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
