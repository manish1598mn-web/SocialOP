import React from 'react';
import { UserX, ShieldAlert, X } from 'lucide-react';
import { Button } from '../common/Button';
import { challengeService } from '../../services/challengeService';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

interface BlockUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  userToBlock: {
    id: string;
    username: string;
    displayName?: string;
    avatar?: string;
  };
  onBlockSuccess?: () => void;
}

export const BlockUserModal: React.FC<BlockUserModalProps> = ({
  isOpen,
  onClose,
  userToBlock,
  onBlockSuccess
}) => {
  const { refreshData } = useApp();
  const { showToast } = useToast();

  if (!isOpen) return null;

  const handleBlock = () => {
    challengeService.blockUser(
      userToBlock.id,
      userToBlock.username,
      userToBlock.displayName,
      userToBlock.avatar
    );
    refreshData();
    showToast(`Blocked @${userToBlock.username}. Their challenges will be hidden.`, 'info', { icon: '🚫' });
    if (onBlockSuccess) {
      onBlockSuccess();
    }
    onClose();
  };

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
          maxWidth: '440px',
          width: '90%',
          padding: 'clamp(24px, 5vw, 32px)',
          borderRadius: 'var(--radius-2xl)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
          position: 'relative'
        }}
      >
        <button
          onClick={onClose}
          className="btn-icon btn-ghost"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            borderRadius: '50%',
            width: '32px',
            height: '32px'
          }}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        {/* Header Icon */}
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-danger-bg)',
            color: 'var(--color-danger)',
            border: '2px solid rgba(239, 68, 68, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 'var(--space-4)',
            boxShadow: '0 0 20px rgba(239, 68, 68, 0.2)'
          }}
        >
          <UserX size={26} />
        </div>

        <h3
          className="text-h2"
          style={{
            fontSize: '1.25rem',
            marginBottom: 'var(--space-2)',
            color: 'var(--color-text-primary)'
          }}
        >
          Block @{userToBlock.username}?
        </h3>

        <p className="text-body-sm" style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
          Are you sure you want to block <strong>{userToBlock.displayName || userToBlock.username}</strong>?
        </p>

        {/* Explain consequences clearly */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            marginBottom: 'var(--space-6)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-primary)', fontWeight: 700 }}>
            <ShieldAlert size={14} color="var(--color-danger)" />
            <span>What happens when you block:</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
            <li>Their challenges will be hidden from all your feeds and discovery.</li>
            <li>You won't see their proofs or comments across community sections.</li>
            <li>They cannot see your public profile or activity.</li>
            <li>You can unblock them at any time in <strong>Settings → Privacy</strong>.</li>
          </ul>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <Button
            type="button"
            variant="ghost"
            fullWidth
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            fullWidth
            onClick={handleBlock}
          >
            Block User
          </Button>
        </div>
      </div>
    </div>
  );
};
