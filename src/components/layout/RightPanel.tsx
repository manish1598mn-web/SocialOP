import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateLevel } from '../../services/gamificationService';
import { challengeService } from '../../services/challengeService';
import { realtimeFeedService } from '../../services/realtimeFeedService';
import { activateOnKey } from '../../utils/a11y';
import { formatRelativeTime } from '../../utils/formatTime';
import type { CommunityActivityEvent } from '../../types';
import { 
  Flame, 
  Sparkles, 
  Plus, 
  Clock, 
  Snowflake,
  LogIn,
  Radio
} from 'lucide-react';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';
import { leaderboardService } from '../../services/leaderboardService';

export const RightPanel: React.FC = () => {
  const { user, isGuest, navigateTo, activities, requireAuth, refreshData } = useApp();
  const { showToast } = useToast();
  const [liveEvents, setLiveEvents] = useState<CommunityActivityEvent[]>([]);

  useEffect(() => {
    const unsub = realtimeFeedService.subscribe((events) => {
      setLiveEvents(events.slice(0, 3));
    });
    return unsub;
  }, []);

  const levelInfo = calculateLevel(user.xp);
  // The service's table, not a copy of it (D25). This four-tier ternary was the same
  // arithmetic as `getStreakMultiplier()` — charitably a duplicate, and the reason the
  // register read the multiplier as computed "in two places with different values": the
  // third place, `CompletionCelebration`, had a different table. One implementation now,
  // and it is the one the database's `streak_multiplier()` is documented to match.
  const multiplier = challengeService.getStreakMultiplier();
  const isFrozen = !!user.streakFrozen;
  const freezeCount = user.streakFreezeCount ?? 1;

  const handleToggleFreeze = () => {
    if (isGuest) {
      requireAuth();
      return;
    }

    const res = challengeService.toggleStreakFreeze();
    if (res.success) {
      showToast(res.isFrozen ? '🧊 Streak Freeze armed! 24h protection active.' : 'Streak Freeze disarmed.', 'info');
      refreshData();
    } else {
      showToast('No streak freezes available. Earn more with milestones!', 'warning');
    }
  };

  return (
    <aside className="right-panel-column">
      {/* Mini Profile Summary Widget */}
      {isGuest ? (
        <div
          className="card"
          style={{
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, #FAF8FE 0%, #FFFFFF 100%)',
            border: '1.5px solid var(--color-primary-light)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                color: 'var(--color-primary)'
              }}
            >
              👤
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)' }}>Guest</div>
            </div>
          </div>

          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
            Sign in to save your progress, track streaks, and create challenges.
          </p>

          <Button
            variant="orbit"
            size="sm"
            fullWidth
            onClick={() => requireAuth()}
            icon={<LogIn size={14} />}
          >
            Sign In
          </Button>
        </div>
      ) : (
        <div
          className="card"
          style={{
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-xl)',
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img
                src={user.avatar}
                alt={user.displayName}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--color-primary-bg)'
                }}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                  {user.displayName}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                  @{user.username}
                </div>
              </div>
            </div>

            <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 800, fontSize: '10px' }}>
              LVL {levelInfo.level}
            </span>
          </div>

          {/* Level Progress Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 700, marginBottom: '4px', color: 'var(--color-text-muted)' }}>
              <span>{levelInfo.title}</span>
              <span>{user.xp} / {levelInfo.nextLevelXp} XP</span>
            </div>
            <div style={{ height: '6px', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${levelInfo.progressPercent}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-pink) 100%)',
                  borderRadius: 'var(--radius-full)'
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Streak & XP Multiplier Widget */}
      <div
        className="card"
        style={{
          padding: 'var(--space-4)',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF9F5 100%)',
          border: '1.5px solid rgba(255, 138, 61, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={18} color="var(--color-orange)" fill="var(--color-orange)" />
            <span style={{ fontWeight: 800, fontSize: 'var(--text-xs)', color: 'var(--color-orange)' }}>
              {isGuest ? 'DAILY STREAK' : `${user.streakDays}-DAY ACTIVE STREAK`}
            </span>
          </div>

          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              backgroundColor: 'var(--color-orange-bg)',
              color: 'var(--color-orange)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)'
            }}
          >
            {multiplier}x XP ACTIVE
          </span>
        </div>

        <p style={{ fontSize: '11px', color: 'var(--color-text-secondary)', lineHeight: 1.35 }}>
          ⏱ <strong>{leaderboardService.getResetTimeRemaining()} left today</strong> to complete a challenge and maintain your multiplier!
        </p>

        <Button
          variant={isFrozen ? 'accent-pink' : 'secondary'}
          size="sm"
          onClick={handleToggleFreeze}
          icon={<Snowflake size={13} />}
          style={{ fontSize: '10px', padding: '6px 10px', width: '100%', justifyContent: 'center' }}
        >
          {isFrozen ? '❄️ Streak Freeze Active' : `🧊 Equip Streak Freeze (${freezeCount})`}
        </Button>
      </div>

      {/* Quick Create CTA */}
      <div
        className="card"
        style={{
          padding: 'var(--space-4)',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, #1C1033 0%, #351A68 100%)',
          color: 'white',
          boxShadow: '0 8px 24px rgba(28, 16, 51, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={16} color="var(--color-accent-neon)" />
          <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-accent-neon)' }}>
            CREATOR LAB
          </span>
        </div>

        <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'white', lineHeight: 1.3 }}>
          Launch a Challenge
        </div>

        <p style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.35 }}>
          Create and share interactive challenges with the community.
        </p>

        <Button
          variant="orbit"
          size="sm"
          fullWidth
          onClick={() => {
            if (isGuest) {
              requireAuth('create');
            } else {
              navigateTo('create');
            }
          }}
          icon={<Plus size={14} strokeWidth={3} />}
          style={{ marginTop: '4px', fontSize: '11px' }}
        >
          {isGuest ? 'Sign In to Launch' : 'Launch Challenge'}
        </Button>
      </div>

      {/* Live Community Pulse Ticker */}
      <div
        className="card"
        style={{
          padding: 'var(--space-4)',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Radio size={12} color="var(--color-success)" className="anim-badge-pulse" />
            <span style={{ fontWeight: 800, fontSize: '11px', color: 'var(--color-text-primary)', letterSpacing: '0.04em' }}>
              ORBIT PULSE
            </span>
          </div>
          <button
            onClick={() => navigateTo('activity')}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '10px', color: 'var(--color-primary)', padding: '2px 6px', fontWeight: 700 }}
          >
            Live Feed →
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {liveEvents.length > 0 ? (
            liveEvents.map(event => (
              <div
                key={event.id}
                role="button"
                tabIndex={0}
                onClick={() => navigateTo('challenge-detail', event.challengeId)}
                onKeyDown={activateOnKey(() => navigateTo('challenge-detail', event.challengeId))}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '11px',
                  lineHeight: 1.35,
                  padding: '6px 8px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-bg)',
                  cursor: 'pointer',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'var(--color-primary-bg)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'var(--color-bg)';
                }}
              >
                <img
                  src={event.challengerAvatar}
                  alt={event.challengerName}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    flexShrink: 0
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {event.challengerName}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {event.type === 'complete' ? 'Completed' : 'Accepted'} "{event.challengeTitle}"
                  </div>
                </div>
                <span style={{ fontSize: '9px', color: 'var(--color-text-muted)', flexShrink: 0 }}>
                  {formatRelativeTime(event.timestamp)}
                </span>
              </div>
            ))
          ) : (
            activities.slice(0, 3).map(act => (
              <div
                key={act.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  fontSize: '11px',
                  lineHeight: 1.35
                }}
              >
                <span style={{ fontSize: '13px', marginTop: '1px' }}>{act.icon}</span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {act.title}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={10} />
                    <span>{formatRelativeTime(act.timestamp)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
};
