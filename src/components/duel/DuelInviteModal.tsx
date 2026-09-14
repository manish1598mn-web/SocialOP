import React, { useState } from 'react';
import { X, Copy, Check, Swords, MessageCircle, QrCode } from 'lucide-react';
import type { Challenge, Duel } from '../../types';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { duelService } from '../../services/duelService';
import { Button } from '../common/Button';
import { QRCodeDisplay } from '../common/QRCodeDisplay';

interface DuelInviteModalProps {
  challenge: Challenge;
  isOpen: boolean;
  onClose: () => void;
  onDuelCreated?: (duel: Duel) => void;
}

export const DuelInviteModal: React.FC<DuelInviteModalProps> = ({
  challenge,
  isOpen,
  onClose,
  onDuelCreated
}) => {
  const { user, isGuest, requireAuth } = useApp();
  const { showToast } = useToast();

  const [copied, setCopied] = useState(false);
  const [createdDuel, setCreatedDuel] = useState<Duel | null>(null);
  const [showQr, setShowQr] = useState(false);

  if (!isOpen) return null;

  const handleCreateDuel = () => {
    if (isGuest) {
      requireAuth('create');
      return;
    }

    try {
      const duel = duelService.createDuel(challenge.id, user, 350);
      setCreatedDuel(duel);
      if (onDuelCreated) onDuelCreated(duel);
      showToast('⚔️ Duel link generated! Send it to your friend.', 'success');
    } catch (e: any) {
      showToast(e.message || 'Failed to create duel', 'danger');
    }
  };

  const inviteUrl = createdDuel 
    ? `${window.location.origin}/?duel=${createdDuel.inviteCode}`
    : `${window.location.origin}/?challenge=${challenge.id}&duel=1`;

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    showToast('Copied duel invite link! 📋', 'success', { duration: 1500 });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const text = `⚔️ I just challenged you to "${challenge.title}" on SocialOP! Think you can beat me? Accept the duel here: ${inviteUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content anim-slide-in" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: '480px', borderRadius: 'var(--radius-2xl)', padding: 'clamp(20px, 4vw, 28px)' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div 
              style={{ 
                width: '38px', 
                height: '38px', 
                borderRadius: '50%', 
                background: 'linear-gradient(135deg, var(--color-orange) 0%, var(--color-pink) 100%)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(255, 138, 61, 0.35)'
              }}
            >
              <Swords size={20} />
            </div>
            <div>
              <h3 className="text-h2" style={{ margin: 0, fontSize: '1.25rem' }}>Duel a Friend</h3>
              <p className="text-caption" style={{ color: 'var(--color-text-muted)' }}>Head-to-head showdown</p>
            </div>
          </div>

          <button onClick={onClose} className="btn-icon btn-ghost" style={{ borderRadius: '50%' }}>
            <X size={20} />
          </button>
        </div>

        {/* Challenge Snippet Card */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-bg)',
            border: '1.5px solid var(--color-border)',
            marginBottom: 'var(--space-5)'
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '4px' }}>
            CHALLENGE PROMPT
          </div>
          <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
            "{challenge.title}"
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
            Both of you complete this mission. Community votes crown the winner! 🏆
          </div>
        </div>

        {!createdDuel ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>⚔️🔥</div>
            <h4 className="text-h3" style={{ marginBottom: '8px' }}>Ready to Battle?</h4>
            <p className="text-body-sm" style={{ marginBottom: 'var(--space-5)' }}>
              Generate an invite link. When your friend accepts, both of you have 24 hours to post your proof. Winner takes <strong>+350 Social XP</strong>!
            </p>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleCreateDuel}
              icon={<Swords size={18} />}
              style={{ fontWeight: 800 }}
            >
              CREATE DUEL & GET LINK
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Invite Code Display */}
            <div
              style={{
                padding: '16px',
                borderRadius: 'var(--radius-xl)',
                background: 'linear-gradient(135deg, rgba(108, 61, 245, 0.08) 0%, rgba(255, 45, 117, 0.08) 100%)',
                border: '1.5px dashed var(--color-primary)',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>
                YOUR DUEL CODE
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--color-primary)', letterSpacing: '2px', margin: '4px 0 8px' }}>
                {createdDuel.inviteCode}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Share this link with your opponent:
              </div>
            </div>

            {/* Copy Link Row */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="input-field"
                style={{ fontSize: 'var(--text-xs)', background: 'var(--color-bg)', flex: 1 }}
              />
              <Button
                variant={copied ? 'secondary' : 'primary'}
                size="md"
                onClick={handleCopy}
                icon={copied ? <Check size={16} /> : <Copy size={16} />}
                style={{ flexShrink: 0, fontWeight: 700 }}
              >
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>

            {/* Quick Share Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <Button
                variant="secondary"
                size="md"
                onClick={handleShareWhatsApp}
                icon={<MessageCircle size={16} color="#25D366" />}
                style={{ fontWeight: 700, fontSize: 'var(--text-xs)' }}
              >
                WhatsApp
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => setShowQr(!showQr)}
                icon={<QrCode size={16} />}
                style={{ fontWeight: 700, fontSize: 'var(--text-xs)' }}
              >
                {showQr ? 'Hide QR' : 'Show QR'}
              </Button>
            </div>

            {/* QR Code Section */}
            {showQr && (
              <div style={{ marginTop: 'var(--space-3)' }}>
                <QRCodeDisplay
                  url={inviteUrl}
                  size={170}
                  label="Scan with phone camera to accept duel"
                  downloadFileName={`duel-invite-${challenge.id}`}
                />
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              style={{ marginTop: '4px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}
            >
              Done
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
