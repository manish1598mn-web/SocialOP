import React from 'react';
import { useApp } from '../../context/AppContext';
import { Flame, ShieldAlert, Sparkles, Snowflake } from 'lucide-react';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';
import { challengeService } from '../../services/challengeService';
import { leaderboardService } from '../../services/leaderboardService';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const StreakMultiplierCard: React.FC = () => {
  const { user, isGuest, refreshData } = useApp();
  const { showToast } = useToast();

  const multiplier = user.streakDays >= 14 ? 2.0 : user.streakDays >= 7 ? 1.5 : user.streakDays >= 3 ? 1.25 : 1.0;
  const isFrozen = !!user.streakFrozen;
  const freezeCount = user.streakFreezeCount ?? 1;

  const handleToggleFreeze = () => {
    if (isGuest) {
      showToast('Sign in to equip streak freeze safeguards.', 'info');
      return;
    }

    const res = challengeService.toggleStreakFreeze();
    if (res.success) {
      showToast(res.isFrozen ? '🧊 Streak Freeze equipped! Your streak is protected for 24h.' : 'Streak Freeze unequipped.', 'info');
      refreshData();
    } else {
      showToast('No streak freezes available. Complete 7-day milestones to earn more!', 'warning');
    }
  };

  return (
    <div
      className="card"
      style={{
        padding: 'clamp(20px, 4vw, 28px)',
        borderRadius: 'var(--radius-2xl)',
        background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF8F3 100%)',
        border: '1.5px solid rgba(255, 138, 61, 0.3)',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)'
      }}
    >
      {/* Top Banner Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-orange-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-orange)'
            }}
          >
            <Flame size={20} fill="var(--color-orange)" />
          </div>
          <div>
            <h3 className="text-h3" style={{ fontSize: '1.1rem', color: 'var(--color-text-primary)' }}>
              Daily Streak & Multipliers
            </h3>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              {isGuest ? 'Guest Mode (Temporary Streak)' : `${user.streakDays}-Day Active Streak 🔥`}
            </div>
          </div>
        </div>

        {/* Multiplier Badge */}
        <div
          style={{
            padding: '6px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, var(--color-orange) 0%, var(--color-pink) 100%)',
            color: 'white',
            fontWeight: 800,
            fontSize: 'var(--text-xs)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 4px 12px rgba(255, 138, 61, 0.35)'
          }}
        >
          <Sparkles size={13} />
          <span>{multiplier}x XP MULTIPLIER ACTIVE</span>
        </div>
      </div>

      {/* 7-Day Flame Track */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '6px',
          padding: '12px',
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)'
        }}
      >
        {DAYS_OF_WEEK.map((day, idx) => {
          const isToday = idx === 6; // Sunday / Today in cycle
          const isCompleted = idx < 6; // Mon-Sat active
          return (
            <div
              key={day}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 4px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isToday ? 'var(--color-orange-bg)' : isCompleted ? 'var(--color-bg)' : 'transparent',
                border: isToday ? '1.5px solid var(--color-orange)' : '1px solid transparent'
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 800, color: isToday ? 'var(--color-orange)' : 'var(--color-text-muted)' }}>
                {day}
              </span>
              <span style={{ fontSize: '1.2rem', filter: isCompleted || isToday ? 'none' : 'grayscale(100%) opacity(40%)' }}>
                {isCompleted ? '🔥' : isToday ? '⚡' : '⚪'}
              </span>
              <span style={{ fontSize: '9px', fontWeight: 700, color: isCompleted ? 'var(--color-success)' : isToday ? 'var(--color-orange)' : 'var(--color-text-muted)' }}>
                {isCompleted ? '✓ +150' : isToday ? 'Today' : '—'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Streak Freeze & Safeguard Footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-3)',
          paddingTop: 'var(--space-2)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
          <ShieldAlert size={16} color="var(--color-orange)" />
          <span>
            ⏱ <strong>{leaderboardService.getResetTimeRemaining()} left today</strong> to complete a challenge and preserve your streak.
          </span>
        </div>

        <Button
          variant={isFrozen ? 'accent-pink' : 'secondary'}
          size="sm"
          onClick={handleToggleFreeze}
          icon={<Snowflake size={14} />}
          style={{ fontSize: '11px', padding: '6px 12px' }}
        >
          {isFrozen ? '❄️ Streak Freeze Active' : `🧊 Equip Freeze (${freezeCount} left)`}
        </Button>
      </div>
    </div>
  );
};
