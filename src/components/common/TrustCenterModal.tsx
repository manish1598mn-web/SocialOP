import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  HelpCircle,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  Mail,
  Zap,
  Flame,
  Award
} from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export type TrustTab = 'how' | 'privacy' | 'safety' | 'help';

interface TrustCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: TrustTab;
}

export const TrustCenterModal: React.FC<TrustCenterModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'how'
}) => {
  const [activeTab, setActiveTab] = useState<TrustTab>(initialTab);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="trust-center-title"
      contentStyle={{
        maxWidth: '680px',
        width: '94%',
        maxHeight: '85vh',
        padding: '0',
        borderRadius: 'var(--radius-2xl)',
        backgroundColor: 'var(--color-surface)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Modal Header */}
      <div
        style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--color-bg)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary-bg)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Shield size={20} />
          </div>
          <div>
            <h2
              id="trust-center-title"
              style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                margin: 0,
                color: 'var(--color-text-primary)',
                letterSpacing: '-0.02em'
              }}
            >
              SocialOP Trust & Resources
            </h2>
            <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
              Transparency, safety standards & platform assistance
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close dialog"
          style={{
            background: 'none',
            border: 'none',
            padding: '8px',
            borderRadius: 'var(--radius-full)',
            cursor: 'pointer',
            color: 'var(--color-text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.15s ease'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = 'var(--color-bg-elevated)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--color-text-muted)';
          }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Tab Bar */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          padding: '8px 16px',
          gap: '8px',
          overflowX: 'auto',
          scrollbarWidth: 'none'
        }}
        role="tablist"
      >
        {[
          { id: 'how', label: 'How to Use', icon: <Lightbulb size={14} /> },
          { id: 'privacy', label: 'Privacy Policy', icon: <Lock size={14} /> },
          { id: 'safety', label: 'Safety Guidelines', icon: <Shield size={14} /> },
          { id: 'help', label: 'Help & Support', icon: <HelpCircle size={14} /> }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id as TrustTab)}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-full)',
                fontSize: '12.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.18s ease',
                backgroundColor: isActive ? 'var(--color-primary-bg)' : 'transparent',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                border: isActive ? '1px solid rgba(109, 61, 245, 0.25)' : '1px solid transparent'
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body (Scrollable) */}
      <div
        style={{
          padding: '24px',
          overflowY: 'auto',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          fontSize: '13px',
          lineHeight: 1.6,
          color: 'var(--color-text-secondary)'
        }}
      >
        {/* 1. HOW TO USE */}
        {activeTab === 'how' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 6px 0' }}>
                How SocialOP Works
              </h3>
              <p style={{ margin: 0, fontSize: '13px' }}>
                SocialOP is a challenge platform where real creators accept missions, record original content, submit proof links, and level up.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
              {[
                {
                  step: '01',
                  title: 'Discover & Accept Missions',
                  desc: 'Browse hundreds of challenges across Viral, Video, Fitness, IRL, and Creative genres. Tap "Accept Mission" to lock in your spot.',
                  icon: <Zap size={18} color="var(--color-primary)" />
                },
                {
                  step: '02',
                  title: 'Create & Share Proof',
                  desc: 'Record original content following the challenge prompt and post it publicly on Instagram, TikTok, YouTube, or X.',
                  icon: <Flame size={18} color="var(--color-orange)" />
                },
                {
                  step: '03',
                  title: 'Automated Proof Verification',
                  desc: 'Paste your public post URL. Our multi-factor verification engine analyzes URL accessibility, platform metadata, and post tags.',
                  icon: <CheckCircle2 size={18} color="var(--color-success)" />
                },
                {
                  step: '04',
                  title: 'Earn XP, Streaks & Trophies',
                  desc: 'Every verified proof grants Social XP, extends your active daily streak, unlocks Cosmic Trophies, and builds your Creator Score.',
                  icon: <Award size={18} color="var(--color-yellow)" />
                }
              ].map(item => (
                <div
                  key={item.step}
                  style={{
                    padding: '14px 16px',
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
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                      <span style={{ fontSize: '10px', fontWeight: 900, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                        Step {item.step}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                        {item.title}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.45 }}>
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. PRIVACY POLICY */}
        {activeTab === 'privacy' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 6px 0' }}>
                Privacy Policy
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px' }}>
                Last updated: 2026. We believe in minimal data footprint, user consent, and clear privacy practices.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  1. Google Authentication Data
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                  When you authenticate via Google OAuth, SocialOP only receives your verified email address, display name, and avatar picture. We never request access to your contacts, Google Drive files, or sensitive personal data.
                </div>
              </div>

              <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  2. Public Proof Submissions
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                  Proof links submitted for verification must be publicly visible posts on supported social networks. When verified, your username, challenge title, and post link may appear in the community proof showcase. You can toggle proof showcase visibility in <strong>Settings → Privacy</strong>.
                </div>
              </div>

              <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  3. Zero Ad Trackers & Data Brokers
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                  SocialOP does not sell personal information to data brokers, nor do we run cross-site tracking scripts. Your telemetry and progress metrics remain within our secure cloud infrastructure.
                </div>
              </div>

              <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  4. User Control & Data Deletion
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                  You retain complete ownership over your account. You can clear local cached data, disconnect handles, or request permanent deletion anytime by reaching out to our privacy team.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. SAFETY GUIDELINES */}
        {activeTab === 'safety' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 6px 0' }}>
                Community Safety Standards
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px' }}>
                Social challenges must always be entertaining, creative, and safe. We enforce zero tolerance for dangerous or abusive behavior.
              </p>
            </div>

            <div
              style={{
                padding: '12px 16px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'rgba(255, 77, 77, 0.08)',
                border: '1px solid rgba(255, 77, 77, 0.25)',
                display: 'flex',
                gap: '12px'
              }}
            >
              <AlertTriangle size={20} color="var(--color-danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 800, color: 'var(--color-danger)', fontSize: '13px', marginBottom: '2px' }}>
                  Prohibited Content & Actions
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.45 }}>
                  Any challenge or proof found in violation will be immediately purged, and the offending account permanently restricted:
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                {
                  rule: 'No Dangerous Physical Hazards',
                  desc: 'Never perform or encourage activities involving dangerous heights, moving vehicles, fire, self-harm, or hazardous chemical stunts.'
                },
                {
                  rule: 'No Harassment or Bullying',
                  desc: 'Challenges cannot target, insult, degrade, or humiliate individuals, whether creators or members of the general public.'
                },
                {
                  rule: 'No Trespassing or Property Damage',
                  desc: 'Never enter private property without permission, disrupt public facilities, or damage private/public infrastructure.'
                },
                {
                  rule: 'No Doxxing or Private Information',
                  desc: 'Do not publish or request personal phone numbers, physical addresses, real names, or login credentials.'
                },
                {
                  rule: 'No Financial Scams or Pyramid Schemes',
                  desc: 'Challenges must never solicit monetary entry fees, investment schemes, or deceptive promotional financial claims.'
                }
              ].map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '12.5px', color: 'var(--color-text-primary)', marginBottom: '2px' }}>
                    ⛔ {item.rule}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)' }}>
                    {item.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. HELP & SUPPORT */}
        {activeTab === 'help' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 6px 0' }}>
                Help & Support Center
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px' }}>
                Find answers to common questions or reach out to our team for assistance.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  Q: Why did my social post verification fail?
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                  Verification requires: (1) Post must be set to <strong>Public</strong> visibility, (2) The post URL must be directly accessible without login, and (3) Ensure you included the relevant challenge keyword or topic in your caption.
                </div>
              </div>

              <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  Q: Can I use SocialOP without signing in?
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                  Yes! Guest users can freely accept challenges, track daily streaks, and submit verified proofs. When you want to synchronize your achievements across devices, sign in with Google in one tap.
                </div>
              </div>

              <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  Q: How do I report a violation?
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
                  Click the <strong>Report</strong> flag on any challenge card or community proof. Reports are triaged automatically by safety heuristics and human reviewers.
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '14px 18px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-primary-bg)',
                border: '1px solid rgba(109, 61, 245, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={18} color="var(--color-primary)" />
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '13px' }}>
                    Need Direct Assistance?
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)' }}>
                    Email our support team at support@socialop.app
                  </div>
                </div>
              </div>
              <a
                href="mailto:support@socialop.app"
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: 'var(--color-primary)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span>Send Email</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div
        style={{
          padding: '14px 24px',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'flex-end',
          backgroundColor: 'var(--color-bg)'
        }}
      >
        <Button variant="secondary" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
};
