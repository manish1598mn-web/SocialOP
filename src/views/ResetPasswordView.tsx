import React, { useState } from 'react';
import { Lock, Loader2, ShieldCheck, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { cloudAuthService } from '../services/cloudAuthService';
import { isCloudConfigured } from '../services/supabaseClient';
import { OrbitLogo } from '../components/common/OrbitLogo';

/**
 * Set a new password, reached only from an emailed recovery link.
 *
 * The link carries a `type=recovery` token that Supabase exchanges for a session
 * before this renders (see cloudAuthService.onAuthStateChange), so the view never
 * receives — and never needs — a password-reset token of its own. `updateUser`
 * acts on that session, which is why there is no user id anywhere in this file.
 */
export const ResetPasswordView: React.FC = () => {
  const { navigateTo, isPasswordRecovery, endPasswordRecovery } = useApp();
  const { showToast } = useToast();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const cloudReady = isCloudConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setLoading(true);
    const res = await cloudAuthService.completePasswordReset(password);
    setLoading(false);

    if (res.success) {
      setDone(true);
      endPasswordRecovery();
      showToast('Password updated. You can sign in with it now. 🔐', 'success');
    } else {
      setError(res.error || 'Could not update your password.');
    }
  };

  /**
   * Left the flow without setting a password. The session the link created is
   * still live, so it is deliberately NOT signed out here — the user can simply
   * sign in again, and signing out would be a surprising side effect of pressing
   * "Back".
   */
  const handleLeave = () => {
    endPasswordRecovery();
    navigateTo('home');
  };

  const cardStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: '420px',
    borderRadius: 'var(--radius-2xl)',
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-text-primary)',
    border: '1.5px solid var(--color-border)',
    boxShadow: '0 20px 50px -10px rgba(109, 61, 245, 0.08), 0 4px 16px rgba(0, 0, 0, 0.03)',
    padding: 'clamp(24px, 4vw, 32px)',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px 10px 32px',
    borderRadius: 'var(--radius-md)',
    border: '1.5px solid var(--color-border)',
    backgroundColor: 'var(--color-bg)',
    color: 'var(--color-text-primary)',
    fontSize: '13px',
    outline: 'none',
  };

  /**
   * An invalid or expired link leaves no session, and a recovery link is the only
   * way in. Saying so is the honest outcome — the alternative is a form that
   * accepts a new password and then fails on submit.
   */
  const linkInvalid = !cloudReady || !isPasswordRecovery;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        padding: 'clamp(16px, 3vw, 32px)',
      }}
    >
      <OrbitLogo size={40} textSize="1.45rem" />

      <div style={cardStyle}>
        {linkInvalid && !done ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={22} color="var(--color-danger)" />
              <h1 className="text-h2" style={{ margin: 0 }}>Reset link not valid</h1>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
              {!cloudReady
                ? 'This build has no backend configured, so there are no accounts to reset.'
                : 'This link has expired or has already been used. Request a new one from the sign-in screen.'}
            </p>
            <button
              type="button"
              onClick={() => navigateTo('auth')}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 20px', borderRadius: 'var(--radius-lg)', fontWeight: 800, fontSize: '14px' }}
            >
              Back to sign in
            </button>
          </>
        ) : done ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldCheck size={22} color="var(--color-success)" />
              <h1 className="text-h2" style={{ margin: 0 }}>Password updated</h1>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Your new password is active. Sign in with it to continue.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('auth')}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 20px', borderRadius: 'var(--radius-lg)', fontWeight: 800, fontSize: '14px' }}
            >
              Go to sign in
            </button>
          </>
        ) : (
          <>
            <div>
              <h1 className="text-h2" style={{ margin: '0 0 4px 0' }}>Set a new password</h1>
              <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', margin: 0 }}>
                Choose a password for your SocialOP account.
              </p>
            </div>

            {error && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(255, 77, 77, 0.08)',
                  color: 'var(--color-danger)',
                  border: '1px solid rgba(255, 77, 77, 0.25)',
                  fontSize: '12px',
                  fontWeight: 600,
                  lineHeight: 1.4,
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  New password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Confirm password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Type it again"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '12px 20px',
                  borderRadius: 'var(--radius-lg)',
                  fontWeight: 800,
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="anim-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Update password</span>
                )}
              </button>
            </form>

            <button
              type="button"
              onClick={handleLeave}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-muted)',
                fontWeight: 700,
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <ArrowLeft size={14} />
              <span>Not now</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
