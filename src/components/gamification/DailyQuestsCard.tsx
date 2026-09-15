import React, { useState, useEffect } from 'react';
import { fireConfetti } from '../../utils/confetti';
import type { DailyQuest, AppView } from '../../types';
import { leaderboardService } from '../../services/leaderboardService';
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
  const [quests, setQuests] = useState<DailyQuest[]>(() => leaderboardService.getDailyQuests());
  const [resetTimer, setResetTimer] = useState(leaderboardService.getResetTimeRemaining());

  useEffect(() => {
    const interval = setInterval(() => {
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

      setQuests(leaderboardService.getDailyQuests());
      refreshData();
      showToast(`🎉 Quest Claimed! +${res.xpEarned} Social XP`, 'xp', { xp: res.xpEarned });
    }
  };

  const allClaimed = quests.length > 0 && quests.every(q => q.isClaimed);

  return (
    <div
      className="card"
      style={{
        padding: 'var(--space-5)',
        borderRadius: 'var(--radius-2xl)',
        background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF8FE 100%)',
        border: '1.5px solid var(--color-primary-light)',
        boxShadow: 'var(--shadow-md)',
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
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <Gift size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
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
            color: 'var(--color-orange)',
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-orange-bg)'
          }}
        >
          <Clock size={12} />
          <span>Resets in {resetTimer}</span>
        </div>
      </div>

      {/* Bonus All-Claimed Banner */}
      {allClaimed && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, rgba(0, 210, 180, 0.15) 0%, rgba(41, 121, 255, 0.15) 100%)',
            border: '1px solid #00D2B4',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Sparkles size={16} color="#00D2B4" />
          <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
            All Daily Quests Conquered! You earned maximum bonus XP today 🔥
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
                background: quest.isClaimed ? 'rgba(0, 0, 0, 0.02)' : 'var(--color-surface)',
                border: quest.isClaimed ? '1px dashed var(--color-border)' : '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                transition: 'all 0.15s'
              }}
            >
              {/* Icon + Quest Description */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                <span style={{ fontSize: '1.4rem' }}>{quest.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span style={{ fontWeight: 800, fontSize: '12px', color: 'var(--color-text-primary)', textDecoration: quest.isClaimed ? 'line-through' : 'none' }}>
                      {quest.title}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 900,
                        color: 'var(--color-primary)',
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-primary-bg)'
                      }}
                    >
                      +{quest.rewardXp} XP
                    </span>
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                    {quest.description}
                  </div>

                  {/* Progress Bar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '6px', background: 'var(--color-border)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${progressPercent}%`,
                          height: '100%',
                          background: quest.isClaimed 
                            ? 'var(--color-text-muted)' 
                            : 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-pink) 100%)',
                          borderRadius: 'var(--radius-full)',
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-text-muted)' }}>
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
                      color: 'var(--color-success)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-success-bg)'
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
                      background: 'linear-gradient(135deg, #FFB800 0%, #FF8A3D 100%)',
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
                      color: 'var(--color-primary)',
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
