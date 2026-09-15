import React, { useState } from 'react';
import { ShieldCheck, X, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface ModerationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ModerationCenterModal: React.FC<ModerationCenterModalProps> = ({
  isOpen,
  onClose
}) => {
  const [safeModeEnabled, setSafeModeEnabled] = useState(true);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="moderation-center-modal-title"
      contentClassName="anim-slide-in"
      contentStyle={{
        maxWidth: '560px',
        maxHeight: '88vh',
        overflowY: 'auto',
        borderRadius: 'var(--radius-2xl)',
        padding: 'clamp(20px, 4vw, 32px)'
      }}
    >
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 id="moderation-center-modal-title" className="text-h2" style={{ margin: 0, fontSize: '1.2rem' }}>
                Safety & Moderation Hub
              </h3>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                SocialOP Trust Score & Community Protection
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-icon btn-ghost"
            style={{ borderRadius: '50%', width: '32px', height: '32px' }}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Community Trust Score Card */}
        <div
          style={{
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(109, 61, 245, 0.08) 100%)',
            border: '1.5px solid rgba(16, 185, 129, 0.3)',
            marginBottom: 'var(--space-4)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-success)', textTransform: 'uppercase' }}>
              Platform Safety Rating
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>
              100% Policy-Safe
            </div>
            <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
              Zero dangerous stunts • Automated AI guardrails active
            </span>
          </div>

          <div
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-success)',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 800
            }}
          >
            Shield Verified
          </div>
        </div>

        {/* Safety Principles Checklist */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <h4 style={{ fontSize: 'var(--text-xs)', fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
            Our 5 Community Safety Rules
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--text-xs)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-neon)" style={{ flexShrink: 0 }} />
              <span><strong>No Hazardous Stunts:</strong> Challenges must never risk physical safety or health.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-neon)" style={{ flexShrink: 0 }} />
              <span><strong>Zero Hate Speech:</strong> Bullying, harassment, or slurs result in an instant ban.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-neon)" style={{ flexShrink: 0 }} />
              <span><strong>Privacy Guard:</strong> Never request private info, phone numbers, or passwords.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-neon)" style={{ flexShrink: 0 }} />
              <span><strong>No Dangerous Strangers:</strong> No in-person meetups with unknown individuals.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-neon)" style={{ flexShrink: 0 }} />
              <span><strong>AI Pre-Screening:</strong> All generated challenges pass strict moderation filters.</span>
            </div>
          </div>
        </div>

        {/* Safe Mode Toggle */}
        <div
          style={{
            padding: 'var(--space-3) var(--space-4)',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-5)'
          }}
        >
          <div>
            <div style={{ fontSize: 'var(--text-xs)', fontWeight: 800, color: 'var(--color-text-primary)' }}>
              Family & Safe Browsing Filter
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
              Filters out mild banter or spicy conversation topics
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSafeModeEnabled(!safeModeEnabled)}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: safeModeEnabled ? 'var(--color-primary)' : 'var(--color-border)',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '11px',
              border: 'none',
              cursor: 'pointer',
              transition: 'background 0.2s ease'
            }}
          >
            {safeModeEnabled ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="primary" size="md" onClick={onClose}>
            Got It
          </Button>
        </div>
    </Modal>
  );
};
