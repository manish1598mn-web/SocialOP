import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, HelpCircle, X } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';

export interface ConfirmationDialogProps {
  isOpen: boolean;
  title: string;
  description?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel?: () => void;
  onClose?: () => void;
  typedConfirmation?: string;
  typedPrompt?: string;
  icon?: React.ReactNode;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  description,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
  onClose,
  typedConfirmation,
  typedPrompt,
  icon
}) => {
  const [typedValue, setTypedValue] = useState('');
  const handleCancel = onClose || onCancel || (() => {});
  const desc = message || description || '';
  const requiredTyped = typedConfirmation || typedPrompt;

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setTypedValue('');
    }
  }

  // Escape handling and focus management are provided by the Modal primitive.

  const isTypedMatch = !requiredTyped || typedValue.trim().toUpperCase() === requiredTyped.trim().toUpperCase();

  const handleConfirmClick = () => {
    if (isTypedMatch) {
      onConfirm();
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'warning':
        return {
          iconBg: 'rgba(245, 158, 11, 0.15)',
          iconColor: '#f59e0b',
          iconBorder: 'rgba(245, 158, 11, 0.3)',
          confirmVariant: 'primary' as const,
          confirmBg: '#d97706',
          defaultIcon: <AlertCircle size={24} />
        };
      case 'info':
        return {
          iconBg: 'var(--color-primary-bg)',
          iconColor: 'var(--color-primary)',
          iconBorder: 'rgba(109, 61, 245, 0.3)',
          confirmVariant: 'primary' as const,
          confirmBg: 'var(--color-primary)',
          defaultIcon: <HelpCircle size={24} />
        };
      case 'danger':
      default:
        return {
          iconBg: 'var(--color-danger-bg)',
          iconColor: 'var(--color-danger)',
          iconBorder: 'rgba(239, 68, 68, 0.3)',
          confirmVariant: 'danger' as const,
          confirmBg: 'var(--color-danger)',
          defaultIcon: <AlertTriangle size={24} />
        };
    }
  };

  const vStyles = getVariantStyles();

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      labelledBy="confirmation-dialog-title"
      contentClassName="anim-slide-in"
      overlayStyle={{
        zIndex: 1000,
        backgroundColor: 'rgba(0, 0, 0, 0.65)'
      }}
      contentStyle={{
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
        {/* Close Button */}
        <button
          onClick={handleCancel}
          className="btn-icon btn-ghost"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            borderRadius: '50%',
            width: '32px',
            height: '32px'
          }}
          aria-label="Close confirmation dialog"
        >
          <X size={18} />
        </button>

        {/* Icon with colored halo */}
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: vStyles.iconBg,
            color: vStyles.iconColor,
            border: `2px solid ${vStyles.iconBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 'var(--space-4)',
            boxShadow: `0 0 20px ${vStyles.iconBg}`
          }}
        >
          {icon || vStyles.defaultIcon}
        </div>

        {/* Title */}
        <h3
          className="text-h2"
          id="confirmation-dialog-title"
          style={{
            fontSize: '1.25rem',
            marginBottom: 'var(--space-2)',
            color: 'var(--color-text-primary)'
          }}
        >
          {title}
        </h3>

        {/* Description */}
        <p
          className="text-body-sm"
          style={{
            color: 'var(--color-text-secondary)',
            lineHeight: 1.5,
            marginBottom: requiredTyped ? 'var(--space-4)' : 'var(--space-6)'
          }}
        >
          {desc}
        </p>

        {/* Typed Confirmation Requirement (e.g. "DELETE") */}
        {requiredTyped && (
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <label
              className="input-label"
              style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '6px' }}
            >
              Please type <strong style={{ color: vStyles.iconColor }}>{requiredTyped}</strong> to proceed:
            </label>
            <input
              type="text"
              value={typedValue}
              onChange={e => setTypedValue(e.target.value)}
              placeholder={`Type "${requiredTyped}"`}
              className="input-field"
              style={{
                textAlign: 'center',
                fontWeight: 800,
                letterSpacing: '0.05em',
                borderColor: typedValue && !isTypedMatch ? 'var(--color-danger)' : 'var(--color-border)'
              }}
              autoFocus
            />
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <Button
            type="button"
            variant="ghost"
            fullWidth
            onClick={handleCancel}
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            variant={vStyles.confirmVariant}
            fullWidth
            disabled={!isTypedMatch}
            onClick={handleConfirmClick}
            style={variant === 'warning' ? { backgroundColor: vStyles.confirmBg, border: 'none' } : undefined}
          >
            {confirmLabel}
          </Button>
        </div>
    </Modal>
  );
};
