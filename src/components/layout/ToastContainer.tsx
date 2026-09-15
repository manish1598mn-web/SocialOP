import React from 'react';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, AlertCircle, Info, X, RotateCcw } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 'var(--z-toast)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        alignItems: 'center',
        pointerEvents: 'none',
        width: '90%',
        maxWidth: '420px'
      }}
    >
      {toasts.map(toast => {
        const isXp = toast.type === 'xp';
        const isSuccess = toast.type === 'success';
        const isDanger = toast.type === 'danger';
        const isDump = toast.type === 'dump';

        let bg = 'var(--color-surface)';
        let textColor = 'var(--color-text-primary)';
        let border = '1.5px solid var(--color-border)';
        let shadow = 'var(--shadow-lg)';

        if (isXp) {
          bg = 'linear-gradient(135deg, #2D1B69 0%, #15112B 100%)';
          textColor = 'white';
          border = '1px solid rgba(109, 61, 245, 0.4)';
          shadow = '0 8px 24px rgba(109, 61, 245, 0.35)';
        } else if (isSuccess) {
          bg = 'var(--color-surface)';
          border = '1.5px solid rgba(16, 185, 129, 0.4)';
        } else if (isDanger) {
          bg = 'var(--color-surface)';
          border = '1.5px solid rgba(239, 68, 68, 0.4)';
          textColor = 'var(--color-danger)';
        }

        return (
          <div
            key={toast.id}
            style={{
              background: bg,
              color: textColor,
              border,
              boxShadow: shadow,
              padding: '10px 18px',
              borderRadius: 'var(--radius-full)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              pointerEvents: 'auto',
              animation: 'modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              fontSize: 'var(--text-sm)',
              fontWeight: 700
            }}
          >
            {isXp ? (
              <span style={{ fontSize: '1.2rem', animation: 'bounceSubtle 1s infinite' }}>âš¡</span>
            ) : isDump ? (
              <RotateCcw size={16} color="var(--color-orange)" />
            ) : isSuccess ? (
              <CheckCircle2 size={16} color="var(--color-success)" />
            ) : isDanger ? (
              <AlertCircle size={16} color="var(--color-danger)" />
            ) : (
              <Info size={16} color="var(--color-primary)" />
            )}

            <span>{toast.message}</span>

            {toast.action && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toast.action?.onClick();
                  removeToast(toast.id);
                }}
                className="btn btn-xs anim-press"
                style={{
                  marginLeft: '4px',
                  background: 'linear-gradient(135deg, var(--color-primary), #8B5CF6)',
                  color: '#ffffff',
                  borderRadius: 'var(--radius-full)',
                  padding: '3px 10px',
                  fontWeight: 800,
                  fontSize: '11px',
                  letterSpacing: '0.04em',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(109, 61, 245, 0.45)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {toast.action.label}
              </button>
            )}

            <button
              onClick={() => removeToast(toast.id)}
              style={{
                marginLeft: '4px',
                color: isXp ? 'rgba(255, 255, 255, 0.6)' : 'var(--color-text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                background: 'transparent',
                border: 'none',
                padding: '2px'
              }}
              title="Dismiss"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
