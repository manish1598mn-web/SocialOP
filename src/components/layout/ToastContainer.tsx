import React from 'react';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, AlertCircle, Info, X, RotateCcw } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 'var(--z-toast, 2000)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        alignItems: 'center',
        pointerEvents: 'none',
        width: '90%',
        maxWidth: '440px'
      }}
    >
      {toasts.map(toast => {
        const isXp = toast.type === 'xp';
        const isSuccess = toast.type === 'success';
        const isDanger = toast.type === 'danger';
        const isDump = toast.type === 'dump';

        let bg = 'var(--bg-surface-glass, rgba(22, 29, 47, 0.92))';
        let textColor = 'var(--text-primary, #f8fafc)';
        let border = '1px solid var(--border-medium, rgba(255, 255, 255, 0.16))';
        let shadow = '0 8px 32px rgba(0, 0, 0, 0.5), 0 0 16px rgba(41, 121, 255, 0.2)';

        if (isXp) {
          bg = 'linear-gradient(135deg, rgba(45, 27, 105, 0.95) 0%, rgba(21, 17, 43, 0.95) 100%)';
          textColor = '#ffffff';
          border = '1px solid rgba(109, 61, 245, 0.55)';
          shadow = '0 8px 30px rgba(109, 61, 245, 0.45), 0 0 20px rgba(255, 77, 141, 0.25)';
        } else if (isSuccess) {
          border = '1px solid rgba(16, 185, 129, 0.5)';
          shadow = '0 8px 30px rgba(16, 185, 129, 0.35)';
        } else if (isDanger) {
          border = '1px solid rgba(239, 68, 68, 0.5)';
          textColor = 'var(--accent-red, #ef4444)';
          shadow = '0 8px 30px rgba(239, 68, 68, 0.35)';
        } else if (isDump) {
          border = '1px solid rgba(255, 122, 0, 0.5)';
          shadow = '0 8px 30px rgba(255, 122, 0, 0.35)';
        }

        return (
          <div
            key={toast.id}
            className="toast-pill hover-lift"
            style={{
              background: bg,
              color: textColor,
              border,
              boxShadow: shadow,
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              padding: '10px 18px',
              borderRadius: 'var(--radius-full, 9999px)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              pointerEvents: 'auto',
              animation: 'modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              fontSize: 'var(--text-sm, 13px)',
              fontWeight: 700,
              maxWidth: '100%',
              boxSizing: 'border-box'
            }}
          >
            {isXp ? (
              <span style={{ fontSize: '1.1rem', animation: 'bounceSubtle 1s infinite' }}>⚡</span>
            ) : isDump ? (
              <RotateCcw size={16} color="var(--accent-orange, #ff7a00)" />
            ) : isSuccess ? (
              <CheckCircle2 size={16} color="var(--accent-green, #10b981)" />
            ) : isDanger ? (
              <AlertCircle size={16} color="var(--accent-red, #ef4444)" />
            ) : (
              <Info size={16} color="var(--accent-purple, #6d3df5)" />
            )}

            <span style={{ flex: 1, minWidth: 0, wordBreak: 'break-word' }}>{toast.message}</span>

            {toast.action && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toast.action?.onClick();
                  removeToast(toast.id);
                }}
                className="btn btn-xs active-press"
                style={{
                  marginLeft: '4px',
                  background: 'linear-gradient(135deg, var(--accent-purple, #6d3df5), var(--accent-magenta, #ff4d8d))',
                  color: '#ffffff',
                  borderRadius: 'var(--radius-full, 9999px)',
                  padding: '4px 12px',
                  fontWeight: 800,
                  fontSize: '11px',
                  letterSpacing: '0.04em',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(109, 61, 245, 0.45)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  flexShrink: 0
                }}
              >
                {toast.action.label}
              </button>
            )}

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="toast-dismiss-btn"
              style={{
                marginLeft: '4px',
                color: isXp ? 'rgba(255, 255, 255, 0.65)' : 'var(--text-muted, #94a3b8)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                minWidth: '24px',
                minHeight: '24px',
                padding: 0,
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
              title="Dismiss notification"
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

