import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Flame,
  Trophy,
  Zap,
  Mail,
  Lock,
  User as UserIcon,
  Loader2
} from 'lucide-react';
import { useApp, writePendingOnboardingFlag, clearPendingOnboardingFlag } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { isCloudConfigured } from '../services/supabaseClient';
import { cloudAuthService } from '../services/cloudAuthService';
import { OrbitLogo } from '../components/common/OrbitLogo';
import { HowItWorksModal } from '../components/common/HowItWorksModal';
import { platformStatsService } from '../services/platformStatsService';

const GoogleLogoIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
  </svg>
);

export const AuthView: React.FC = () => {
  const { navigateTo, login, adoptCloudUser, authReturnView } = useApp();
  const { showToast } = useToast();

  // Mode: 'signup' | 'login'
  const [mode, setMode] = useState<'signup' | 'login'>('signup');

  // Email/Password form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Modals
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const handleGoogleAuth = async () => {
    if (isCloudConfigured()) {
      // Armed BEFORE the redirect: sign-in with Google leaves the page, so by the
      // time the session lands this component no longer exists to decide where the
      // user goes. Only for sign-up — an existing user signing in has a profile.
      if (mode === 'signup') writePendingOnboardingFlag('google');
      showToast('Connecting to Google...', 'info');
      const res = await cloudAuthService.signInWithGoogle();
      if (!res.success && res.error) {
        clearPendingOnboardingFlag();
        showToast(res.error, 'danger');
      }
      return;
    }

    if (mode === 'login') {
      login('google');
      showToast('Welcome back to SocialOP! 👋', 'success');
      navigateTo(authReturnView || 'home');
    } else {
      navigateTo('onboarding', undefined, { provider: 'google' });
    }
  };

  /**
   * Send a recovery link. The copy is identical whether or not the address has an
   * account — `requestPasswordReset` guarantees that — so this is not a way to
   * discover which emails are registered.
   */
  const handleForgotPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('Enter your email address above, then tap "Forgot password?" again.');
      return;
    }
    if (!isCloudConfigured()) {
      setAuthError('Password recovery needs a connected account, which this build has not configured.');
      return;
    }

    setAuthError(null);
    setAuthLoading(true);
    const res = await cloudAuthService.requestPasswordReset(cleanEmail);
    setAuthLoading(false);

    if (res.success) {
      showToast(res.message || 'Check your inbox for the reset link.', 'success');
    } else {
      setAuthError(res.error || 'Could not send the reset email.');
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }

    if (!password || password.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      return;
    }

    setAuthLoading(true);

    if (isCloudConfigured()) {
      if (mode === 'signup') {
        const cleanUser = (username.trim() || cleanEmail.split('@')[0]).toLowerCase().replace(/[^a-z0-9_]/g, '');
        const cleanName = displayName.trim() || cleanUser;
        const res = await cloudAuthService.signUpWithEmail(cleanEmail, password, cleanUser, cleanName);
        if (res.success) {
          if (res.user) {
            // Adopt the profile the sign-up RPC already returned. Deliberately NOT
            // the local login(): that would write an auth method onto the guest
            // user that is about to be replaced, and the session listener is
            // adopting the same account concurrently — two writers, one object.
            await adoptCloudUser(res.user);
            setAuthLoading(false);
            showToast('Account created! Welcome to SocialOP! 🚀', 'success');
            // Straight into the wizard: the account exists but its profile is only
            // the username and display name collected above — no avatar, bio, age or
            // interests. This component is still mounted, so unlike the Google path
            // there is nothing to survive a redirect and no flag to arm.
            navigateTo('onboarding', undefined, { provider: 'email', mode: 'complete' });
            return;
          }

          // No session returned, which means email confirmation is enabled. Sign-in
          // is not possible yet, so say only that — the previous copy told the user
          // to go change a setting in the Supabase dashboard.
          const loginRes = await cloudAuthService.signInWithPassword(cleanEmail, password);
          setAuthLoading(false);
          if (loginRes.success && loginRes.user) {
            await adoptCloudUser(loginRes.user);
            showToast('Welcome to SocialOP! 🚀', 'success');
            navigateTo('onboarding', undefined, { provider: 'email', mode: 'complete' });
          } else {
            setAuthError('Account created. Check your inbox to confirm your email, then sign in.');
          }
        } else {
          setAuthLoading(false);
          setAuthError(res.error || 'Sign up failed');
          showToast(res.error || 'Sign up failed', 'danger');
        }
      } else {
        const res = await cloudAuthService.signInWithPassword(cleanEmail, password);
        setAuthLoading(false);
        if (res.success && res.user) {
          await adoptCloudUser(res.user);
          showToast('Welcome back to SocialOP! 👋', 'success');
          navigateTo(authReturnView || 'home');
        } else {
          setAuthError(res.error || 'Invalid email or password');
          showToast(res.error || 'Invalid email or password', 'danger');
        }
      }
      return;
    }

    // Local mode fallback
    setAuthLoading(false);
    if (mode === 'login') {
      login('email', cleanEmail);
      showToast('Welcome back to SocialOP! 👋', 'success');
      navigateTo(authReturnView || 'home');
    } else {
      // The account is created by the wizard, not here. `signup()` would mint a
      // throwaway `usr_<uuid>` that the wizard then replaced with a second one, and
      // routing through onboarding is what gives the offline build the same avatar,
      // bio, age and interests the cloud path collects. The username and display
      // name typed above are handed over as the prefill, since there is no account
      // yet for the wizard to read them from.
      navigateTo('onboarding', undefined, {
        provider: 'email',
        mode: 'complete',
        username: (username.trim() || cleanEmail.split('@')[0]).toLowerCase(),
        displayName: displayName.trim() || cleanEmail.split('@')[0]
      });
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-bg)',
        backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(109, 61, 245, 0.08) 0%, rgba(248, 248, 252, 0.6) 50%, #F8F8FC 100%)',
        color: 'var(--color-text-primary)',
        position: 'relative',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(16px, 3vw, 32px)'
      }}
    >
      <style>{`
        .auth-grid-layout {
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          gap: clamp(32px, 5vw, 64px);
          align-items: center;
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
        }
        @media (max-width: 980px) {
          .auth-grid-layout {
            grid-template-columns: 1fr;
            gap: 24px;
            max-width: 520px;
          }
          .auth-showcase-desktop {
            display: none !important;
          }
          .auth-showcase-mobile-header {
            display: flex !important;
          }
        }
        @media (min-width: 981px) {
          .auth-showcase-mobile-header {
            display: none !important;
          }
        }
        .google-auth-btn {
          transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.18s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.18s ease;
        }
        .google-auth-btn:hover {
          transform: translateY(-2px);
          border-color: var(--color-primary) !important;
          box-shadow: 0 10px 28px rgba(109, 61, 245, 0.18) !important;
        }
        .google-auth-btn:active {
          transform: translateY(0);
        }
        @keyframes pulseLiveDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.85); }
        }
      `}</style>

      {/* Subtle Ambient Lighting Orbs */}
      <div
        style={{
          position: 'absolute',
          top: '-5%',
          right: '8%',
          width: '520px',
          height: '520px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(109, 61, 245, 0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(60px)'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-5%',
          left: '5%',
          width: '440px',
          height: '440px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 77, 141, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(60px)'
        }}
      />

      {/* Top Header Bar */}
      <header
        style={{
          width: '100%',
          maxWidth: '1180px',
          margin: '0 auto 16px auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10
        }}
      >
        <OrbitLogo onClick={() => navigateTo('home')} size={40} textSize="1.45rem" />

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* How It Works Modal Trigger */}
          <button
            onClick={() => setShowHowItWorks(true)}
            style={{
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-surface)',
              border: '1.5px solid var(--color-border)',
              color: 'var(--color-text-primary)',
              fontSize: '12px',
              fontWeight: 700,
              padding: '8px 16px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'var(--color-primary-bg)';
              e.currentTarget.style.borderColor = 'rgba(109, 61, 245, 0.3)';
              e.currentTarget.style.color = 'var(--color-primary)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface)';
              e.currentTarget.style.borderColor = 'var(--color-border)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
          >
            <span>💡</span>
            <span>How It Works</span>
          </button>

          {/* Back Navigation */}
          <button
            onClick={() => navigateTo('home')}
            style={{
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-surface)',
              border: '1.5px solid var(--color-border)',
              color: 'var(--color-text-secondary)',
              fontSize: '12px',
              fontWeight: 700,
              padding: '8px 16px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
              e.currentTarget.style.borderColor = 'var(--color-border-hover)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'var(--color-surface)';
              e.currentTarget.style.borderColor = 'var(--color-border)';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>
        </div>
      </header>

      {/* Main Responsive Grid Container */}
      <main className="auth-grid-layout" style={{ zIndex: 1, flex: 1, margin: 'auto' }}>
        
        {/* LEFT COLUMN: Modern Product Showcase */}
        <div className="auth-showcase-desktop" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: '520px', justifyContent: 'center' }}>
          <div>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                padding: '5px 14px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary-bg)',
                color: 'var(--color-primary)',
                border: '1px solid rgba(109, 61, 245, 0.2)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Zap size={13} fill="var(--color-primary)" /> Social Challenges
            </span>
          </div>

          <div>
            <h1
              style={{
                fontSize: 'clamp(2.2rem, 3.4vw, 3.2rem)',
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: '-0.04em',
                color: 'var(--color-text-primary)',
                margin: 0
              }}
            >
              The playground for viral social challenges.
            </h1>
          </div>

          {/* Real-Time Stats Banner */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(16px, 3vw, 32px)',
              padding: '16px 20px',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--color-surface)',
              border: '1.5px solid var(--color-border)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div>
              <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
                {platformStatsService.formatStat(platformStatsService.getTotalAccepted())}
              </div>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Accepted</div>
            </div>
            <div style={{ width: '1px', height: '28px', backgroundColor: 'var(--color-border)' }} />
            <div>
              <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-pink)', letterSpacing: '-0.02em' }}>
                {platformStatsService.formatStat(platformStatsService.getTotalCompletions())}
              </div>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Completions</div>
            </div>
            <div style={{ width: '1px', height: '28px', backgroundColor: 'var(--color-border)' }} />
            <div>
              <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-success)', letterSpacing: '-0.02em' }}>
                {platformStatsService.formatStat(platformStatsService.getTotalChallenges())}
              </div>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Challenges</div>
            </div>
          </div>

          {/* Value Pillars */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={15} color="var(--color-primary)" /> Streak Safeguards
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Flame size={15} color="var(--color-orange)" /> Daily Social Missions
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Trophy size={15} color="var(--color-yellow)" /> Creator Studio
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: WebApp Auth Portal Card */}
        <div
          style={{
            width: '100%',
            borderRadius: 'var(--radius-2xl)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            border: '1.5px solid var(--color-border)',
            boxShadow: '0 20px 50px -10px rgba(109, 61, 245, 0.08), 0 4px 16px rgba(0, 0, 0, 0.03)',
            padding: 'clamp(24px, 4vw, 36px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            position: 'relative'
          }}
        >
          {/* Mobile Showcase Header */}
          <div className="auth-showcase-mobile-header" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px' }}>
            <OrbitLogo size={42} textSize="1.35rem" />
          </div>

          {/* Mode Switcher Tabs */}
          <div
            style={{
              display: 'flex',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              padding: '4px',
              gap: '4px'
            }}
          >
            {[
              { id: 'signup', label: 'Create Account' },
              { id: 'login', label: 'Sign In' }
            ].map(tab => {
              const isActive = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setMode(tab.id as 'signup' | 'login')}
                  style={{
                    flex: 1,
                    padding: '10px 0',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 800,
                    fontSize: '13px',
                    backgroundColor: isActive ? 'var(--color-surface)' : 'transparent',
                    color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    boxShadow: isActive ? '0 2px 8px rgba(18, 17, 26, 0.08)' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                    border: isActive ? '1px solid rgba(109, 61, 245, 0.15)' : '1px solid transparent'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '0 0 4px 0', color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
                {mode === 'signup' ? 'Create your Account' : 'Sign In'}
              </h2>
            </div>

            {mode === 'signup' && (
              /* Starter Pack Pod */
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, #FFF0F5 0%, #F5F0FF 100%)',
                  border: '1.5px solid rgba(255, 77, 141, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <span style={{ fontSize: '20px' }}>🎁</span>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    Starter Pack Included
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    +100 Welcome XP • 1 Streak Freeze Shield
                  </div>
                </div>
              </div>
            )}

            {/* Continue with Google */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              className="btn google-auth-btn"
              style={{
                width: '100%',
                padding: '13px 20px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text-primary)',
                fontWeight: 800,
                fontSize: '14.5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(18, 17, 26, 0.06)',
                border: '1.5px solid var(--color-border)'
              }}
            >
              <GoogleLogoIcon />
              <span>{mode === 'signup' ? 'Continue with Google' : 'Sign in with Google'}</span>
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '4px 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Or with Email
              </span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
            </div>

            {/* Error Banner */}
            {authError && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(255, 77, 77, 0.08)',
                  color: 'var(--color-danger)',
                  border: '1px solid rgba(255, 77, 77, 0.25)',
                  fontSize: '12px',
                  fontWeight: 600,
                  lineHeight: 1.4
                }}
              >
                {authError}
              </div>
            )}

            {/* Email / Password Form */}
            <form onSubmit={handleEmailAuth} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mode === 'signup' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Name
                    </label>
                    <div style={{ position: 'relative' }}>
                      <UserIcon size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                      <input
                        type="text"
                        placeholder="Manish Negi"
                        value={displayName}
                        onChange={e => setDisplayName(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px 10px 32px',
                          borderRadius: 'var(--radius-md)',
                          border: '1.5px solid var(--color-border)',
                          backgroundColor: 'var(--color-bg)',
                          color: 'var(--color-text-primary)',
                          fontSize: '13px',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Username
                    </label>
                    <input
                      type="text"
                      placeholder="manish_negi"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1.5px solid var(--color-border)',
                        backgroundColor: 'var(--color-bg)',
                        color: 'var(--color-text-primary)',
                        fontSize: '13px',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <input
                    type="email"
                    required
                    placeholder="you@gmail.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 32px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--color-border)',
                      backgroundColor: 'var(--color-bg)',
                      color: 'var(--color-text-primary)',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 32px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--color-border)',
                      backgroundColor: 'var(--color-bg)',
                      color: 'var(--color-text-primary)',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={authLoading}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '8px 0 0 0',
                      color: 'var(--color-primary)',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: authLoading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={authLoading}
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
                  cursor: authLoading ? 'not-allowed' : 'pointer',
                  marginTop: '4px'
                }}
              >
                {authLoading ? (
                  <>
                    <Loader2 size={16} className="anim-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <span>{mode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                )}
              </button>
            </form>

            {/* Switch Mode */}
            <div style={{ textAlign: 'center', fontSize: '12.5px', color: 'var(--color-text-muted)', paddingTop: '4px' }}>
              {mode === 'signup' ? 'Already have an account? ' : 'New to SocialOP? '}
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setMode(mode === 'signup' ? 'login' : 'signup');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontWeight: 800,
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline',
                  fontSize: '12.5px'
                }}
              >
                {mode === 'signup' ? 'Sign in' : 'Create Account'}
              </button>
            </div>
          </div>

          {/* Interactive How It Works Button */}
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4px' }}>
            <button
              type="button"
              onClick={() => setShowHowItWorks(true)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-primary)',
                fontWeight: 700,
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary-bg)'
              }}
            >
              <span>See How It Works</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Terms Footer */}
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', lineHeight: 1.45, textAlign: 'center' }}>
            SocialOP is a pre-release project. Published Terms of Service, Privacy Policy
            and Community Guidelines are not yet available.
          </div>
        </div>
      </main>

      {/* Footer for Desktop WebApp */}
      <footer
        style={{
          width: '100%',
          maxWidth: '1180px',
          margin: '20px auto 0 auto',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '12px',
          color: 'var(--color-text-muted)',
          zIndex: 10
        }}
      >
        {/* The Privacy / Terms / Community Guidelines spans that used to sit here
            were dead text: there are no such pages, so they looked like links and
            did nothing. The line above the footer says so instead. */}
        <div>© 2026 SocialOP</div>
      </footer>

      {/* Full Interactive How It Works Walkthrough Modal */}
      <HowItWorksModal
        isOpen={showHowItWorks}
        onClose={() => setShowHowItWorks(false)}
        onStart={() => setShowHowItWorks(false)}
      />
    </div>
  );
};
