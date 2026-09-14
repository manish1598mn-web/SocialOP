import React from 'react';
import { Button } from './Button';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  icon?: React.ReactNode | string;
  title: string;
  description: string;
  suggestion?: string;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  errorCode?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  icon,
  title,
  description,
  suggestion,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  errorCode
}) => {
  return (
    <div
      className="card anim-slide-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'clamp(24px, 5vw, 36px)',
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-2xl)',
        border: '1.5px solid rgba(239, 68, 68, 0.25)',
        boxShadow: '0 8px 30px rgba(239, 68, 68, 0.08)',
        margin: 'var(--space-4) 0'
      }}
    >
      {/* Icon with glowing aura */}
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-danger-bg)',
          border: '2px solid rgba(239, 68, 68, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 'var(--space-4)',
          boxShadow: '0 0 24px rgba(239, 68, 68, 0.2)',
          fontSize: typeof icon === 'string' ? '2rem' : undefined,
          color: 'var(--color-danger)'
        }}
      >
        {icon ? (
          typeof icon === 'string' ? icon : icon
        ) : (
          <AlertCircle size={32} />
        )}
      </div>

      {errorCode && (
        <span
          className="badge"
          style={{
            backgroundColor: 'var(--color-danger-bg)',
            color: 'var(--color-danger)',
            fontSize: '11px',
            fontWeight: 800,
            marginBottom: 'var(--space-2)',
            letterSpacing: '0.05em'
          }}
        >
          {errorCode}
        </span>
      )}

      <h3
        className="text-h2"
        style={{
          marginBottom: 'var(--space-2)',
          color: 'var(--color-text-primary)',
          fontSize: '1.3rem'
        }}
      >
        {title}
      </h3>

      <p
        className="text-body"
        style={{
          maxWidth: '460px',
          color: 'var(--color-text-secondary)',
          fontSize: 'var(--text-sm)',
          lineHeight: '1.6',
          marginBottom: suggestion ? 'var(--space-4)' : 'var(--space-6)'
        }}
      >
        {description}
      </p>

      {/* Helpful Troubleshooting Suggestion Box */}
      {suggestion && (
        <div
          style={{
            width: '100%',
            maxWidth: '460px',
            padding: '12px 16px',
            backgroundColor: 'var(--color-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            textAlign: 'left',
            marginBottom: 'var(--space-6)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}
        >
          <span style={{ fontSize: '14px', marginTop: '1px' }}>💡</span>
          <div>
            <strong style={{ color: 'var(--color-text-primary)' }}>Suggested Fix:</strong>
            <p style={{ margin: '3px 0 0 0', color: 'var(--color-text-secondary)' }}>
              {suggestion}
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-3)',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}
      >
        {actionText && onAction && (
          <Button
            variant="primary"
            size="md"
            onClick={onAction}
            icon={<RotateCcw size={16} />}
          >
            {actionText}
          </Button>
        )}

        {secondaryActionText && onSecondaryAction && (
          <Button
            variant="ghost"
            size="md"
            onClick={onSecondaryAction}
          >
            {secondaryActionText}
          </Button>
        )}
      </div>
    </div>
  );
};
