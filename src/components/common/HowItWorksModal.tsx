import React from 'react';
import { X as CloseIcon, Zap, ArrowRight } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({
  isOpen,
  onClose,
  onStart
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} labelledBy="how-it-works-title" contentStyle={{ maxWidth: '560px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}
            >
              <Zap size={20} fill="white" />
            </div>
            <div>
              <h3 className="text-h2" id="how-it-works-title">How It Works</h3>
              <p className="text-caption" style={{ color: 'var(--color-text-muted)' }}>Simple 3-Step Guide</p>
            </div>
          </div>

          <button onClick={onClose} className="btn-icon btn-ghost" style={{ borderRadius: '50%', width: '36px', height: '36px' }}>
            <CloseIcon size={20} />
          </button>
        </div>

        {/* 3 Step Visual Flow */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
          {/* Step 1 */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '14px',
              alignItems: 'center'
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-bg)',
                color: 'var(--color-primary)',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              1
            </div>
            <div>
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', margin: 0 }}>
                Accept a Challenge
              </h4>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '2px 0 0', lineHeight: 1.4 }}>
                Pick from trending missions across TikTok, Instagram, X, and YouTube.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '14px',
              alignItems: 'center'
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-pink-bg)',
                color: 'var(--color-pink)',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              2
            </div>
            <div>
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', margin: 0 }}>
                Create & Share Proof
              </h4>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '2px 0 0', lineHeight: 1.4 }}>
                Post your challenge on your social channel, then submit the public link to verify.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '14px',
              alignItems: 'center'
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success)',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              3
            </div>
            <div>
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', margin: 0 }}>
                Earn XP & Creator Credits
              </h4>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '2px 0 0', lineHeight: 1.4 }}>
                Level up your profile, climb the leaderboard, and unlock Creator Studio.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => {
            onClose();
            onStart();
          }}
          icon={<ArrowRight size={18} />}
          iconPosition="right"
        >
          Get Started
        </Button>
    </Modal>
  );
};
