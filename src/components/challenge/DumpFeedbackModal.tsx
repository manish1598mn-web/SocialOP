import React from 'react';
import type { DumpFeedbackReason } from '../../types';
import { X as CloseIcon } from 'lucide-react';

interface DumpFeedbackModalProps {
  isOpen: boolean;
  onSelectReason: (reason: DumpFeedbackReason) => void;
  onClose: () => void;
}

const REASONS: DumpFeedbackReason[] = [
  'Too difficult',
  'Not interesting',
  "Can't do it",
  'Wrong platform',
  'Not comfortable',
  'Other'
];

export const DumpFeedbackModal: React.FC<DumpFeedbackModalProps> = ({
  isOpen,
  onSelectReason,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: '400px', padding: 'var(--space-6)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
          <h4 className="text-h3">Why didn't you like it?</h4>
          <button onClick={onClose} className="btn-icon btn-ghost" style={{ width: '32px', height: '32px' }}>
            <CloseIcon size={18} />
          </button>
        </div>
        <p className="text-body-sm" style={{ marginBottom: 'var(--space-4)' }}>
          Help us show you better challenges (Optional)
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
          {REASONS.map(reason => (
            <button
              key={reason}
              onClick={() => onSelectReason(reason)}
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-primary)',
                fontWeight: 600,
                fontSize: 'var(--text-xs)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                textAlign: 'center'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--color-primary)';
                e.currentTarget.style.backgroundColor = 'var(--color-primary-bg)';
                e.currentTarget.style.color = 'var(--color-primary)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
                e.currentTarget.style.backgroundColor = 'var(--color-bg)';
                e.currentTarget.style.color = 'var(--color-text-primary)';
              }}
            >
              {reason}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
