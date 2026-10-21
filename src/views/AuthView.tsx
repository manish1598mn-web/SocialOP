import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Flame,
  Trophy,
  Zap,
  Loader2
} from 'lucide-react';
import { useApp, writePendingOnboardingFlag, clearPendingOnboardingFlag } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { isCloudConfigured } from '../services/supabaseClient';
import { cloudAuthService } from '../services/cloudAuthService';
import { OrbitLogo } from '../components/common/OrbitLogo';
import { TrustCenterModal, type TrustTab } from '../components/common/TrustCenterModal';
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
  const { navigateTo, login, signup, authReturnView } = useApp();
  const { showToast } = useToast();

  // Mode: 'signup' | 'login'
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Quick direct input for instant username/email access
  const [quickHandle, setQuickHandle] = useState('');
  const [showDirectInput, setShowDirectInput] = useState(false);

  // Trust & Safety Modal Tab (null = closed)
  const [trustModalTab, setTrustModalTab] = useState<TrustTab | null>(null);

  // Instant 1-Click Action: generates/logs in in < 10ms with zero form friction
  const handleInstantAction = () => {
    setAuthError(null);
    if (mode === 'signup') {
      const suffix = Math.floor(1000 + Math.random() * 9000);
      const generatedHandle = `orbiter_${suffix}`;
      signup('google', {
        username: generatedHandle,
        displayName: 'Orbiter Challenger',
        interests: ['fun', 'social', 'creative'],
        bio: 'Ready for viral social challenges! 🚀'
      });
      showToast('Account created instantly! 🚀 (+100 XP Welcome Bounty)', 'success');
      navigateTo(authReturnView || 'home');
    } else {
      login('google');
      showToast('Welcome back to SocialOP! 👋', 'success');
      navigateTo(authReturnView || 'home');
    }
  };

  // Direct handle / email submit
  const handleDirectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickHandle.trim();
    if (!clean) {
      showToast('Please enter a username or email', 'warning');
      return;
    }
    setAuthError(null);
    if (mode === 'signup') {
      const rawName = clean.includes('@') ? clean.split('@')[0] : clean;
      const normalized = rawName.toLowerCase().replace(/[^a-z0-9_]/g, '') || `user_${Math.floor(1000 + Math.random() * 9000)}`;
      signup('email', {
        username: normalized,
        displayName: rawName,
        interests: ['fun', 'social'],
        bio: 'New challenger on SocialOP ✨'
      });
      showToast(`Welcome to SocialOP, @${normalized}! 🎉 (+100 XP Welcome Bounty)`, 'success');
      navigateTo(authReturnView || 'home');
    } else {
      login('email', clean);
      showToast('Welcome back to SocialOP! 👋', 'success');
      navigateTo(authReturnView || 'home');
    }
  };

  const handleGoogleAuth = async () => {
    setAuthError(null);
    if (isCloudConfigured()) {
      // Armed BEFORE the redirect: sign-in with Google leaves the page, so by the
      // time the session lands this component no longer exists to decide where the
      // user goes. Only for sign-up — an existing user signing in has a profile.
      if (mode === 'signup') writePendingOnboardingFlag('google');
      setAuthLoading(true);
      showToast('Connecting to Google...', 'info');
      const res = await cloudAuthService.signInWithGoogle();
      if (!res.success && res.error) {
        setAuthLoading(false);
        clearPendingOnboardingFlag();
        setAuthError(res.error);
        showToast(res.error, 'danger');
      }
      return;
    }

    // Local mode fast fallback
    setAuthLoading(true);
    if (mode === 'login') {
      login('google');
      setAuthLoading(false);
      showToast('Welcome back to SocialOP! 👋', 'success');
      navigateTo(authReturnView || 'home');
    } else {
      // Immediate fast sign-up without multi-step wizard friction
      signup('google', {
        username: 'google_challenger',
        displayName: 'Google Challenger',
        interests: ['fun', 'social'],
        bio: 'Connected with Google ✨'
      });
      setAuthLoading(false);
      showToast('Welcome to SocialOP! 🚀 (+100 XP Welcome Bounty)', 'success');
      navigateTo(authReturnView || 'home');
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
            onClick={() => setTrustModalTab('how')}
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
                {mode === 'signup' ? 'Create your Account' : 'Welcome Back'}
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                {mode === 'signup'
                  ? 'Connect with Google to instantly create your profile. We automatically sync your name, email, and avatar.'
                  : 'Sign in with your Google account to access your challenges, streaks, and creator profile.'}
              </p>
            </div>

            {mode === 'signup' && (
              /* Starter Pack Pod */
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, var(--color-pink-bg) 0%, var(--color-primary-bg) 100%)',
                  border: '1.5px solid var(--color-pink-glow)',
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

            {/* ⚡ High-Speed 1-Click Action Button (0ms instant access) */}
            <button
              type="button"
              onClick={handleInstantAction}
              disabled={authLoading}
              className="btn"
              style={{
                width: '100%',
                padding: '14px 20px',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, var(--color-primary) 0%, #8b5cf6 100%)',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                cursor: authLoading ? 'not-allowed' : 'pointer',
                boxShadow: '0 8px 24px rgba(109, 61, 245, 0.28)',
                border: 'none',
                transition: 'all 0.18s ease'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(109, 61, 245, 0.38)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(109, 61, 245, 0.28)';
              }}
            >
              <Zap size={18} fill="#FFFFFF" />
              <span>{mode === 'signup' ? '⚡ 1-Click Fast Sign Up (Instant)' : '⚡ 1-Click Fast Sign In'}</span>
            </button>

            {/* Google Action Button */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={authLoading}
              className="btn google-auth-btn"
              style={{
                width: '100%',
                padding: '12px 20px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text-primary)',
                fontWeight: 800,
                fontSize: '14.5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                cursor: authLoading ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 10px rgba(18, 17, 26, 0.04)',
                border: '1.5px solid var(--color-border)',
                opacity: authLoading ? 0.75 : 1
              }}
            >
              {authLoading ? (
                <>
                  <Loader2 size={18} className="anim-spin" />
                  <span>Connecting to Google...</span>
                </>
              ) : (
                <>
                  <GoogleLogoIcon />
                  <span>{mode === 'signup' ? 'Continue with Google' : 'Sign in with Google'}</span>
                </>
              )}
            </button>

            {/* Direct Handle / Email Option Toggle */}
            {!showDirectInput ? (
              <button
                type="button"
                onClick={() => setShowDirectInput(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px',
                  textDecoration: 'underline'
                }}
              >
                Or type custom handle / email ✍️
              </button>
            ) : (
              <form onSubmit={handleDirectSubmit} style={{ display: 'flex', gap: '8px', width: '100%' }}>
                <input
                  type="text"
                  value={quickHandle}
                  onChange={e => setQuickHandle(e.target.value)}
                  placeholder={mode === 'signup' ? 'Choose handle (e.g. alex_99)' : 'Enter handle or email'}
                  aria-label="Direct username or email"
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--color-border)',
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-text-primary)',
                    fontSize: '13px',
                    fontWeight: 600,
                    outline: 'none'
                  }}
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{
                    padding: '10px 16px',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {mode === 'signup' ? 'Join 🚀' : 'Go 🚀'}
                </button>
              </form>
            )}

            {/* Optional full wizard link for signup */}
            {mode === 'signup' && (
              <div style={{ textAlign: 'center', fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                Want to customize avatar & bio now?{' '}
                <button
                  type="button"
                  onClick={() => navigateTo('onboarding', undefined, { provider: 'google', mode: 'complete' })}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: '11.5px',
                    textDecoration: 'underline'
                  }}
                >
                  Setup Wizard ⚙️
                </button>
              </div>
            )}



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
                {mode === 'signup' ? 'Sign In' : 'Create Account'}
              </button>
            </div>

            {/* Guest Mode Alternative */}
            <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--color-text-muted)' }}>
              <span>Want to take a look first? </span>
              <button
                type="button"
                onClick={() => navigateTo('home')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline',
                  fontSize: '12px'
                }}
              >
                Explore as Guest
              </button>
            </div>
          </div>

          {/* Platform Trust & Essential Resources */}
          <div
            style={{
              paddingTop: '10px',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                flexWrap: 'wrap',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              <button
                type="button"
                onClick={() => setTrustModalTab('how')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '4px 6px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span>💡</span>
                <span>How to Use</span>
              </button>
              <span style={{ color: 'var(--color-border)' }}>•</span>
              <button
                type="button"
                onClick={() => setTrustModalTab('privacy')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  padding: '4px 6px'
                }}
              >
                Privacy Policy
              </button>
              <span style={{ color: 'var(--color-border)' }}>•</span>
              <button
                type="button"
                onClick={() => setTrustModalTab('safety')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  padding: '4px 6px'
                }}
              >
                Safety Guidelines
              </button>
              <span style={{ color: 'var(--color-border)' }}>•</span>
              <button
                type="button"
                onClick={() => setTrustModalTab('help')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  padding: '4px 6px'
                }}
              >
                Help & Support
              </button>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', lineHeight: 1.45, textAlign: 'center' }}>
              Built for safe, positive real-world challenges. Protected with community moderation standards.
            </div>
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
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontSize: '12px',
          color: 'var(--color-text-muted)',
          zIndex: 10
        }}
      >
        <div>© 2026 SocialOP • Real-World Challenge Platform</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setTrustModalTab('how')}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '12px' }}
          >
            How to Use
          </button>
          <button
            type="button"
            onClick={() => setTrustModalTab('privacy')}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '12px' }}
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => setTrustModalTab('safety')}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '12px' }}
          >
            Safety
          </button>
          <button
            type="button"
            onClick={() => setTrustModalTab('help')}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '12px' }}
          >
            Help & Support
          </button>
        </div>
      </footer>

      {/* Trust & Platform Resource Modal */}
      <TrustCenterModal
        isOpen={trustModalTab !== null}
        initialTab={trustModalTab || 'how'}
        onClose={() => setTrustModalTab(null)}
      />
    </div>
  );
};
