import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { orbitPassService } from '../../services/orbitPassService';
import { challengeService } from '../../services/challengeService';
import { sounds } from '../../utils/soundEffects';
import type { OrbitPassTier } from '../../types';
import { 
  X, 
  Lock, 
  CheckCircle2, 
  Gift, 
  Clock, 
  Crown
} from 'lucide-react';
import { Button } from '../common/Button';
import confetti from 'canvas-confetti';

interface OrbitPassModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OrbitPassModal: React.FC<OrbitPassModalProps> = ({
  isOpen,
  onClose
}) => {
  const { user, refreshData } = useApp();
  const { showToast } = useToast();

  const userXp = typeof user?.xp === 'number' && !isNaN(user.xp) ? user.xp : 0;
  const seasonInfo = orbitPassService.getSeasonInfo();
  const [tiers, setTiers] = useState<OrbitPassTier[]>(() => orbitPassService.getTiers(userXp));

  // Sync tiers whenever the modal is opened or user XP updates
  useEffect(() => {
    if (isOpen) {
      setTiers(orbitPassService.getTiers(userXp));
    }
  }, [isOpen, userXp]);

  if (!isOpen) return null;

  const validTiers = Array.isArray(tiers) && tiers.length > 0 ? tiers : orbitPassService.getTiers(userXp);
  const currentTier = validTiers.filter(t => t.isUnlocked).length;
  const nextTier = validTiers.find(t => !t.isUnlocked);
  const lastTier = validTiers[validTiers.length - 1];
  const nextTierXp = nextTier ? nextTier.requiredXp : (lastTier?.requiredXp || 4000);
  const prevTierXp = currentTier > 0 && validTiers[currentTier - 1] 
    ? validTiers[currentTier - 1].requiredXp 
    : 0;
  
  const xpDenominator = Math.max(1, nextTierXp - prevTierXp);
  const xpProgressPercent = nextTier 
    ? Math.min(100, Math.max(0, Math.round(((userXp - prevTierXp) / xpDenominator) * 100)))
    : 100;

  const handleClaim = (tierNumber: number) => {
    const result = orbitPassService.claimReward(tierNumber, userXp);
    if (result.success) {
      sounds.playAccept();
      try {
        if (typeof confetti === 'function') {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 }
          });
        }
      } catch {}

      // Apply actual reward to user profile
      if (result.tier) {
        if (result.tier.rewardType === 'xp' && typeof result.tier.rewardValue === 'number') {
          challengeService.addXp(result.tier.rewardValue);
        } else if (result.tier.rewardType === 'freeze_token' && typeof result.tier.rewardValue === 'number') {
          const u = challengeService.getUser();
          u.streakFreezeCount = (u.streakFreezeCount || 0) + result.tier.rewardValue;
        } else if (result.tier.rewardType === 'creator_credits' && typeof result.tier.rewardValue === 'number') {
          const u = challengeService.getUser();
          u.creatorCredits = (u.creatorCredits || 0) + result.tier.rewardValue;
        }
        refreshData();
      }

      showToast(result.message, 'success');
      setTiers(orbitPassService.getTiers(challengeService.getUser().xp));
    } else {
      showToast(result.message, 'info');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 12000 }}>
      <div
        className="modal-content anim-slide-in"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 'var(--radius-2xl)',
          padding: 'clamp(20px, 4vw, 32px)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #FF8A3D 0%, #FF4D8D 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(255, 138, 61, 0.4)'
              }}
            >
              <Crown size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 className="text-h2" style={{ margin: 0, fontSize: '1.3rem' }}>
                  Orbit Season {seasonInfo.seasonNumber}: {seasonInfo.seasonName}
                </h2>
                <span className="badge" style={{ backgroundColor: 'rgba(255, 138, 61, 0.15)', color: 'var(--color-orange)', fontWeight: 800, fontSize: '10px' }}>
                  LIVE
                </span>
              </div>
              <p className="text-body-sm" style={{ margin: '2px 0 0', color: 'var(--color-text-muted)' }}>
                {seasonInfo.tagline}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-icon btn-ghost"
            style={{ borderRadius: '50%', width: '36px', height: '36px' }}
            aria-label="Close pass modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Season Hero Banner */}
        <div
          style={{
            padding: 'var(--space-5)',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, #6D3DF5 0%, #8B5CF6 50%, #FF4D8D 100%)',
            color: '#FFFFFF',
            marginBottom: 'var(--space-5)',
            boxShadow: '0 8px 24px rgba(109, 61, 245, 0.3)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.9 }}>
                  Current Standing
                </span>
                <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>
                  Tier {currentTier} of {seasonInfo.totalTiers}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(0, 0, 0, 0.25)',
                  backdropFilter: 'blur(6px)',
                  fontSize: '11px',
                  fontWeight: 800
                }}
              >
                <Clock size={13} />
                <span>{seasonInfo.daysRemaining}d Remaining</span>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div style={{ marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, marginBottom: '4px', opacity: 0.9 }}>
                <span>{user.xp} Total XP</span>
                <span>{nextTier ? `Next: Tier ${nextTier.tier} (${nextTier.requiredXp} XP)` : 'Max Tier Achieved! 👑'}</span>
              </div>
              <div
                style={{
                  height: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                  borderRadius: '999px',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${xpProgressPercent}%`,
                    backgroundColor: '#00FFA3',
                    borderRadius: '999px',
                    boxShadow: '0 0 10px rgba(0, 255, 163, 0.8)',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Reward Tiers List */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--text-xs)', fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '12px', letterSpacing: '0.05em' }}>
            Seasonal Rewards Track
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tiers.map(t => {
              const isReadyToClaim = t.isUnlocked && !t.isClaimed;

              return (
                <div
                  key={t.tier}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: t.isClaimed 
                      ? 'rgba(16, 185, 129, 0.05)' 
                      : isReadyToClaim 
                        ? 'rgba(109, 61, 245, 0.06)' 
                        : 'var(--color-bg)',
                    border: `1.5px solid ${
                      t.isClaimed 
                        ? 'rgba(16, 185, 129, 0.25)' 
                        : isReadyToClaim 
                          ? 'var(--color-primary-light)' 
                          : 'var(--color-border)'
                    }`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: t.isUnlocked ? 'var(--color-surface)' : 'rgba(0,0,0,0.04)',
                        border: '1px solid var(--color-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem',
                        flexShrink: 0
                      }}
                    >
                      {t.icon}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)' }}>
                          TIER {t.tier}
                        </span>
                        <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                          • {t.requiredXp} XP Required
                        </span>
                      </div>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                        {t.rewardTitle}
                      </div>
                    </div>
                  </div>

                  <div>
                    {t.isClaimed ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)', fontSize: '11px', fontWeight: 800 }}>
                        <CheckCircle2 size={16} />
                        <span>Claimed</span>
                      </div>
                    ) : isReadyToClaim ? (
                      <Button
                        variant="orbit"
                        size="sm"
                        onClick={() => handleClaim(t.tier)}
                        icon={<Gift size={14} />}
                        style={{ fontSize: '11px', padding: '6px 14px', fontWeight: 800 }}
                      >
                        Claim Reward
                      </Button>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-text-muted)', fontSize: '11px', fontWeight: 700 }}>
                        <Lock size={14} />
                        <span>Locked</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 'var(--space-3)' }}>
          <Button variant="secondary" size="md" onClick={onClose}>
            Close Track
          </Button>
        </div>
      </div>
    </div>
  );
};
