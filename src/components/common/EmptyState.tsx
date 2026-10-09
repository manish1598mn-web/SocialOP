import React from 'react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  variant?: 'orbit' | 'minimal' | 'celebration';
  style?: React.CSSProperties;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = '🎯',
  title,
  description,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  variant = 'orbit',
  style,
  className = ''
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'celebration':
        return {
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(236, 72, 153, 0.08) 100%)',
          border: '1px dashed rgba(245, 158, 11, 0.4)',
          glowColor: 'rgba(245, 158, 11, 0.3)'
        };
      case 'minimal':
        return {
          background: 'transparent',
          border: '1px dashed var(--border-subtle)',
          glowColor: 'transparent'
        };
      case 'orbit':
      default:
        return {
          background: 'radial-gradient(ellipse at 50% 30%, rgba(109, 61, 245, 0.12) 0%, rgba(15, 12, 34, 0.6) 80%)',
          border: '1px dashed rgba(109, 61, 245, 0.35)',
          glowColor: 'rgba(109, 61, 245, 0.3)'
        };
    }
  };

  const vStyles = getVariantStyles();

  return (
    <div
      className={`anim-slide-in ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: variant === 'minimal' ? 'var(--space-8) var(--space-4)' : 'clamp(32px, 6vw, 48px) var(--space-6)',
        background: vStyles.background,
        borderRadius: 'var(--radius-2xl)',
        border: vStyles.border,
        boxShadow: variant === 'minimal' ? 'none' : 'var(--shadow-card)',
        margin: 'var(--space-4) 0',
        position: 'relative',
        overflow: 'hidden',
        backdropFilter: variant === 'minimal' ? 'none' : 'blur(16px)',
        ...style
      }}
    >
      {/* Decorative cosmic concentric glow rings for orbit variant */}
      {variant === 'orbit' && (
        <>
          <div
            style={{
              position: 'absolute',
              width: '280px',
              height: '280px',
              borderRadius: '50%',
              border: '1px dashed rgba(109, 61, 245, 0.18)',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -55%)',
              pointerEvents: 'none',
              zIndex: 0
            }}
          />
          <div
            style={{
              position: 'absolute',
              width: '180px',
              height: '180px',
              borderRadius: '50%',
              border: '1px solid rgba(109, 61, 245, 0.12)',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -55%)',
              pointerEvents: 'none',
              zIndex: 0
            }}
          />
          <div
            style={{
              position: 'absolute',
              width: '240px',
              height: '240px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(109, 61, 245, 0.15) 0%, transparent 70%)',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -55%)',
              pointerEvents: 'none',
              zIndex: 0
            }}
          />
        </>
      )}

      {/* Floating Animated Icon */}
      <div
        className="anim-float"
        style={{
          fontSize: '3.4rem',
          marginBottom: 'var(--space-4)',
          filter: `drop-shadow(0 8px 24px ${vStyles.glowColor})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1
        }}
      >
        {typeof icon === 'string' ? <span>{icon}</span> : icon}
      </div>

      <h3
        className="text-h2"
        style={{
          marginBottom: 'var(--space-2)',
          fontSize: variant === 'minimal' ? '1.25rem' : '1.45rem',
          fontWeight: 800,
          color: 'var(--text-primary)',
          zIndex: 1
        }}
      >
        {title}
      </h3>

      <p
        className="text-body"
        style={{
          maxWidth: '440px',
          marginBottom: (actionText || secondaryActionText) ? 'var(--space-6)' : '0',
          color: 'var(--text-secondary)',
          fontSize: 'var(--text-sm)',
          lineHeight: 1.55,
          zIndex: 1
        }}
      >
        {description}
      </p>

      {/* Action Buttons */}
      {(actionText || secondaryActionText) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-3)',
            flexWrap: 'wrap',
            zIndex: 1
          }}
        >
          {actionText && onAction && (
            <Button
              variant={variant === 'celebration' ? 'accent-pink' : 'primary'}
              size="md"
              onClick={onAction}
              style={{ borderRadius: 'var(--radius-full)', fontWeight: 800 }}
            >
              {actionText}
            </Button>
          )}

          {secondaryActionText && onSecondaryAction && (
            <Button
              variant="ghost"
              size="md"
              onClick={onSecondaryAction}
              style={{ borderRadius: 'var(--radius-full)', fontWeight: 700 }}
            >
              {secondaryActionText}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
