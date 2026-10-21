import React from 'react';
import { Button } from './Button';
import { AlertCircle, RotateCcw, Sparkles } from 'lucide-react';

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
        padding: 'clamp(28px, 6vw, 44px) var(--space-6)',
        background: 'var(--bg-surface-elevated)',
        borderRadius: 'var(--radius-2xl)',
        border: '1px solid rgba(239, 68, 68, 0.35)',
        boxShadow: 'var(--shadow-card), 0 0 30px rgba(239, 68, 68, 0.12)',
        margin: 'var(--space-4) 0',
        backdropFilter: 'blur(20px)'
      }}
    >
      {/* Icon with glowing aura */}
      <div
        style={{
          width: '68px',
          height: '68px',
          borderRadius: '50%',
          backgroundColor: 'rgba(239, 68, 68, 0.12)',
          border: '1.5px solid rgba(239, 68, 68, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 'var(--space-4)',
          boxShadow: '0 0 30px rgba(239, 68, 68, 0.25)',
          fontSize: typeof icon === 'string' ? '2.2rem' : undefined,
          color: '#EF4444'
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
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            color: '#EF4444',
            border: '1px solid rgba(239, 68, 68, 0.35)',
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
          color: 'var(--text-primary)',
          fontSize: '1.35rem',
          fontWeight: 800
        }}
      >
        {title}
      </h3>

      <p
        className="text-body"
        style={{
          maxWidth: '460px',
          color: 'var(--text-secondary)',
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
            padding: '14px 18px',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
            textAlign: 'left',
            marginBottom: 'var(--space-6)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px'
          }}
        >
          <Sparkles size={16} color="var(--accent-gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: 'var(--accent-gold)', display: 'block', marginBottom: '2px' }}>Suggested Fix:</strong>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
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
