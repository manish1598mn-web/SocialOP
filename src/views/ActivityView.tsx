import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/common/EmptyState';
import { realtimeFeedService } from '../services/realtimeFeedService';
import { leaderboardService } from '../services/leaderboardService';
import { formatRelativeTime } from '../utils/formatTime';
import type { ActivityEvent, CommunityActivityEvent } from '../types';
import { 
  CheckCircle2, 
  Sparkles, 
  Trophy, 
  Zap, 
  Award, 
  Radio, 
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

type HistoryFilter = 'all' | 'complete' | 'create' | 'milestone' | 'level_up';
type StreamTab = 'community' | 'personal';

export const ActivityView: React.FC = () => {
  const { activities, user, navigateTo } = useApp();
  const { showToast } = useToast();

  const [activeStreamTab, setActiveStreamTab] = useState<StreamTab>('community');
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const [communityEvents, setCommunityEvents] = useState<CommunityActivityEvent[]>([]);
  const [activeCount, setActiveCount] = useState<number>(0);

  useEffect(() => {
    const unsubscribe = realtimeFeedService.subscribe((events) => {
      setCommunityEvents(events);
      setActiveCount(realtimeFeedService.getActiveChallengersCount());
    });
    return unsubscribe;
  }, []);

  const handleReact = (eventId: string, type: 'fire' | 'cheer' | 'hype' = 'fire') => {
    const updated = realtimeFeedService.reactToEvent(eventId, type);
    showToast('🔥 Fire reaction sent!', 'info', { duration: 1800 });
    // Progress the "Community Cheerleader" daily quest (quest_03) only when a
    // reaction is newly added (not toggled off).
    if (updated?.userReacted?.[type]) {
      leaderboardService.recordQuestSignal('quest_03');
    }
  };

  const handleTriggerSim = () => {
    const ev = realtimeFeedService.triggerManualSimulation();
    if (ev) {
      showToast(`New Live Event from ${ev.challengerName}! 🚀`, 'info');
    } else {
      showToast('No demo community activity available yet.', 'info');
    }
  };

  const handleTakeChallenge = (challengeId: string) => {
    navigateTo('challenge-detail', challengeId);
  };

  const filteredHistory = activities.filter(item => {
    if (historyFilter === 'all') return true;
    return item.type === historyFilter;
  });

  const getEventIcon = (event: ActivityEvent) => {
    switch (event.type) {
      case 'complete':
        return <CheckCircle2 size={18} color="var(--color-success)" />;
      case 'create':
        return <Sparkles size={18} color="var(--color-pink)" />;
      case 'milestone':
        return <Trophy size={18} color="var(--color-orange)" />;
      case 'level_up':
        return <Award size={18} color="var(--color-primary)" />;
      default:
        return <Zap size={18} color="var(--color-primary)" />;
    }
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', paddingBottom: '80px' }}>
      {/* Top Header & Metrics Ribbon */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>⚡</span>
            <h1 className="text-h1" style={{ margin: 0 }}>Activity</h1>
          </div>

          <button
            onClick={handleTriggerSim}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: 'var(--radius-full)', gap: '6px', fontSize: '11px', fontWeight: 800 }}
          >
            <RefreshCw size={13} />
            <span>Simulate Action</span>
          </button>
        </div>

        {/* Live Overview Stats Ribbon */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 'var(--space-3)',
            padding: 'var(--space-4)',
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-xl)',
            border: '1.5px solid var(--color-border)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div>
            <div className="text-caption">ACTIVE NOW</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-success)', display: 'inline-block' }} className="anim-badge-pulse" />
              <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-text-primary)' }}>
                {activeCount.toLocaleString()}
              </span>
            </div>
          </div>

          <div>
            <div className="text-caption">SOCIAL XP</div>
            <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-primary)', marginTop: '2px' }}>
              ⭐ {user.xp.toLocaleString()}
            </div>
          </div>

          <div>
            <div className="text-caption">STREAK</div>
            <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-orange)', marginTop: '2px' }}>
              🔥 {user.streakDays} Days
            </div>
          </div>

          <div>
            <div className="text-caption">CREDITS</div>
            <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-pink)', marginTop: '2px' }}>
              💎 {user.creatorCredits}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Stream Tabs Switcher */}
      <div
        style={{
          display: 'flex',
          background: 'var(--color-bg)',
          padding: '4px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)'
        }}
      >
        <button
          onClick={() => setActiveStreamTab('community')}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 'var(--radius-lg)',
            border: 'none',
            background: activeStreamTab === 'community' ? 'var(--color-surface)' : 'transparent',
            color: activeStreamTab === 'community' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: activeStreamTab === 'community' ? 800 : 600,
            fontSize: 'var(--text-sm)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: activeStreamTab === 'community' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <Radio size={16} color={activeStreamTab === 'community' ? 'var(--color-success)' : undefined} className={activeStreamTab === 'community' ? 'anim-badge-pulse' : ''} />
          <span>Live Community Pulse ({communityEvents.length})</span>
        </button>

        <button
          onClick={() => setActiveStreamTab('personal')}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 'var(--radius-lg)',
            border: 'none',
            background: activeStreamTab === 'personal' ? 'var(--color-surface)' : 'transparent',
            color: activeStreamTab === 'personal' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: activeStreamTab === 'personal' ? 800 : 600,
            fontSize: 'var(--text-sm)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: activeStreamTab === 'personal' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <Trophy size={16} />
          <span>Your History ({activities.length})</span>
        </button>
      </div>

      {/* TAB 1: LIVE COMMUNITY PULSE */}
      {activeStreamTab === 'community' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {communityEvents.map((event) => (
            <div
              key={event.id}
              className="card anim-slide-in"
              style={{
                padding: 'var(--space-5)',
                borderRadius: 'var(--radius-xl)',
                background: 'var(--color-surface)',
                border: '1.5px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--color-primary-light)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-card)';
              }}
            >
              {/* Header: Avatar, Challenger Info, Platform, Badge */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img
                    src={event.challengerAvatar}
                    alt={event.challengerName}
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid var(--color-border)'
                    }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                        {event.challengerName}
                      </span>
                      {event.badge && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--color-orange-bg)',
                            color: 'var(--color-orange)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}
                        >
                          {event.badge}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {event.challengerHandle} • {formatRelativeTime(event.timestamp)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Body: Action Headline & Challenge Link */}
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '13px' }}>
                    {event.type === 'complete' ? '✅ Finished Challenge:' : event.type === 'accept' ? '🎯 Entered Orbit:' : event.type === 'create' ? '✨ Launched Challenge:' : '🔥 Streak Milestone:'}
                  </span>
                  {event.xpEarned && (
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 900,
                        color: 'var(--color-success)',
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-success-bg)'
                      }}
                    >
                      +{event.xpEarned} XP
                    </span>
                  )}
                </div>

                <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--color-text-primary)' }}>
                  "{event.challengeTitle}"
                </div>
              </div>

              {/* Bottom Row: Emoji Reactions & "Take Challenge" CTA */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                {/* Unified Fire Reaction Button */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => handleReact(event.id, 'fire')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-full)',
                      border: event.userReacted?.fire ? '1.5px solid var(--color-orange)' : '1px solid var(--color-border)',
                      background: event.userReacted?.fire ? 'var(--color-orange-bg)' : 'var(--color-surface)',
                      color: event.userReacted?.fire ? 'var(--color-orange)' : 'var(--color-text-secondary)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                    title="Send Fire"
                  >
                    <span>🔥</span>
                    <span>{event.reactions.fire + (event.reactions.cheer || 0) + (event.reactions.hype || 0)}</span>
                  </button>
                </div>

                {/* Direct Action */}
                <button
                  onClick={() => handleTakeChallenge(event.challengeId)}
                  className="btn btn-ghost btn-sm"
                  style={{
                    gap: '4px',
                    fontSize: '11px',
                    fontWeight: 800,
                    color: 'var(--color-primary)'
                  }}
                >
                  <span>Do This Challenge</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: PERSONAL HISTORY */}
      {activeStreamTab === 'personal' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* History Filters */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px', scrollbarWidth: 'none' }}>
            {[
              { label: 'All Activities', value: 'all' as const },
              { label: '✅ Challenges', value: 'complete' as const },
              { label: '✨ Created', value: 'create' as const },
              { label: '🏆 Milestones', value: 'milestone' as const },
              { label: '⭐ Level Ups', value: 'level_up' as const }
            ].map(tab => (
              <button
                key={tab.value}
                onClick={() => setHistoryFilter(tab.value)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: `1.5px solid ${historyFilter === tab.value ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  backgroundColor: historyFilter === tab.value ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                  color: historyFilter === tab.value ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  fontWeight: 700,
                  fontSize: 'var(--text-xs)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Activity Timeline List */}
          <div className="card" style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-2xl)', background: 'var(--color-surface)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {filteredHistory.map((item, index) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                    paddingBottom: index < filteredHistory.length - 1 ? 'var(--space-4)' : '0',
                    borderBottom: index < filteredHistory.length - 1 ? '1px solid var(--color-border)' : 'none'
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px',
                      border: '1px solid var(--color-border)'
                    }}
                  >
                    {getEventIcon(item)}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '2px' }}>
                      <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>
                        {item.title}
                      </h4>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(item.timestamp)}
                      </span>
                    </div>

                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginBottom: '4px', margin: '4px 0' }}>
                      {item.description}
                    </p>

                    {item.xpReward && (
                      <span
                        className="badge"
                        style={{
                          backgroundColor: 'var(--color-primary-bg)',
                          color: 'var(--color-primary)',
                          fontSize: '10px',
                          padding: '2px 8px'
                        }}
                      >
                        +{item.xpReward} XP
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {filteredHistory.length === 0 && (
                <div style={{ textAlign: 'center', padding: 'var(--space-6) 0', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  No activities found in this filter category.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activities.length === 0 && communityEvents.length === 0 && (
        <EmptyState
          variant="orbit"
          icon="🌙"
          title="Your activity log is empty"
          description="Accept your first challenge, verify social proofs, or cheer peer submissions to build your cosmic footprint!"
          actionText="Explore Missions"
          onAction={() => navigateTo('home')}
          secondaryActionText="View Showcase"
          onSecondaryAction={() => navigateTo('showcase')}
        />
      )}
    </div>
  );
};
