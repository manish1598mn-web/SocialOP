import React from 'react';
import { X as CloseIcon, Zap, ArrowRight } from 'lucide-react';
import { Button } from './Button';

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
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '560px' }}>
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
              <h3 className="text-h2">How It Works</h3>
              <p className="text-caption" style={{ color: 'var(--color-text-muted)' }}>Simple 3-Step Guide</p>
            </div>
          </div>

          <button onClick={onClose} className="btn-icon btn-ghost" style={{ borderRadius: '50%', width: '36px', height: '36px' }}>
            <CloseIcon size={20} />
          </button>
        </div>

        {/* 3 Step Visual Flow */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
          {/* Step 1 */}
          <div
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start'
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
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '2px' }}>
                Discover & Accept or Skip
              </h4>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                Browse available challenges across supported social platforms. Accept a challenge to begin, or skip to view another.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start'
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
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '2px' }}>
                Do on Social & Submit Link
              </h4>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                Complete the challenge on your social app, then paste the public link here for verification.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start'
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
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '2px' }}>
                Unlock Creator Lab & Publish
              </h4>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                Earn Orbit XP, increase your rank, and create and publish your own challenges.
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
          Get Started 🚀
        </Button>
      </div>
    </div>
  );
};
