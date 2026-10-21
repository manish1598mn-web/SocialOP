import React from 'react';
import { X as CloseIcon, ShieldCheck, CheckCircle2, AlertTriangle, Heart } from 'lucide-react';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface CreatorTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
}

export const CreatorTermsModal: React.FC<CreatorTermsModalProps> = ({
  isOpen,
  onClose,
  onAccept
}) => {
  const handleAgree = () => {
    if (onAccept) onAccept();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="creator-terms-modal-title"
      overlayStyle={{ zIndex: 1100 }}
      contentStyle={{
        maxWidth: '620px',
        maxHeight: '88vh',
        display: 'flex',
        flexDirection: 'column',
        padding: 0,
        overflow: 'hidden',
        borderRadius: 'clamp(20px, 3.5vw, 28px)',
        border: '1px solid var(--color-border)'
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '18px 24px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'var(--color-surface)',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--color-primary) 0%, #10B981 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
              flexShrink: 0
            }}
          >
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 id="creator-terms-modal-title" style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-text-primary)' }}>
              Creator Guidelines
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--color-text-muted)' }}>
              Keep challenges safe, fun, and verifiably fair for all challengers
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="btn-icon btn-ghost"
          style={{ borderRadius: '50%', width: '36px', height: '36px' }}
          aria-label="Close modal"
        >
          <CloseIcon size={18} />
        </button>
      </div>

      {/* Scrollable Content (div:nth-child(2)) */}
      <div
        style={{
          flex: '1 1 auto',
          minHeight: 0,
          padding: 'clamp(18px, 3vw, 24px)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}
      >
        {/* Clean Side-by-Side Reference */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '12px'
          }}
        >
          {/* Welcome Missions */}
          <div
            style={{
              padding: '16px 18px',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'rgba(16, 185, 129, 0.06)',
              border: '1.5px solid rgba(16, 185, 129, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-success)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <CheckCircle2 size={16} strokeWidth={2.5} />
              </div>
              <strong style={{ fontSize: '12px', color: 'var(--color-success)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Welcome Missions
              </strong>
            </div>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
              <li>Creative video edits & photo prompts</li>
              <li>Fun social banter with consenting friends</li>
              <li>Dance, fitness, and skill bursts</li>
              <li>Acts of kindness & positive vibes</li>
            </ul>
          </div>

          {/* Strictly Prohibited */}
          <div
            style={{
              padding: '16px 18px',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'rgba(239, 68, 68, 0.06)',
              border: '1.5px solid rgba(239, 68, 68, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-danger)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <AlertTriangle size={15} strokeWidth={2.5} />
              </div>
              <strong style={{ fontSize: '12px', color: 'var(--color-danger)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Strictly Prohibited
              </strong>
            </div>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
              <li>Dangerous heights, traffic, or fire stunts</li>
              <li>Harassing or insulting strangers</li>
              <li>Trespassing or property vandalism</li>
              <li>Doxxing or asking for personal addresses</li>
              <li>Pyramid schemes or entry fee demands</li>
            </ul>
          </div>
        </div>

        {/* Creator Safety & Economy Notes Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '10px'
          }}
        >
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary-bg)',
              border: '1px solid rgba(109, 61, 245, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '11.5px',
              color: 'var(--color-text-secondary)'
            }}
          >
            <Heart size={15} color="var(--color-primary)" style={{ flexShrink: 0 }} />
            <span>
              <strong>1 Creator Credit per launch:</strong> Earn credits back by completing challenges.
            </span>
          </div>

          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '11.5px',
              color: 'var(--color-text-secondary)'
            }}
          >
            <ShieldCheck size={15} color="var(--color-success)" style={{ flexShrink: 0 }} />
            <span>
              <strong>Instant Screening:</strong> Unsafe prompts are blocked automatically by our safety system.
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Footer */}
      <div
        style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '10px',
          flexShrink: 0
        }}
      >
        <Button variant="secondary" size="md" onClick={onClose}>
          Close
        </Button>
        <Button variant="primary" size="md" onClick={handleAgree} icon={<CheckCircle2 size={16} />}>
          I Understand & Agree
        </Button>
      </div>
    </Modal>
  );
};
