import React from 'react';
import { X as CloseIcon, ShieldCheck, CheckCircle2, AlertTriangle, Sparkles, Scale } from 'lucide-react';
import { Button } from '../common/Button';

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
  if (!isOpen) return null;

  const handleAgree = () => {
    if (onAccept) onAccept();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '680px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflow: 'hidden',
          borderRadius: 'var(--radius-2xl)',
          border: '1.5px solid var(--color-border)'
        }}
      >
        {/* Sticky Header */}
        <div
          style={{
            padding: 'var(--space-5) var(--space-6)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--color-surface)',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2 className="text-h2" style={{ margin: 0, fontSize: '1.25rem' }}>Creator Terms & Safety Guidelines</h2>
              <p className="text-caption" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                SocialOP Creator Code of Conduct & Mission Standards
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-icon btn-ghost"
            style={{ borderRadius: '50%', width: '36px', height: '36px' }}
            aria-label="Close modal"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          style={{
            padding: 'var(--space-6)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-5)'
          }}
        >
          {/* Quick Summary Alert */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'rgba(108, 61, 245, 0.08)',
              border: '1.5px solid rgba(108, 61, 245, 0.25)',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}
          >
            <Sparkles size={20} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              <strong style={{ color: 'var(--color-primary)' }}>Motive of Creator Lab: </strong>
              We build challenges that inspire creativity, humor, and real-world connection. By creating a challenge, you commit to maintaining a safe, fun, and verifiably fair community for all challengers.
            </div>
          </div>

          {/* 6 Core Pillars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Pillar 1: Proof of Participation */}
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                gap: '14px'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(245, 158, 11, 0.15)',
                  color: 'var(--color-warning)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  flexShrink: 0
                }}
              >
                1
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--text-sm)', fontWeight: 800 }}>
                  Proof of Participation Requirement
                </h4>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Before launching any challenge, a creator must <strong>complete at least 1 community challenge</strong>. This ensures creators understand the participant journey and prevents bot/throwaway accounts. *(Genesis Mode waives this only when 0 challenges exist to seed the platform).*
                </p>
              </div>
            </div>

            {/* Pillar 2: Safety & Harm Prevention */}
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                gap: '14px'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  color: 'var(--color-danger)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  flexShrink: 0
                }}
              >
                2
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--text-sm)', fontWeight: 800 }}>
                  Zero Tolerance for Harm & Dangerous Stunts
                </h4>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Challenges involving traffic/driving stunts, fire/explosives, extreme heights, self-harm, weapon handling, illegal vandalism, harassment/bullying, or non-consensual filming of strangers are strictly prohibited and result in permanent bans.
                </p>
              </div>
            </div>

            {/* Pillar 3: Verification Feasibility */}
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                gap: '14px'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(59, 130, 246, 0.15)',
                  color: '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  flexShrink: 0
                }}
              >
                3
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--text-sm)', fontWeight: 800 }}>
                  Objective Public Social Verification
                </h4>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Every mission must be provable via a public social link (TikTok, Instagram, YouTube, X, Reddit, Threads, Facebook, Snapchat). Challenges cannot ask participants to reveal sensitive private info (home addresses, IDs, passwords, phone numbers).
                </p>
              </div>
            </div>

            {/* Pillar 4: Anti-Spam & Commercial Integrity */}
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                gap: '14px'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(168, 85, 247, 0.15)',
                  color: '#A855F7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  flexShrink: 0
                }}
              >
                4
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--text-sm)', fontWeight: 800 }}>
                  No Financial Demands or Commercial Spam
                </h4>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Challenges cannot require payment, crypto donations, gambling entries, or multi-level marketing. Promotional commercial ads, affiliate links, and gibberish prompts will be pruned.
                </p>
              </div>
            </div>

            {/* Pillar 5: Creator Credit Economy */}
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                gap: '14px'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(236, 72, 153, 0.15)',
                  color: '#EC4899',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  flexShrink: 0
                }}
              >
                5
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--text-sm)', fontWeight: 800 }}>
                  1 Credit Per Launch & Positive Ratio
                </h4>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Launching 1 challenge consumes 1 Creator Credit. Completing another member&apos;s challenge replenishes +1 Creator Credit and grants Social XP. This ensures creators stay active contributors.
                </p>
              </div>
            </div>

            {/* Pillar 6: Moderation & Rights */}
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                gap: '14px'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: 'var(--color-success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  flexShrink: 0
                }}
              >
                6
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--text-sm)', fontWeight: 800 }}>
                  Moderation & Creator Trust Score
                </h4>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  SocialOP reserves the right to unlist, quarantine, or remove any challenge that receives community reports. High dump rates or safety flags will penalize the creator&apos;s Trust Score.
                </p>
              </div>
            </div>
          </div>

          {/* Allowed vs Prohibited Reference Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 'var(--space-4)',
              marginTop: 'var(--space-2)'
            }}
          >
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'rgba(16, 185, 129, 0.05)',
                border: '1px solid rgba(16, 185, 129, 0.2)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <CheckCircle2 size={18} color="var(--color-success)" />
                <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Encouraged Missions
                </strong>
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                <li>Wholesome surprises & compliments</li>
                <li>Creative video edits & photo prompts</li>
                <li>Quick fitness, dance, or talent bursts</li>
                <li>Fun social conversations with friends</li>
                <li>Mini acts of kindness & community smiles</li>
              </ul>
            </div>

            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'rgba(239, 68, 68, 0.05)',
                border: '1px solid rgba(239, 68, 68, 0.2)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <AlertTriangle size={18} color="var(--color-danger)" />
                <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Strictly Forbidden
                </strong>
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                <li>Dangerous heights, traffic, or fire</li>
                <li>Harassing or insulting strangers</li>
                <li>Trespassing or property vandalism</li>
                <li>Doxxing or asking for personal addresses</li>
                <li>Pyramid schemes or entry fee demands</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div
          style={{
            padding: 'var(--space-4) var(--space-6)',
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--space-4)',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            <Scale size={14} />
            <span>Applies to all challenge creators</span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="secondary" size="md" onClick={onClose}>
              Close
            </Button>
            <Button variant="primary" size="md" onClick={handleAgree} icon={<CheckCircle2 size={16} />}>
              I Understand & Agree
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
