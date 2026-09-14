import React from 'react';
import { Users, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { squadService } from '../../services/squadService';
import { sounds } from '../../utils/soundEffects';

interface SquadBannerProps {
  onOpenSquads?: () => void;
  compact?: boolean;
}

export const SquadBanner: React.FC<SquadBannerProps> = ({ onOpenSquads, compact = false }) => {
  const { navigateTo } = useApp();
  const userSquad = squadService.getUserSquad();

  const handleClick = () => {
    sounds.playPop();
    if (onOpenSquads) {
      onOpenSquads();
    } else {
      navigateTo('squads');
    }
  };

  if (!userSquad) {
    return (
      <div
        onClick={handleClick}
        style={{
          background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.08) 0%, rgba(0, 240, 255, 0.08) 100%)',
          border: '1.5px dashed var(--color-primary)',
          borderRadius: 'var(--radius-xl)',
          padding: compact ? '12px 16px' : '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'var(--color-orbit-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF'
            }}
          >
            <Users size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-text-primary)' }}>
              Join an Orbit Squad 🚀
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
              Team up with friends to unlock collective +15% XP chest multipliers!
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-orbit"
          style={{ fontSize: '11px', pointerEvents: 'none' }}
        >
          Explore Squads →
        </button>
      </div>
    );
  }

  const percent = Math.min(100, Math.round((userSquad.weeklyXp / userSquad.weeklyGoalXp) * 100));

  return (
    <div
      onClick={handleClick}
      style={{
        background: userSquad.bannerGradient,
        borderRadius: 'var(--radius-xl)',
        padding: compact ? '12px 16px' : '16px 20px',
        color: '#FFFFFF',
        cursor: 'pointer',
        boxShadow: '0 8px 24px rgba(109, 61, 245, 0.25)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s ease'
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none'
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>{userSquad.badgeIcon}</span>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontWeight: 800, fontSize: '15px' }}>
                [{userSquad.tag}] {userSquad.name}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                  padding: '1px 6px',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                #{userSquad.weeklyRank} RANK
              </span>
            </div>
            <div style={{ fontSize: '11px', opacity: 0.9 }}>
              {userSquad.membersCount}/{userSquad.maxMembers} Orbiters • Weekly Goal: {percent}%
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 700 }}>
          <span>Squad Hub</span>
          <ChevronRight size={16} />
        </div>
      </div>

      {/* Progress towards weekly goal */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 700, marginBottom: '4px', opacity: 0.9 }}>
          <span>WEEKLY CHEST (5,000 XP)</span>
          <span>{userSquad.weeklyXp.toLocaleString()} / {userSquad.weeklyGoalXp.toLocaleString()} XP</span>
        </div>
        <div
          style={{
            width: '100%',
            height: '6px',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: 'var(--radius-full)',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              width: `${percent}%`,
              height: '100%',
              backgroundColor: '#00FFA3',
              borderRadius: 'var(--radius-full)',
              boxShadow: '0 0 10px #00FFA3'
            }}
          />
        </div>
      </div>
    </div>
  );
};
