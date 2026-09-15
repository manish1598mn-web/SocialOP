import React from 'react';
import { X as CloseIcon, CheckCircle2, Lock } from 'lucide-react';
import type { Achievement } from '../../types';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface AchievementDetailModalProps {
  achievement: Achievement | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AchievementDetailModal: React.FC<AchievementDetailModalProps> = ({
  achievement,
  isOpen,
  onClose
}) => {
  if (!achievement) return null;

  const progressPercent = Math.min(100, Math.round((achievement.progress / achievement.maxProgress) * 100));

  return (
    <Modal isOpen={isOpen} onClose={onClose} labelledBy="achievement-detail-title" contentStyle={{ maxWidth: '440px', textAlign: 'center' }}>
        <button
          onClick={onClose}
          className="btn-icon btn-ghost"
          style={{ position: 'absolute', top: '16px', right: '16px', borderRadius: '50%', width: '36px', height: '36px' }}
        >
          <CloseIcon size={20} />
        </button>

        {/* Big Icon */}
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            background: achievement.isUnlocked
              ? 'linear-gradient(135deg, #FFF3EB 0%, var(--color-primary-bg) 100%)'
              : 'var(--color-bg)',
            border: `2px solid ${achievement.isUnlocked ? 'var(--color-primary)' : 'var(--color-border)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3rem',
            margin: 'var(--space-2) auto var(--space-4)',
            boxShadow: achievement.isUnlocked ? 'var(--shadow-primary)' : 'none',
            filter: achievement.isUnlocked ? 'none' : 'grayscale(100%)'
          }}
        >
          {achievement.icon}
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
          {achievement.isUnlocked ? (
            <span className="badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', fontWeight: 800 }}>
              <CheckCircle2 size={13} /> UNLOCKED
            </span>
          ) : (
            <span className="badge" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-muted)', fontWeight: 800 }}>
              <Lock size={13} /> IN PROGRESS ({progressPercent}%)
            </span>
          )}
        </div>

        <h3 className="text-h2" id="achievement-detail-title" style={{ color: 'var(--color-text-primary)', marginBottom: '6px' }}>
          {achievement.title}
        </h3>

        <p className="text-body-sm" style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-5)' }}>
          {achievement.description}
        </p>

        {/* Progress Box */}
        <div
          style={{
            padding: 'var(--space-4)',
            backgroundColor: 'var(--color-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            marginBottom: 'var(--space-6)',
            textAlign: 'left'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: '6px' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>PROGRESS</span>
            <span style={{ color: 'var(--color-primary)' }}>
              {achievement.progress.toLocaleString()} / {achievement.maxProgress.toLocaleString()}
            </span>
          </div>

          <div style={{ width: '100%', height: '8px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-border)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-mint) 100%)',
                borderRadius: 'var(--radius-full)',
                transition: 'width 0.4s ease'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: 'var(--text-xs)' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Reward upon unlock:</span>
            <span style={{ fontWeight: 800, color: 'var(--color-primary)' }}>+{achievement.rewardXp} Social XP</span>
          </div>
        </div>

        <Button variant="primary" size="md" fullWidth onClick={onClose}>
          Awesome
        </Button>
    </Modal>
  );
};
