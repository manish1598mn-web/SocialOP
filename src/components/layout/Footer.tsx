import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { sounds } from '../../utils/soundEffects';
import { OrbitLogo } from '../common/OrbitLogo';
import { ModerationCenterModal } from '../safety/ModerationCenterModal';
import { CreatorTermsModal } from '../creator/CreatorTermsModal';
import { PersonaSelectorModal } from '../common/PersonaSelectorModal';
import { TrophyRoomModal } from '../gamification/TrophyRoomModal';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { challengeService } from '../../services/challengeService';
import { isCloudConfigured } from '../../services/supabaseClient';
import { getReducedMotionPreference } from '../../utils/confetti';
import type { AvatarPreset } from '../../utils/personaAvatars';
import {
  Trophy,
  Volume2,
  VolumeX,
  Smartphone,
  CheckCircle2,
  Plus,
  RotateCcw,
  ArrowUp,
  Cloud,
  HardDrive,
  Search
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { user, isGuest, navigateTo, requireAuth, refreshData, updateUserProfile } = useApp();
  const { showToast } = useToast();
  const { isInstallable, isInstalled, installApp } = usePwaInstall();

  const [showModerationModal, setShowModerationModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [showTrophyModal, setShowTrophyModal] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [isMuted, setIsMuted] = useState(() => sounds.getIsMuted());

  // Bottom-bar live state: real connectivity and the real storage mode, not decoration.
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const cloudConnected = isCloudConfigured();

  // Shared chip styling for the bottom utility bar.
  const utilityChip: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 11px',
    borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    fontSize: '11px',
    fontWeight: 800,
    lineHeight: 1,
    color: 'var(--color-text-secondary)'
  };

  const utilityChipButton: React.CSSProperties = {
    ...utilityChip,
    cursor: 'pointer',
    transition: 'color 0.2s ease, border-color 0.2s ease'
  };

  const chipHover = (active: boolean) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.color = active ? 'var(--color-primary)' : 'var(--color-text-secondary)';
    e.currentTarget.style.borderColor = active ? 'var(--color-border-hover)' : 'var(--color-border)';
  };

  const handleOpenSearch = () => {
    sounds.playPop();
    // Universal search lives in the Header, behind a window-level Ctrl/Cmd+K listener
    // (Header.tsx). Re-emitting that event is the app's existing seam for opening it
    // from elsewhere — the footer owns no search state to call into instead.
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })
    );
  };

  const handleBackToTop = () => {
    sounds.playPop();
    window.scrollTo({ top: 0, behavior: getReducedMotionPreference() ? 'auto' : 'smooth' });
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    sounds.setIsMuted(nextMute);
    setIsMuted(nextMute);
    if (!nextMute) {
      sounds.playPop();
      showToast('Sound effects enabled 🔊', 'info', { duration: 1500 });
    } else {
      showToast('Sound effects muted 🔇', 'info', { duration: 1500 });
    }
  };

  const handleInstallClick = async () => {
    sounds.playPop();
    if (isInstallable) {
      const ok = await installApp();
      if (ok) {
        showToast('🎉 SocialOP app installed successfully!', 'success');
      }
    } else if (isInstalled) {
      showToast('SocialOP is already installed on your device! 📱', 'info');
    } else {
      showToast('To install, tap your browser menu (⋮) and select "Add to Home screen"', 'info');
    }
  };

  const handleResetData = () => {
    setShowResetDialog(true);
  };

  const handleConfirmReset = () => {
    challengeService.resetAllData();
    refreshData();
    sounds.playPop();
    showToast('All challenge data has been reset.', 'info');
    setShowResetDialog(false);
    navigateTo('home');
  };

  const handleSelectPersona = (preset: AvatarPreset, applyCatchphrase?: boolean) => {
    const updates: Partial<typeof user> = {
      avatar: preset.url
    };
    if (applyCatchphrase && preset.suggestedCatchphrase) {
      updates.bio = preset.suggestedCatchphrase;
    }
    updateUserProfile(updates);
    showToast(`Challenger persona updated to ${preset.name}! ${preset.badge}`, 'success');
  };

  return (
    <footer
      style={{
        marginTop: 'var(--space-12)',
        paddingTop: 'var(--space-8)',
        borderTop: '1.5px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-8)',
        width: '100%'
      }}
    >
      {/* 1. Hero Brand & Quick Actions Card */}
      <div
        className="card"
        style={{
          padding: 'clamp(20px, 4vw, 32px)',
          borderRadius: 'var(--radius-2xl)',
          background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.08) 0%, rgba(255, 77, 141, 0.05) 50%, rgba(20, 16, 45, 0.03) 100%)',
          border: '1.5px solid var(--color-border)',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-5)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <OrbitLogo onClick={() => navigateTo('home')} size={34} textSize="1.3rem" />
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid rgba(109, 61, 245, 0.25)',
                  letterSpacing: '0.04em'
                }}
              >
                CHALLENGE PLATFORM
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.55 }}>
              The next-gen social challenge and public proof network. Take on real-world dares, submit public video links for instant verification, keep streaks alive, and level up your creator orbit.
            </p>
          </div>

          {/* Realtime Proof Network Status Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success)',
                boxShadow: '0 0 10px rgba(16, 185, 129, 0.8)',
                display: 'inline-block'
              }}
            />
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
              Proof Engine Online
            </span>
            <span style={{ fontSize: '10px', color: 'var(--color-success)', fontWeight: 700 }}>
              99.9%
            </span>
          </div>
        </div>

        {/* Quick Launch Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => isGuest ? requireAuth('create') : navigateTo('create')}
            className="btn btn-primary btn-sm"
            style={{ borderRadius: 'var(--radius-full)', fontSize: '12px', padding: '8px 18px', fontWeight: 800 }}
          >
            <Plus size={14} strokeWidth={3} />
            <span>Launch Challenge</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              setShowPersonaModal(true);
            }}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: 'var(--radius-full)', fontSize: '12px', padding: '8px 16px', fontWeight: 800 }}
          >
            <span>🎭 Switch Persona</span>
          </button>

          <button
            onClick={() => {
              sounds.playHoloShine();
              setShowTrophyModal(true);
            }}
            className="btn btn-orbit btn-sm"
            style={{ borderRadius: 'var(--radius-full)', fontSize: '12px', padding: '8px 16px', fontWeight: 800 }}
          >
            <Trophy size={14} />
            <span>Cosmic Trophies</span>
          </button>

          <button
            onClick={handleInstallClick}
            className="btn btn-ghost btn-sm"
            style={{ borderRadius: 'var(--radius-full)', fontSize: '12px', padding: '8px 16px', fontWeight: 700 }}
          >
            <Smartphone size={14} />
            <span>Install App</span>
          </button>
        </div>
      </div>

      {/* 2. Four-Column Comprehensive Links Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: 'var(--space-6)',
          padding: '0 var(--space-2)'
        }}
      >
        {/* Column 1: Missions & Play */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
            ⚡ Missions & Play
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <button
                onClick={() => navigateTo('home')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Daily Orbit Feed
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('discovery')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Browse All Challenges
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('showcase')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Community Proof Showcase
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('leaderboard')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Global Leaderboard
              </button>
            </li>
          </ul>
        </div>

        {/* Column 2: Creator Lab */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-pink)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
            🎨 Creator Lab
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <button
                onClick={() => isGuest ? requireAuth('create') : navigateTo('create')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-pink)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Create a Challenge
              </button>
            </li>
            <li>
              <button
                onClick={() => isGuest ? requireAuth('creator-dashboard') : navigateTo('creator-dashboard')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-pink)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Creator Studio Dashboard
              </button>
            </li>
            <li>
              <button
                onClick={() => setShowTermsModal(true)}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-pink)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Creator Bounty Terms
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('my-challenges')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-pink)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                My Mission Portfolio
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('verify')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-pink)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Proof Verification Desk
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Identity & Gamification */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-mint, #10B981)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
            🏆 Orbit Perks
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <button
                onClick={() => {
                  sounds.playPop();
                  setShowPersonaModal(true);
                }}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-mint, #10B981)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Challenger Personas
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  sounds.playHoloShine();
                  setShowTrophyModal(true);
                }}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-mint, #10B981)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Cosmic Trophy Room
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('profile')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-mint, #10B981)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Streak Shield & Multipliers
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('activity')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-mint, #10B981)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Activity Radar
              </button>
            </li>
            <li>
              <button
                onClick={() => isGuest ? requireAuth() : navigateTo('onboarding', undefined, { mode: 'edit' })}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-mint, #10B981)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Edit Challenger Passport
              </button>
            </li>
          </ul>
        </div>

        {/* Column 4: Platform & Safety */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: 900, color: 'var(--color-orange)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
            🛡️ Safety & Config
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <button
                onClick={() => setShowModerationModal(true)}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-orange)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Safety & Moderation Center
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('settings')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-orange)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Sensory & App Settings
              </button>
            </li>
            <li>
              <button
                onClick={handleToggleMute}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-orange)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{isMuted ? 'Unmute Audio FX' : 'Mute Audio FX'}</span>
              </button>
            </li>
            <li>
              <button
                onClick={handleResetData}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-muted)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-danger, #EF4444)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-muted)')}
              >
                <RotateCcw size={13} />
                <span>Reset Local Data</span>
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Community Channels & Social Proof Strip */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-4)',
          paddingTop: 'var(--space-6)',
          borderTop: '1px solid var(--color-border)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)', marginRight: '4px' }}>
            COMMUNITY:
          </span>
          {[
            { name: 'TikTok', icon: '🎵', tag: '@SocialOP' },
            { name: 'Instagram', icon: '📸', tag: '@SocialOP.App' },
            { name: 'YouTube', icon: '▶️', tag: 'SocialOP Network' },
            { name: 'X / Twitter', icon: '𝕏', tag: '@SocialOP' },
            { name: 'Discord', icon: '👾', tag: 'Orbit Hub' }
          ].map(social => (
            <span
              key={social.name}
              style={{
                fontSize: '11px',
                fontWeight: 700,
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text-secondary)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-border)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <span>{social.icon}</span>
              <span>{social.name}</span>
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <span>Verified Public Links</span>
            <CheckCircle2 size={12} color="var(--color-success)" />
          </span>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              backgroundColor: 'var(--color-primary-bg)',
              color: 'var(--color-primary)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)'
            }}
          >
            v{__APP_VERSION__}
          </span>
        </div>
      </div>

      {/* 4. Bottom Utility Bar — the page's last word: identity, live status, and the few
          affordances still useful this far down a page (search, back to top). */}
      <div
        className="glass-panel"
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          padding: 'var(--space-5)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden'
        }}
      >
        {/* Brand hairline: the bar's only decoration, so it reads as a seal, not a banner */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: '10%',
            right: '10%',
            height: '2px',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(90deg, transparent, var(--accent-purple), var(--accent-magenta), transparent)',
            opacity: 0.65
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'var(--space-3)'
          }}
        >
          {/* Identity: orbit mark + wordmark + exact build version */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span aria-hidden="true" style={{ position: 'relative', width: '26px', height: '26px', flexShrink: 0 }}>
              <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'var(--color-orbit-gradient)', boxShadow: '0 0 12px var(--accent-purple-glow)' }} />
              <span style={{ position: 'absolute', inset: '7px', borderRadius: '50%', border: '1.5px solid rgba(255, 255, 255, 0.85)' }} />
              <span style={{ position: 'absolute', top: '2px', right: '3px', width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent-neon)', boxShadow: '0 0 8px var(--accent-neon)' }} />
            </span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--color-text-primary)' }}>
              SocialOP
            </span>
            <span
              title="Build version"
              style={{
                fontSize: '10px',
                fontWeight: 800,
                backgroundColor: 'var(--color-primary-bg)',
                color: 'var(--color-primary)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)'
              }}
            >
              v{__APP_VERSION__}
            </span>
          </div>

          {/* Utilities: each reports something real — navigator connectivity, the storage
              mode this build actually runs in, and two shortcuts to existing behaviour. */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              title={isOnline ? 'Browser reports a network connection' : 'No network — the cached app shell still opens'}
              style={{ ...utilityChip, cursor: 'default' }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: isOnline ? 'var(--color-success)' : 'var(--color-danger, #EF4444)',
                  boxShadow: isOnline ? '0 0 8px rgba(16, 185, 129, 0.8)' : '0 0 8px rgba(239, 68, 68, 0.8)'
                }}
              />
              {isOnline ? 'Online' : 'Offline'}
            </span>

            <span
              title={cloudConnected
                ? 'Supabase backend connected — accounts, XP and proof checks run server-side'
                : 'No backend configured — this build runs on local demo storage'}
              style={{ ...utilityChip, cursor: 'default' }}
            >
              {cloudConnected ? <Cloud size={12} /> : <HardDrive size={12} />}
              {cloudConnected ? 'Cloud Connected' : 'Local Mode'}
            </span>
            <button
              type="button"
              onClick={handleOpenSearch}
              aria-label="Open universal search (Ctrl+K)"
              title="Open universal search — Ctrl/Cmd+K"
              style={utilityChipButton}
              onMouseEnter={chipHover(true)}
              onMouseLeave={chipHover(false)}
            >
              <Search size={12} />
              <span>Search</span>
              <kbd
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '2px 5px',
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  border: '1px solid rgba(109, 61, 245, 0.25)'
                }}
              >
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              title="Scroll back to the top of this page"
              style={utilityChipButton}
              onMouseEnter={chipHover(true)}
              onMouseLeave={chipHover(false)}
            >
              <ArrowUp size={12} />
              <span>Back to top</span>
            </button>
          </div>
        </div>

        {/* Copyright & proof policy — quieter than the utility row it now follows */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            columnGap: 'var(--space-6)',
            rowGap: '4px',
            paddingTop: 'var(--space-3)',
            borderTop: '1px solid var(--color-border)',
            color: 'var(--color-text-muted)',
            fontSize: '11px'
          }}
        >
          <span>© 2026 SocialOP — The Public Social Link Proof & Challenge Network</span>
          <span style={{ opacity: 0.85 }}>All missions require public proof links (TikTok, Reels, Shorts, X).</span>
          <span style={{ opacity: 0.7 }}>Crafted for creators, challengers, and viral risk-takers.</span>
        </div>
      </div>

      {/* Interactive Modals Connected from Footer */}
      <ModerationCenterModal
        isOpen={showModerationModal}
        onClose={() => setShowModerationModal(false)}
      />

      <CreatorTermsModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />

      <PersonaSelectorModal
        isOpen={showPersonaModal}
        onClose={() => setShowPersonaModal(false)}
        currentAvatarUrl={user.avatar}
        onSelect={handleSelectPersona}
      />

      <TrophyRoomModal
        isOpen={showTrophyModal}
        onClose={() => setShowTrophyModal(false)}
      />

      {/* Reset Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showResetDialog}
        onClose={() => setShowResetDialog(false)}
        onConfirm={handleConfirmReset}
        title="Reset All Local Data?"
        message="This will reset all your challenges, trophies, XP, and progress back to factory defaults. This action cannot be undone."
        confirmLabel="Reset Everything"
        variant="danger"
      />
    </footer>
  );
};
