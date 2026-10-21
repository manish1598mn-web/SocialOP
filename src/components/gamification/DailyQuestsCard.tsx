import React, { useState, useEffect, useMemo } from 'react';
import { fireConfetti } from '../../utils/confetti';
import type { DailyQuest, AppView } from '../../types';
import { leaderboardService } from '../../services/leaderboardService';
import { challengeService } from '../../services/challengeService';
import { sounds } from '../../utils/soundEffects';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Clock, Check, Sparkles, Gift, ArrowRight } from 'lucide-react';

interface DailyQuestsCardProps {
  onNavigateAction?: (view: AppView) => void;
}

export const DailyQuestsCard: React.FC<DailyQuestsCardProps> = ({ onNavigateAction }) => {
  const { user, refreshData } = useApp();
  const { showToast } = useToast();
  // Derived, not snapshotted (D27). This used to be `useState(() => getDailyQuests())`
  // re-read only inside `handleClaim`, so progress earned anywhere else in the app —
  // firing a reaction on the showcase is the one that exists — left the card showing a
  // stale counter and, worse, with no Claim button for a quest the user had finished.
  // Reading the service's own version makes the card follow the data instead of a copy
  // of it taken at mount.
  const questVersion = leaderboardService.getDataVersion();
  const quests = useMemo(() => {
    return questVersion >= 0 ? leaderboardService.getDailyQuests() : [];
  }, [questVersion]);
  const [resetTimer, setResetTimer] = useState(leaderboardService.getResetTimeRemaining());

  useEffect(() => {
    const interval = setInterval(() => {
      // Doubles as the poll for progress recorded outside this component: setting the
      // timer re-renders, and the memo above re-reads on the version it sees then.
      setResetTimer(leaderboardService.getResetTimeRemaining());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleClaim = (e: React.MouseEvent, quest: DailyQuest) => {
    e.stopPropagation();
    const res = leaderboardService.claimQuestReward(quest.id, user);
    if (res.success) {
      sounds.playAccept();
      void fireConfetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6D3DF5', '#FF4D8D', '#00D2B4', '#FFB800']
      });

      // No `setQuests` here any more: claiming persists, which bumps the version, which
      // is what the memo above depends on.
      refreshData();
      showToast(`🎉 Quest Claimed! +${res.xpEarned} Social XP`, 'xp', { xp: res.xpEarned });
    }
  };

  const allClaimed = quests.length > 0 && quests.every(q => q.isClaimed);
  const claimedXp = quests.filter(q => q.isClaimed).reduce((sum, q) => sum + q.rewardXp, 0);
  const streakMultiplier = challengeService.getStreakMultiplier();

  return (
    <div
      className="card"
      style={{
        padding: 'var(--space-5)',
        borderRadius: 'var(--radius-2xl)',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
      }}
    >
      {/* Header: Title + Countdown Timer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-magenta) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: '0 2px 10px rgba(109, 61, 245, 0.35)'
            }}
          >
            <Gift size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
              Daily Quests
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            fontWeight: 800,
            color: 'var(--accent-orange)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(255, 122, 0, 0.12)',
            border: '1px solid rgba(255, 122, 0, 0.25)'
          }}
        >
          <Clock size={12} />
          <span>Resets in {resetTimer}</span>
        </div>
      </div>

      {/* 7-Day Orbital Streak Calendar (Phase 19) */}
      <div
        style={{
          padding: '12px 14px',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--bg-surface-glass)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '14px' }}>🔥</span>
            <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-primary)' }}>
              {user.streakDays}-Day Orbit Streak
            </span>
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 184, 0, 0.15)',
              color: 'var(--accent-gold)',
              border: '1px solid rgba(255, 184, 0, 0.3)'
            }}
          >
            {streakMultiplier}x XP Multiplier
          </span>
        </div>

        {/* 7 Days Dots */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((dayLabel, idx) => {
            const todayIdx = (new Date().getDay() + 6) % 7; // 0 = Mon, 6 = Sun
            const isToday = idx === todayIdx;
            const isPastActive = idx < todayIdx && user.streakDays > (todayIdx - idx);
            const isCompletedToday = isToday && user.streakDays > 0;

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  flex: 1
                }}
              >
                <div
                  style={{
                    width: isToday ? '26px' : '22px',
                    height: isToday ? '26px' : '22px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    fontWeight: 800,
                    background: isCompletedToday || isToday
                      ? 'linear-gradient(135deg, var(--accent-orange) 0%, var(--accent-gold) 100%)'
                      : isPastActive
                      ? 'rgba(16, 185, 129, 0.2)'
                      : 'var(--bg-surface-elevated)',
                    color: isToday || isCompletedToday
                      ? '#ffffff'
                      : isPastActive
                      ? 'var(--accent-green)'
                      : 'var(--text-muted)',
                    border: isToday
                      ? '2px solid var(--accent-gold)'
                      : isPastActive
                      ? '1px solid var(--accent-green)'
                      : '1px solid var(--border-subtle)',
                    boxShadow: isToday ? '0 0 10px rgba(255, 184, 0, 0.4)' : undefined,
                    transition: 'var(--transition-fast)'
                  }}
                >
                  {isToday ? '🔥' : isPastActive ? '✓' : ''}
                </div>
                <span
                  style={{
                    fontSize: '9.5px',
                    fontWeight: isToday ? 800 : 600,
                    color: isToday ? 'var(--text-primary)' : 'var(--text-muted)'
                  }}
                >
                  {dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bonus All-Claimed Banner */}
      {allClaimed && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Sparkles size={16} color="var(--accent-green)" />
          <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-primary)' }}>
            All Daily Quests Conquered! +{claimedXp} Social XP claimed today 🔥
          </span>
        </div>
      )}

      {/* Quests List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {quests.map(quest => {
          const isComplete = quest.progress >= quest.maxProgress;
          const progressPercent = Math.min(100, Math.round((quest.progress / quest.maxProgress) * 100));

          return (
            <div
              key={quest.id}
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-lg)',
                background: quest.isClaimed ? 'rgba(255, 255, 255, 0.02)' : 'var(--bg-surface-glass)',
                border: quest.isClaimed ? '1px dashed var(--border-subtle)' : '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                transition: 'var(--transition-fast)'
              }}
            >
              {/* Icon + Quest Description */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                <span style={{ fontSize: '1.4rem' }}>{quest.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span style={{ fontWeight: 800, fontSize: '12px', color: 'var(--text-primary)', textDecoration: quest.isClaimed ? 'line-through' : 'none' }}>
                      {quest.title}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 900,
                        color: 'var(--accent-purple)',
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-full)',
                        background: 'rgba(109, 61, 245, 0.12)'
                      }}
                    >
                      +{quest.rewardXp} XP
                    </span>
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    {quest.description}
                  </div>

                  {/* Progress Bar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '6px', background: 'var(--border-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${progressPercent}%`,
                          height: '100%',
                          background: quest.isClaimed 
                            ? 'var(--text-muted)' 
                            : 'linear-gradient(90deg, var(--accent-purple) 0%, var(--accent-magenta) 100%)',
                          borderRadius: 'var(--radius-full)',
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)' }}>
                      {quest.progress} / {quest.maxProgress}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div>
                {quest.isClaimed ? (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      color: 'var(--accent-green)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(16, 185, 129, 0.12)'
                    }}
                  >
                    <Check size={12} strokeWidth={3} />
                    <span>Done</span>
                  </span>
                ) : isComplete ? (
                  <button
                    onClick={e => handleClaim(e, quest)}
                    className="btn btn-primary btn-sm"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-orange) 100%)',
                      border: 'none',
                      color: 'white',
                      fontWeight: 900,
                      fontSize: '11px',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-full)',
                      boxShadow: '0 4px 12px rgba(255, 184, 0, 0.35)',
                      animation: 'pulseGlow 1.5s infinite'
                    }}
                  >
                    Claim!
                  </button>
                ) : (
                  <button
                    onClick={() => quest.actionView && onNavigateAction?.(quest.actionView)}
                    className="btn btn-ghost btn-sm"
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--accent-purple)',
                      gap: '4px',
                      padding: '4px 8px'
                    }}
                  >
                    <span>Go</span>
                    <ArrowRight size={11} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

