import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { challengeService } from '../services/challengeService';
import { trophyService } from '../services/trophyService';
import { sounds } from '../utils/soundEffects';
import { getReducedMotionPreference, setReducedMotionPreference } from '../utils/confetti';
import { getPreference, setPreference } from '../utils/preferences';
import { pulseHaptics } from '../utils/haptics';
import { readLocalStorageUsage, STORAGE_REFERENCE_KB } from '../utils/storageUsage';
import { ModerationCenterModal } from '../components/safety/ModerationCenterModal';
import { Button } from '../components/common/Button';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { PersonaSelectorModal } from '../components/common/PersonaSelectorModal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import type { AvatarPreset } from '../utils/personaAvatars';
import { analyticsService } from '../services/analyticsService';
import { activateOnKey } from '../utils/a11y';
import { type ThemeMode } from '../utils/theme';
import { useTheme } from '../hooks/useTheme';
import {
  ArrowLeft,
  Volume2,
  Bell,
  Shield,
  ShieldCheck,
  Download,
  RotateCcw,
  Smartphone,
  Zap,
  Database,
  Eye,
  EyeOff,
  Radio,
  Sliders,
  Play,
  Trash2,
  Flame,
  Camera,
  Sparkles,
  UserX,
  Key,
  AlertTriangle,
  Sun,
  Moon,
  Palette
} from 'lucide-react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  disabled?: boolean;
  color?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  id,
  disabled = false,
  color = 'var(--color-primary)'
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      id={id}
      disabled={disabled}
      onClick={() => {
        sounds.playPop();
        onChange(!checked);
      }}
      style={{
        width: '46px',
        height: '26px',
        borderRadius: '999px',
        backgroundColor: checked ? color : 'var(--color-border)',
        border: 'none',
        position: 'relative',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease',
        boxShadow: checked ? `0 2px 8px ${color}55` : 'inset 0 1px 2px rgba(0,0,0,0.1)',
        padding: 0,
        flexShrink: 0
      }}
    >
      <span
        style={{
          display: 'block',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          position: 'absolute',
          top: '3px',
          left: checked ? '23px' : '3px',
          transition: 'left 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}
      />
    </button>
  );
};

type SettingsTab = 'all' | 'experience' | 'notifications' | 'privacy' | 'storage' | 'about';

