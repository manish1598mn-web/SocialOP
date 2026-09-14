import React, { useState } from 'react';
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
import type { AvatarPreset } from '../../utils/personaAvatars';
import {
  Trophy,
  Volume2,
  VolumeX,
  Smartphone,
  CheckCircle2,
  Plus,
  RotateCcw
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
          background: 'linear-gradient(135deg, rgba(108, 61, 245, 0.08) 0%, rgba(255, 77, 141, 0.05) 50%, rgba(20, 16, 45, 0.03) 100%)',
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
                  border: '1px solid rgba(108, 61, 245, 0.25)',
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
                onClick={() => navigateTo('duels')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Duels Arena (1v1)
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('squads')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Orbit Squads Hub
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
                onClick={() => navigateTo('onboarding')}
                style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'color 0.2s ease' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-mint, #10B981)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                Challenger Passport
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
            v2.5.0-orbit
          </span>
        </div>
      </div>

      {/* 4. Bottom Copyright & Safety Notice */}
      <div
        style={{
          textAlign: 'center',
          paddingBottom: 'var(--space-6)',
          color: 'var(--color-text-muted)',
          fontSize: '11.5px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}
      >
        <div style={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>
          SocialOP — The Public Social Link Proof & Challenge Network
        </div>
        <div>
          All missions require public proof links (TikTok, Reels, Shorts, X). No fakes, no bots.
        </div>
        <div style={{ opacity: 0.75, marginTop: '2px', fontSize: '11px' }}>
          © 2026 SocialOP Technologies, Inc. Crafted for creators, challengers, and viral risk-takers.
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
