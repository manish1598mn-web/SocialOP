import React, { useState } from 'react';
import { X as CloseIcon, ShieldAlert, Check, Flag, UserX } from 'lucide-react';
import type { Challenge, ReportReason, UserReportReason } from '../../types';
import { Button } from '../common/Button';
import { challengeService } from '../../services/challengeService';
import { useToast } from '../../context/ToastContext';

export interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  challenge?: Challenge;
  targetUser?: {
    id: string;
    username: string;
    displayName?: string;
    avatar?: string;
  };
  initialMode?: 'challenge' | 'user';
}

const CHALLENGE_REPORT_REASONS: string[] = [
  'Unsafe / Dangerous',
  'Spam',
  'Duplicate',
  'Offensive / Hate Speech',
  'Harassment / Bullying',
  'Copyright Issue',
  'Misleading / Scam',
  'Sexual Content',
  'Other'
];

const USER_REPORT_REASONS: UserReportReason[] = [
  'Harassment',
  'Spam / Bot',
  'Impersonation',
  'Inappropriate Content',
  'Offensive Behavior',
  'Other'
];

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  challenge,
  targetUser,
  initialMode
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'challenge' | 'user'>(() => {
    if (initialMode) return initialMode;
    if (challenge && targetUser) return 'challenge';
    if (targetUser) return 'user';
    return 'challenge';
  });

  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) return;

    if (activeTab === 'challenge' && challenge) {
      challengeService.reportChallenge(challenge.id, selectedReason as ReportReason, details.trim());
      showToast('Challenge report submitted. Our team will review this promptly.', 'info', { icon: '🛡️' });
    } else if (activeTab === 'user' && (targetUser || challenge)) {
      const uId = targetUser?.id || challenge?.creatorId || 'unknown';
      challengeService.reportUser(uId, selectedReason as UserReportReason, details.trim());
      showToast('User report submitted. Thank you for keeping SocialOP safe.', 'info', { icon: '🛡️' });
    }

    setSubmitted(true);
    setTimeout(() => {
      onClose();
      setSubmitted(false);
      setSelectedReason(null);
      setDetails('');
    }, 1500);
  };

  const showTabSwitch = challenge && targetUser;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}
    >
      <div
        className="modal-content anim-slide-in"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '480px',
          width: '90%',
          maxHeight: '88vh',
          overflowY: 'auto',
          borderRadius: 'var(--radius-2xl)',
          padding: 'clamp(20px, 4vw, 32px)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
          position: 'relative'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-danger-bg)',
                color: 'var(--color-danger)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShieldAlert size={20} />
            </div>
            <div>
              <h3 className="text-h2" style={{ margin: 0, fontSize: '1.25rem' }}>
                {activeTab === 'challenge' ? 'Report Challenge' : 'Report User'}
              </h3>
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                Help keep the SocialOP community safe and trustworthy
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-icon btn-ghost"
            style={{ borderRadius: '50%', width: '34px', height: '34px' }}
            aria-label="Close modal"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* Tab Switch if both Challenge and User are available */}
        {showTabSwitch && (
          <div
            style={{
              display: 'flex',
              padding: '4px',
              backgroundColor: 'var(--color-bg)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: 'var(--space-4)'
            }}
          >
            <button
              type="button"
              onClick={() => {
                setActiveTab('challenge');
                setSelectedReason(null);
              }}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                backgroundColor: activeTab === 'challenge' ? 'var(--color-surface)' : 'transparent',
                color: activeTab === 'challenge' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                boxShadow: activeTab === 'challenge' ? 'var(--shadow-sm)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Flag size={14} />
              <span>Report Challenge</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('user');
                setSelectedReason(null);
              }}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                backgroundColor: activeTab === 'user' ? 'var(--color-surface)' : 'transparent',
                color: activeTab === 'user' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                boxShadow: activeTab === 'user' ? 'var(--shadow-sm)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <UserX size={14} />
              <span>Report Creator</span>
            </button>
          </div>
        )}

        {submitted ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-6) 0' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-4)',
                boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)'
              }}
            >
              <Check size={32} color="var(--color-success)" />
            </div>
            <h4 className="text-h3" style={{ marginBottom: '8px' }}>Report Received</h4>
            <p className="text-body-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Thank you for helping protect our community. Our safety team will review this report within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Target Description */}
            <p className="text-body-sm" style={{ marginBottom: 'var(--space-3)', color: 'var(--color-text-secondary)' }}>
              {activeTab === 'challenge' && challenge ? (
                <>Why are you reporting <strong style={{ color: 'var(--color-text-primary)' }}>"{challenge.title.slice(0, 40)}..."</strong>?</>
              ) : targetUser ? (
                <>Why are you reporting <strong style={{ color: 'var(--color-text-primary)' }}>@{targetUser.username}</strong>?</>
              ) : challenge ? (
                <>Why are you reporting creator <strong style={{ color: 'var(--color-text-primary)' }}>{challenge.creatorHandle}</strong>?</>
              ) : (
                <>Please select a reason for this report:</>
              )}
            </p>

            {/* Reasons List */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                marginBottom: 'var(--space-4)',
                maxHeight: '260px',
                overflowY: 'auto',
                paddingRight: '4px'
              }}
            >
              {(activeTab === 'challenge' ? CHALLENGE_REPORT_REASONS : USER_REPORT_REASONS).map(reason => {
                const isSelected = selectedReason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedReason(reason)}
                    style={{
                      padding: '9px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: isSelected ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                      color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      fontWeight: isSelected ? 800 : 600,
                      fontSize: 'var(--text-xs)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span>{reason}</span>
                    {isSelected && <Check size={15} />}
                  </button>
                );
              })}
            </div>

            {/* Optional Details Textarea with char counter */}
            <div className="input-group" style={{ marginBottom: 'var(--space-5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <label className="input-label" style={{ margin: 0, fontSize: '11px' }}>
                  Additional details (Optional)
                </label>
                <span style={{ fontSize: '10px', color: details.length > 450 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                  {details.length}/500
                </span>
              </div>
              <textarea
                value={details}
                onChange={e => setDetails(e.target.value.slice(0, 500))}
                placeholder="Provide any additional context to help our moderation team..."
                className="input-field"
                rows={2}
                style={{ resize: 'none', fontSize: '12px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <Button type="button" variant="ghost" fullWidth onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" fullWidth disabled={!selectedReason}>
                Submit Report
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