export const SettingsView: React.FC = () => {
  const { 
    user, 
    isGuest, 
    navigateTo, 
    refreshData, 
    updateUserProfile,
    blockedUsers,
    unblockUser,
    deleteAccount,
    resetAllData
  } = useApp();
  const { showToast } = useToast();
  const { isInstallable, isInstalled, installApp } = usePwaInstall();

  const [activeTab, setActiveTab] = useState<SettingsTab>('all');
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [showClearCacheDialog, setShowClearCacheDialog] = useState(false);
  const [showResetDataDialog, setShowResetDataDialog] = useState(false);
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false);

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

  // Sensory & App Experience
  const [soundEnabled, setSoundEnabled] = useState(!sounds.getIsMuted());
  // The five preferences below are read and written through `utils/preferences`, which
  // owns their storage keys (§9). Each used to be a `localStorage.getItem(...)` here and a
  // hand-typed `localStorage.setItem(...)` in its handler, with nothing else in the repo
  // mentioning the key — so the switch drew itself from a value only it ever read.
  const [hapticsEnabled, setHapticsEnabled] = useState(() => getPreference('haptics'));
  const [reducedMotion, setReducedMotion] = useState(getReducedMotionPreference);
  const { theme: currentTheme, setTheme } = useTheme();

  // Notifications Radar
  const [streakAlerts, setStreakAlerts] = useState(() => getPreference('streakAlerts'));
  const [creatorAlerts, setCreatorAlerts] = useState(() => getPreference('creatorAlerts'));

  // Privacy & Proof Visibility
  const [stealthMode, setStealthMode] = useState(() => getPreference('stealthMode'));
  const [publicShowcase, setPublicShowcase] = useState(() => getPreference('publicShowcase'));

  const [showModerationModal, setShowModerationModal] = useState(false);
  const [storageUsage, setStorageUsage] = useState({ kb: 0, items: 0 });

  // Whether the browser reports a network connection. Measured, not assumed, and kept
  // current by the two events the platform fires for it.
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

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

  /** Refresh the storage figures from the real store (no estimate, no floor). */
  const calculateStorage = () => {
    setStorageUsage(readLocalStorageUsage());
  };

  useEffect(() => {
    calculateStorage();
  }, []);

  // Handlers with persistence & immediate audio feedback
  const handleToggleSound = () => {
    const isMutedNow = sounds.toggleMute();
    setSoundEnabled(!isMutedNow);
    if (!isMutedNow) {
      sounds.playHoloShine();
      showToast('Holographic spatial sound active 🔊', 'info');
    } else {
      showToast('Sound effects muted 🔇', 'info');
    }
  };

  const handleToggleHaptics = (enabled: boolean) => {
    setHapticsEnabled(enabled);
    setPreference('haptics', enabled);
    // The same pulse path the three real actions use, so the preview is honest about
    // what the setting does — including being a no-op on a device with no vibration
    // support, which is the majority of desktop browsers.
    if (enabled) pulseHaptics(30);
    showToast(enabled ? 'Tactile haptic pulses active 📳' : 'Haptics disabled', 'info');
  };

  const handleToggleReducedMotion = (enabled: boolean) => {
    setReducedMotion(enabled);
    // Routed through the shared writer so the key it stores and the key
    // `prefersReducedMotion()` reads are the same string (D26). Before §7 this wrote
    // the value and no caller of `prefersReducedMotion()` ever saw it, so the toggle
    // changed nothing.
    setReducedMotionPreference(enabled);
    if (typeof document !== 'undefined') {
      if (enabled) {
        document.documentElement.setAttribute('data-reduced-motion', 'true');
      } else {
        document.documentElement.removeAttribute('data-reduced-motion');
      }
    }
    showToast(
      enabled
        ? 'Reduced motion active — confetti and particle effects disabled'
        : 'Full motion active ✨',
      'info'
    );
  };

  const handleSelectTheme = (theme: ThemeMode) => {
    sounds.playPop();
    setTheme(theme);
    showToast(
      theme === 'dark'
        ? 'Deep Space Dark atmosphere activated 🌌'
        : 'Original Orbit Light mode activated ☀️',
      'info'
    );
  };

  const handleToggleStreakAlerts = (enabled: boolean) => {
    setStreakAlerts(enabled);
    setPreference('streakAlerts', enabled);
    showToast(enabled ? 'Streak risk defense active 🔥' : 'Streak alerts muted', 'info');
  };

  const handleToggleCreatorAlerts = (enabled: boolean) => {
    setCreatorAlerts(enabled);
    setPreference('creatorAlerts', enabled);
    showToast(enabled ? 'Creator Lab milestone updates active 🧬' : 'Creator alerts muted', 'info');
  };

  const handleToggleStealthMode = (enabled: boolean) => {
    setStealthMode(enabled);
    setPreference('stealthMode', enabled);
    showToast(
      enabled
        ? 'Stealth mode on — your row is hidden from the leaderboard you see 🕵️'
        : 'Your leaderboard row is visible again',
      'info'
    );
  };

  const handleTogglePublicShowcase = (enabled: boolean) => {
    setPublicShowcase(enabled);
    setPreference('publicShowcase', enabled);
    showToast(
      enabled
        ? 'Your proofs appear in the community proof feed 📸'
        : 'Your proofs are kept out of the proof feed',
      'info'
    );
  };

  const handleClearActivityCache = () => {
    setShowClearCacheDialog(true);
  };

  const handleConfirmClearCache = () => {
    challengeService.markAllNotificationsRead();
    refreshData();
    calculateStorage();
    sounds.playPop();
    showToast('Activity radar cache cleared! ✨', 'success');
  };

  const handleExportData = () => {
    try {
      sounds.playHoloShine();
      const exportPayload = {
        exportedAt: new Date().toISOString(),
        // One source for the release identity: the same build-time constant the Footer
        // badge renders, itself read from `package.json` at build time (§9 row 8). This
        // field used to hard-code `2.5.0-coldlaunch` while the Footer said `-orbit` and
        // the package said `0.0.0`.
        version: __APP_VERSION__,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          level: user.level,
          xp: user.xp,
          streakDays: user.streakDays,
          creatorCredits: user.creatorCredits,
          creatorScore: user.creatorScore,
          completedChallengesCount: user.completedChallengesCount,
          createdChallengesCount: user.createdChallengesCount
        },
        trophies: trophyService.getUnlockedTrophies().map(t => ({
          id: t.id,
          title: t.title,
          rarity: t.rarity,
          unlockedAt: t.unlockedAt
        })),
        connectedAccounts: user.connectedAccounts,
        history: challengeService.getUserChallenges(),
        activeChallenge: challengeService.getActiveChallenge()
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `socialop-orbit-archive-${user.username}-${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showToast('Orbit JSON archive downloaded successfully! 💾', 'success');
    } catch {
      showToast('Failed to generate export file', 'danger');
    }
  };

  const handleExportTelemetry = () => {
    try {
      sounds.playHoloShine();
      const json = analyticsService.exportTelemetryJson();
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(json);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `socialop-telemetry-${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('Client telemetry exported! 📊', 'success');
    } catch {
      showToast('Failed to export telemetry data', 'danger');
    }
  };

  const handleResetData = () => {
    setShowResetDataDialog(true);
  };

  const handleConfirmResetData = () => {
    resetAllData();
    calculateStorage();
    sounds.playPop();
    showToast('All local data has been reset.', 'info');
    navigateTo('home');
  };

  /**
   * Deletion is irreversible, so this reports what actually happened rather than
   * assuming success. `deleteAccount` awaits the server-side delete and only then
   * signs out; it already toasts the real outcome, so the only thing left here is
   * to close the dialog (closing it in both cases keeps that toast visible instead
   * of hiding it behind the overlay) and re-measure storage.
   */
  const handleConfirmDeleteAccount = async () => {
    setShowDeleteAccountDialog(false);
    const result = await deleteAccount();
    if (result.success) {
      calculateStorage();
      sounds.playPop();
    }
  };

  const handleInstallClick = async () => {
    sounds.playPop();
    if (isInstallable) {
      const ok = await installApp();
      if (ok) showToast('SocialOP PWA installed! 🎉', 'success');
    } else if (isInstalled) {
      showToast('SocialOP is already installed on this device! 📱', 'info');
    } else {
      showToast('Select "Add to Home screen" in your browser menu (⋮) to install', 'info');
    }
  };

  const shouldShowSection = (section: SettingsTab) => {
    return activeTab === 'all' || activeTab === section;
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      
      {/* =================================================================== */}
      {/* 1. TOP HEADER & BACK NAVIGATION */}
      {/* =================================================================== */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => navigateTo('profile')}
            className="btn btn-ghost btn-icon"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)'
            }}
            title="Back to Profile"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <h1 className="text-h1" style={{ fontSize: '1.6rem', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              Settings & Preferences
            </h1>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              Control feedback audio, streak radar, proof visibility, and device cache
            </div>
          </div>
        </div>

        {/* Connection status — measured, not asserted.
            This read "SYSTEMS OPERATIONAL" in green with no input of any kind: the app
            was reporting a fleet's health from a single browser tab. What a client can
            actually observe is whether the browser says it has a network, so that is
            what it reports, and the colour follows the measurement. */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '999px',
            backgroundColor: isOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${isOnline ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            fontSize: '11px',
            fontWeight: 800,
            color: isOnline ? 'var(--color-success)' : 'var(--color-danger)'
          }}
          title={
            isOnline
              ? 'Your browser reports a network connection. Everything on this screen is stored locally either way.'
              : 'Your browser reports no network connection. Local data still works; cloud sync and proof verification will resume when it returns.'
          }
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isOnline ? 'var(--color-success)' : 'var(--color-danger)',
              boxShadow: `0 0 8px ${isOnline ? 'var(--color-success)' : 'var(--color-danger)'}`
            }}
          />
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. USER IDENTITY SUMMARY BANNER */}
      {/* =================================================================== */}
      <div
        className="card"
        style={{
          padding: '18px 22px',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-bg) 100%)',
          border: '1.5px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            role="button"
            tabIndex={0}
            style={{ position: 'relative', cursor: 'pointer' }}
            onClick={() => {
              sounds.playPop();
              setShowPersonaModal(true);
            }}
            onKeyDown={activateOnKey(() => {
              sounds.playPop();
              setShowPersonaModal(true);
            })}
            title="Click to change your Challenger Persona"
          >
            <img
              src={user.avatar}
              alt={user.displayName}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2.5px solid var(--color-primary)',
                boxShadow: '0 4px 14px rgba(109, 61, 245, 0.25)',
                transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            />
            <span
              style={{
                position: 'absolute',
                bottom: '-2px',
                right: '-2px',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                fontSize: '11px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                border: '2px solid var(--color-surface)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Switch Challenger Persona"
            >
              🎭
            </span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 900, margin: 0, color: 'var(--color-text-primary)' }}>
                {user.displayName}
              </h2>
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
                LEVEL {user.level}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              @{user.username} • ⭐ {user.xp.toLocaleString()} XP • 🔥 {user.streakDays}-Day Streak
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant="orbit"
            size="sm"
            onClick={() => {
              sounds.playPop();
              setShowPersonaModal(true);
            }}
            style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '6px 14px', fontWeight: 800 }}
            icon={<Sparkles size={13} />}
          >
            Switch Persona
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigateTo('auth')}
            style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', padding: '6px 14px' }}
          >
            {isGuest ? 'Sign In / Register' : 'Switch Account'}
          </Button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. CATEGORY TABS SELECTOR */}
      {/* =================================================================== */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
          overflowX: 'auto',
          paddingBottom: '2px',
          scrollbarWidth: 'none'
        }}
      >
        {[
          { id: 'all', label: 'All Settings', icon: <Sliders size={14} /> },
          { id: 'experience', label: 'Sensory Feedback', icon: <Volume2 size={14} /> },
          { id: 'notifications', label: 'Notification Radar', icon: <Bell size={14} /> },
          { id: 'privacy', label: 'Privacy & Safety', icon: <Shield size={14} /> },
          { id: 'storage', label: 'Storage & Data', icon: <Database size={14} /> }
        ].map(tab => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sounds.playPop();
                setActiveTab(tab.id as SettingsTab);
              }}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                border: isSelected ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                backgroundColor: isSelected ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease',
                boxShadow: isSelected ? 'var(--shadow-sm)' : 'none'
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* 4. DOMAIN 1: SENSORY & APP EXPERIENCE */}
      {/* =================================================================== */}
      {/* Visual Theme & Atmosphere (Phase 45) */}
      {shouldShowSection('experience') && (
        <div
          className="card anim-slide-in hover-lift"
          style={{
            padding: '22px 24px',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Palette size={18} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  Cosmic Visual Atmosphere
                </h3>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Switch between Deep Space Dark and authentic Original Orbit Light modes
                </div>
              </div>
            </div>

            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: currentTheme === 'dark' ? 'rgba(109, 61, 245, 0.15)' : 'rgba(255, 184, 0, 0.15)',
                color: currentTheme === 'dark' ? 'var(--accent-purple)' : 'var(--accent-gold)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              {currentTheme === 'dark' ? '🌌 Deep Space' : '☀️ Original Light'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <button
              type="button"
              id="theme-dark-btn"
              onClick={() => handleSelectTheme('dark')}
              className="active-press"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: currentTheme === 'dark' ? 'var(--color-primary-bg)' : 'var(--bg-space-deep, #07090e)',
                border: currentTheme === 'dark' ? '2px solid var(--accent-purple)' : '1px solid var(--color-border)',
                color: currentTheme === 'dark' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                textAlign: 'left',
                boxShadow: currentTheme === 'dark' ? '0 0 16px var(--accent-purple-glow)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: currentTheme === 'dark' ? 'var(--accent-purple)' : 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Moon size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '13px' }}>Deep Space Dark</div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Deep cosmic dark with nebula glows</div>
              </div>
            </button>

            <button
              type="button"
              id="theme-light-btn"
              onClick={() => handleSelectTheme('light')}
              className="active-press"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: currentTheme === 'light' ? 'var(--color-primary-bg)' : 'var(--bg-space-deep, #EDEEF8)',
                border: currentTheme === 'light' ? '2px solid var(--accent-purple)' : '1px solid var(--color-border)',
                color: currentTheme === 'light' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                textAlign: 'left',
                boxShadow: currentTheme === 'light' ? '0 0 16px var(--accent-purple-glow)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: currentTheme === 'light' ? 'var(--accent-gold)' : 'rgba(255, 255, 255, 0.08)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Sun size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '13px' }}>Original Orbit Light</div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Authentic violet & crisp daylight canvas</div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Tactile & Sensory Feedback */}
      {shouldShowSection('experience') && (
        <div
          className="card anim-slide-in hover-lift"
          style={{
            padding: '22px 24px',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Volume2 size={18} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  Sensory & Tactile Feedback
                </h3>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Web Audio spatial synthesis, device vibrations, and motion ergonomics
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sounds.playHoloShine();
                showToast('Chime synthesized via Web Audio API 🎵', 'info');
              }}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '11px', gap: '4px', borderRadius: 'var(--radius-full)' }}
              title="Test audio synthesis"
            >
              <Play size={12} />
              <span>Test Audio</span>
            </button>
          </div>

          {/* Sound Effects Item */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
            <div style={{ paddingRight: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                Holographic Audio Synthesis
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                Zero-asset spatial chimes on card swipes, challenge completions, level-ups, and celebratory confetti
              </div>
            </div>
            <ToggleSwitch
              checked={soundEnabled}
              onChange={handleToggleSound}
              id="toggle-sound"
            />
          </div>

          {/* Haptics Item */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
            <div style={{ paddingRight: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                Tactile Haptic Micro-Pulses
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {/* Named the three actions it actually pulses on, and the two cases where
                    nothing happens. It read "on mobile device taps, link verification,
                    and dump actions" — a tap is not an event this app can hook, and the
                    rest named effects the toggle never reached (§9). */}
                Short pulses when you accept a challenge, submit a proof, or skip a
                mission. Devices without vibration support ignore it.
              </div>
            </div>
            <ToggleSwitch
              checked={hapticsEnabled}
              onChange={handleToggleHaptics}
              id="toggle-haptics"
            />
          </div>

          {/* Reduced Motion Item */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
            <div style={{ paddingRight: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                Reduced Motion Mode
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {/* Described what the toggle gates, not what it sounded like it should.
                    It read "Disable 3D badge tilts and float animations", and it has
                    never gated either: the only consumers of the preference are the
                    confetti burst and the level-up particle loop. Naming what it does is
                    the same fix as making it do anything at all. */}
                Skip confetti bursts and level-up particle effects. Your device's own
                reduce-motion setting is honoured as well.
              </div>
            </div>
            <ToggleSwitch
              checked={reducedMotion}
              onChange={handleToggleReducedMotion}
              id="toggle-reduced-motion"
            />
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 5. DOMAIN 2: NOTIFICATION RADAR */}
      {/* =================================================================== */}
      {shouldShowSection('notifications') && (
        <div
          className="card anim-slide-in"
          style={{
            padding: '22px 24px',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-orange-bg)',
                color: 'var(--color-orange)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Bell size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Smart Notification Radar
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                Targeted alerts for daily streak defense and creator challenge milestones
              </div>
            </div>
          </div>

          {/* Streak Protection Alerts */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
            <div style={{ paddingRight: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Flame size={14} color="var(--color-orange)" />
                Streak Risk Protection Alerts
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {/* Was "a warning 4 hours before daily midnight reset" — a scheduler the
                    client cannot run while it is closed, which is why nothing ever
                    generated the notification. This is the trigger that exists: the alert
                    is checked when the app opens, which is the only moment it can tell
                    that a day is passing without a completion (§9). */}
                Adds a one-a-day streak-risk alert to your Activity Radar when you open the
                app on a day you have not completed a challenge yet
              </div>
            </div>
            <ToggleSwitch
              checked={streakAlerts}
              onChange={handleToggleStreakAlerts}
              color="var(--color-orange)"
              id="toggle-streak-alerts"
            />
          </div>

          {/* Creator Lab Milestones */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
            <div style={{ paddingRight: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Zap size={14} color="var(--color-pink)" />
                Creator Lab Milestone Achievements
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {/* 100 / 500 / 1,000 was a threshold ladder over a trigger that did not
                    exist. The trigger does now, over the counts it compares against —
                    and the second sentence is the honest limit, because a challenge's
                    completion count is local to this device (§9). */}
                Alerts you when a challenge you published reaches 1, 10, or 50 completions.
                Counting is local, so only completions made on this device advance it.
              </div>
            </div>
            <ToggleSwitch
              checked={creatorAlerts}
              onChange={handleToggleCreatorAlerts}
              color="var(--color-pink)"
              id="toggle-creator-alerts"
            />
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 6. DOMAIN 3: PRIVACY, PROOFS & SAFETY */}
      {/* =================================================================== */}
      {shouldShowSection('privacy') && (
        <div
          className="card anim-slide-in"
          style={{
            padding: '22px 24px',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-mint-bg)',
                color: 'var(--color-mint)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Shield size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Privacy, Proofs & Moderation
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                Public showcase visibility, stealth leaderboard mode, and community trust
              </div>
            </div>
          </div>

          {/* Stealth Mode */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
            <div style={{ paddingRight: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {stealthMode ? <EyeOff size={14} color="var(--color-mint)" /> : <Eye size={14} color="var(--color-primary)" />}
                Stealth Orbiter Profile
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {/* Said "hide your profile avatar, username, and level ranking from global
                    leaderboard podiums" — which this build cannot do for anyone else.
                    `profiles` is world-readable and the board others load is built from it
                    server-side, so the honest version is the view it does change (§9). */}
                Hides your row from the leaderboard you see here. This is a local view
                setting — the shared leaderboard other people load is served from the
                database and is not affected.
              </div>
            </div>
            <ToggleSwitch
              checked={stealthMode}
              onChange={handleToggleStealthMode}
              color="var(--color-mint)"
              id="toggle-stealth-mode"
            />
          </div>

          {/* Public Showcase Submissions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
            <div style={{ paddingRight: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Camera size={14} color="var(--color-pink)" />
                Community Showcase Proof Visibility
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {/* The cost is stated rather than discovered. This build's feed contains
                    only your own submissions — there is no server side publishing proofs
                    yet — so turning this off empties your own Showcase, which is the whole
                    effect and also the whole catch (§9). */}
                When on, proofs you submit appear in the community proof feed. This build's
                feed contains only your own submissions, so turning this off empties your
                Showcase.
              </div>
            </div>
            <ToggleSwitch
              checked={publicShowcase}
              onChange={handleTogglePublicShowcase}
              color="var(--color-pink)"
              id="toggle-public-showcase"
            />
          </div>

          {/* Moderation Center Launcher Card */}
          <div
            style={{
              marginTop: '4px',
              padding: '14px 16px',
              borderRadius: 'var(--radius-xl)',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(109, 61, 245, 0.08) 100%)',
              border: '1.5px solid rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={16} color="var(--color-success)" />
                SocialOP Trust & Safety Hub
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                Manage blocked orbiters, filter sensitive content, and inspect submission reports
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                sounds.playPop();
                setShowModerationModal(true);
              }}
              style={{ fontSize: '11px', padding: '6px 14px' }}
            >
              Open Safety Hub
            </Button>
          </div>

          {/* Blocked Users Section */}
          <div
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserX size={16} color="var(--color-danger)" />
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  Blocked Orbiters ({blockedUsers.length})
                </span>
              </div>
              <span className="badge" style={{ fontSize: '11px', background: 'var(--color-surface)', color: 'var(--color-text-secondary)' }}>
                {blockedUsers.length === 0 ? 'None' : `${blockedUsers.length} blocked`}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
              Blocked users cannot interact with you, and their challenges and proofs are hidden from your feeds.
            </div>

            {blockedUsers.length === 0 ? (
              <div
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--color-surface)',
                  border: '1px dashed var(--color-border)',
                  textAlign: 'center',
                  fontSize: '12px',
                  color: 'var(--color-text-muted)'
                }}
              >
                No blocked users. You can block any creator or user directly from their challenge or card.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {blockedUsers.map(b => (
                  <div
                    key={b.userId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-lg)',
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: 'rgba(239, 68, 68, 0.15)',
                          color: 'var(--color-danger)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '13px'
                        }}
                      >
                        {b.username ? b.username[0].toUpperCase() : 'U'}
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                          {b.displayName || `@${b.username}`}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                          @{b.username} • Blocked {new Date(b.blockedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => unblockUser(b.userId)}
                      style={{ fontSize: '11px', padding: '4px 12px', color: 'var(--color-success)' }}
                    >
                      Unblock
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Account Security & Session Telemetry */}
          <div
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Key size={16} color="var(--color-primary)" />
              <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                {/* "Session Telemetry" was the old name for two tiles that reported a
                    deprecated browser string and an activity nothing measured. What is
                    left is the account and the browser, both labelled as what they are. */}
                Account Security & Device
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '10px'
              }}
            >
              <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 800 }}>BROWSER PLATFORM</div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)', marginTop: '2px' }}>
                  {/* `navigator.platform` is deprecated, reports the browser's own
                      user-agent platform rather than the device, and is empty in some
                      browsers — so it is labelled as the browser's report, and the
                      "• Active Session" that followed it is gone: nothing in this app
                      tracks a session, and there was nothing to report but a string the
                      browser had already handed over. */}
                  {navigator.platform || 'Not reported by this browser'}
                </div>
              </div>
              <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 800 }}>ACCOUNT</div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)', marginTop: '2px' }}>
                  {/* Was "Active Orbiter (@name)" — an activity nothing measures. The
                      account is either signed in or it is a guest, and that is the fact. */}
                  {isGuest ? 'Guest — not signed in' : `Signed in as @${user.username}`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 7. DOMAIN 4: STORAGE, BACKUP & DIAGNOSTICS */}
      {/* =================================================================== */}
      {shouldShowSection('storage') && (
        <div
          className="card anim-slide-in"
          style={{
            padding: '22px 24px',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-purple-bg)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Database size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Storage & Data Management
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                Local cache, data export, and progressive web app engine
              </div>
            </div>
          </div>

          {/* Storage Telemetry Bar */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
              <span style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Radio size={13} color="var(--color-primary)" />
                LOCAL ORBIT STORAGE USAGE
              </span>
              <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>
                {storageUsage.kb} KB used ({storageUsage.items} cached datasets)
              </span>
            </div>

            <div
              style={{
                width: '100%',
                height: '6px',
                backgroundColor: 'var(--color-border)',
                borderRadius: '999px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  // No floor. This read `Math.max(3, …)`, so an empty store drew a bar
                  // filled to 3% — the same "never show zero" instinct as the `Math.max(1,
                  // …)` that used to inflate the figure above it, one line away from the
                  // number it contradicted. The denominator is the reference scale in
                  // `storageUsage.ts`, not a quota the app can read.
                  width: `${Math.min(100, (storageUsage.kb / STORAGE_REFERENCE_KB) * 100)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--color-primary), var(--color-mint))',
                  borderRadius: '999px'
                }}
              />
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
              {storageUsage.items === 0
                ? 'Nothing cached yet — challenges, proofs and activity are stored on this device'
                : `Measured across ${storageUsage.items} local datasets`}
              {' • '}
              {/* The bar's scale, stated so it is not read as a percentage of a known
                  limit: no browser API reports the real per-origin quota. The service
                  worker behind the offline shell is described as the mechanism it is,
                  since its registration can fail and is caught in `main.tsx`. */}
              Bar drawn against a 5 MB reference scale, not a quota the browser reports •
              A network-first cache keeps the app shell available offline
            </div>
          </div>

          {/* Export JSON Action */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                Export Complete Orbit Archive (JSON)
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                Download an unencrypted JSON backup of all completed challenges, submitted proof links, and earned Cosmic Badges
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportData}
              icon={<Download size={14} />}
              style={{ fontSize: '11px', padding: '6px 14px' }}
            >
              Export Archive
            </Button>
          </div>

          {/* Export Telemetry */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                Local Activity & Session Telemetry
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                Export local session events buffer (page views, search clicks, completions) for privacy inspection
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportTelemetry}
              icon={<Download size={14} />}
              style={{ fontSize: '11px', padding: '6px 14px' }}
            >
              Export Telemetry
            </Button>
          </div>

          {/* Clear Activity Cache */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                Clear Notification & Activity Cache
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                Marks notifications as read and clears live activity pulses without resetting XP or trophies
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearActivityCache}
              icon={<Trash2 size={13} />}
              style={{ fontSize: '11px', padding: '6px 12px' }}
            >
              Clear Cache
            </Button>
          </div>

          {/* Reset Database */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-danger)' }}>
                Factory Reset
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                Clear all stored data, challenges, and progress
              </div>
            </div>

            <Button
              variant="danger"
              size="sm"
              onClick={handleResetData}
              icon={<RotateCcw size={14} />}
              style={{ fontSize: '11px', padding: '6px 14px' }}
            >
              Reset Database
            </Button>
          </div>

          {/* Delete Account */}
          {!isGuest && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-danger)' }}>
                  Permanently Delete Account
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  Irrevocably erase your orbiter username, stats, submissions, and stored credentials
                </div>
              </div>

              <Button
                variant="danger"
                size="sm"
                onClick={() => setShowDeleteAccountDialog(true)}
                icon={<AlertTriangle size={14} />}
                style={{ fontSize: '11px', padding: '6px 14px', backgroundColor: '#991b1b', borderColor: '#7f1d1d' }}
              >
                Delete Account
              </Button>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* 8. PWA INSTALL BANNER (IF AVAILABLE) */}
      {/* =================================================================== */}
      {isInstallable && !isInstalled && (
        <div
          className="card"
          style={{
            padding: '16px 20px',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.08) 0%, rgba(0, 240, 255, 0.08) 100%)',
            border: '1px solid rgba(109, 61, 245, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Smartphone size={16} color="var(--color-primary)" />
              Install SocialOP as Mobile / Desktop App
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              Launch in fullscreen, access offline mode, and get instant challenge notifications
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleInstallClick}
            style={{ fontSize: '11px', padding: '6px 14px', borderRadius: 'var(--radius-full)' }}
          >
            Install App
          </Button>
        </div>
      )}

      {/* =================================================================== */}
      {/* 9. BRAND FOOTER */}
      {/* =================================================================== */}
      <div style={{ textAlign: 'center', padding: 'var(--space-2) 0 var(--space-4)', color: 'var(--color-text-muted)', fontSize: '11px' }}>
        <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '2px' }}>
          SocialOP — Social Challenge Platform
        </div>
        <div>Powered by Public Social Link Proof Verification</div>
        <div style={{ marginTop: '3px', opacity: 0.75 }}>© 2026 SocialOP</div>
      </div>

      <ModerationCenterModal
        isOpen={showModerationModal}
        onClose={() => setShowModerationModal(false)}
      />

      <PersonaSelectorModal
        isOpen={showPersonaModal}
        onClose={() => setShowPersonaModal(false)}
        currentAvatarUrl={user.avatar}
        onSelect={handleSelectPersona}
      />

      {/* Clear Cache Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showClearCacheDialog}
        onClose={() => setShowClearCacheDialog(false)}
        onConfirm={handleConfirmClearCache}
        title="Clear Activity Radar Cache?"
        message="This will mark all unread notifications as read and clear temporary activity telemetry. Your XP, completed missions, and trophies will remain completely intact."
        confirmLabel="Clear Cache"
        variant="warning"
        icon={<Trash2 size={24} color="#d97706" />}
      />

      {/* Reset Database Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showResetDataDialog}
        onClose={() => setShowResetDataDialog(false)}
        onConfirm={handleConfirmResetData}
        title="Factory Reset All Local Data?"
        message="This will wipe all active challenges, completed proof history, trophies, XP, and streaks. This action cannot be reversed."
        confirmLabel="Reset Everything"
        variant="danger"
        icon={<RotateCcw size={24} color="var(--color-danger)" />}
      />

      {/* Delete Account Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteAccountDialog}
        onClose={() => setShowDeleteAccountDialog(false)}
        onConfirm={handleConfirmDeleteAccount}
        title="Permanently Delete Account?"
        message={`Are you sure you want to delete @${user.username}? All your progress, earned trophies, custom challenges, and linked social handles will be permanently destroyed.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        typedConfirmation="DELETE"
        typedPrompt='Please type "DELETE" below to confirm permanent account erasure:'
        icon={<AlertTriangle size={24} color="var(--color-danger)" />}
      />
    </div>
  );
};
