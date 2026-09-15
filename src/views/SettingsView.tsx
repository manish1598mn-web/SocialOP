import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { challengeService } from '../services/challengeService';
import { trophyService } from '../services/trophyService';
import { sounds } from '../utils/soundEffects';
import { ModerationCenterModal } from '../components/safety/ModerationCenterModal';
import { Button } from '../components/common/Button';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { PersonaSelectorModal } from '../components/common/PersonaSelectorModal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import type { AvatarPreset } from '../utils/personaAvatars';
import { analyticsService } from '../services/analyticsService';
import { activateOnKey } from '../utils/a11y';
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
  AlertTriangle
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
  const [hapticsEnabled, setHapticsEnabled] = useState(() => {
    return localStorage.getItem('socialop_haptics') !== 'false';
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    return localStorage.getItem('socialop_reduced_motion') === 'true';
  });

  // Notifications Radar
  const [streakAlerts, setStreakAlerts] = useState(() => {
    return localStorage.getItem('socialop_alert_streak') !== 'false';
  });
  const [creatorAlerts, setCreatorAlerts] = useState(() => {
    return localStorage.getItem('socialop_alert_creator') !== 'false';
  });

  // Privacy & Proof Visibility
  const [stealthMode, setStealthMode] = useState(() => {
    return localStorage.getItem('socialop_stealth_mode') === 'true';
  });
  const [publicShowcase, setPublicShowcase] = useState(() => {
    return localStorage.getItem('socialop_public_showcase') !== 'false';
  });

  const [showModerationModal, setShowModerationModal] = useState(false);
  const [storageUsage, setStorageUsage] = useState({ kb: 0, items: 0 });

  // Calculate local storage telemetry
  const calculateStorage = () => {
    try {
      let totalBytes = 0;
      let itemCount = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('socialop_') || key.startsWith('chally_'))) {
          const val = localStorage.getItem(key) || '';
          totalBytes += (key.length + val.length) * 2;
          itemCount++;
        }
      }
      setStorageUsage({
        kb: Math.max(1, Math.round(totalBytes / 1024)),
        items: itemCount
      });
    } catch {
      // If localStorage is inaccessible (private mode / quota), report unknown
      // rather than a confident fake figure (register A93/D16).
      setStorageUsage({ kb: 0, items: 0 });
    }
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
      showToast('Holographic spatial sound active ðŸ”Š', 'info');
    } else {
      showToast('Sound effects muted ðŸ”‡', 'info');
    }
  };

  const handleToggleHaptics = (enabled: boolean) => {
    setHapticsEnabled(enabled);
    localStorage.setItem('socialop_haptics', String(enabled));
    if (enabled && 'vibrate' in navigator) {
      navigator.vibrate?.(30);
    }
    showToast(enabled ? 'Tactile haptic pulses active ðŸ“³' : 'Haptics disabled', 'info');
  };

  const handleToggleReducedMotion = (enabled: boolean) => {
    setReducedMotion(enabled);
    localStorage.setItem('socialop_reduced_motion', String(enabled));
    showToast(enabled ? 'Reduced motion active (tilt animations disabled)' : 'Full motion active âœ¨', 'info');
  };

  const handleToggleStreakAlerts = (enabled: boolean) => {
    setStreakAlerts(enabled);
    localStorage.setItem('socialop_alert_streak', String(enabled));
    showToast(enabled ? 'Streak risk defense active ðŸ”¥' : 'Streak alerts muted', 'info');
  };

  const handleToggleCreatorAlerts = (enabled: boolean) => {
    setCreatorAlerts(enabled);
    localStorage.setItem('socialop_alert_creator', String(enabled));
    showToast(enabled ? 'Creator Lab milestone updates active ðŸ§¬' : 'Creator alerts muted', 'info');
  };

  const handleToggleStealthMode = (enabled: boolean) => {
    setStealthMode(enabled);
    localStorage.setItem('socialop_stealth_mode', String(enabled));
    showToast(enabled ? 'Stealth Orbiter mode enabled ðŸ•µï¸ (Hidden from rankings)' : 'Public orbiter profile active', 'info');
  };

  const handleTogglePublicShowcase = (enabled: boolean) => {
    setPublicShowcase(enabled);
    localStorage.setItem('socialop_public_showcase', String(enabled));
    showToast(enabled ? 'Verified proof links published to Community Showcase ðŸ“¸' : 'Showcase submissions kept private', 'info');
  };

  const handleClearActivityCache = () => {
    setShowClearCacheDialog(true);
  };

  const handleConfirmClearCache = () => {
    challengeService.markAllNotificationsRead();
    refreshData();
    calculateStorage();
    sounds.playPop();
    showToast('Activity radar cache cleared! âœ¨', 'success');
  };

  const handleExportData = () => {
    try {
      sounds.playHoloShine();
      const exportPayload = {
        exportedAt: new Date().toISOString(),
        version: '2.5.0-coldlaunch',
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

      showToast('Orbit JSON archive downloaded successfully! ðŸ’¾', 'success');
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
      showToast('Client telemetry exported! ðŸ“Š', 'success');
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

  const handleConfirmDeleteAccount = () => {
    deleteAccount();
    calculateStorage();
    sounds.playPop();
    showToast('Account permanently erased.', 'info');
    navigateTo('home');
  };

  const handleInstallClick = async () => {
    sounds.playPop();
    if (isInstallable) {
      const ok = await installApp();
      if (ok) showToast('SocialOP PWA installed! ðŸŽ‰', 'success');
    } else if (isInstalled) {
      showToast('SocialOP is already installed on this device! ðŸ“±', 'info');
    } else {
      showToast('Select "Add to Home screen" in your browser menu (â‹®) to install', 'info');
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

        {/* Live Telemetry Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '999px',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            fontSize: '11px',
            fontWeight: 800,
            color: 'var(--color-success)'
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-success)',
              boxShadow: '0 0 8px var(--color-success)'
            }}
          />
          SYSTEMS OPERATIONAL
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
              ðŸŽ­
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
              @{user.username} â€¢ â­ {user.xp.toLocaleString()} XP â€¢ ðŸ”¥ {user.streakDays}-Day Streak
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
      {shouldShowSection('experience') && (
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
                showToast('Chime synthesized via Web Audio API ðŸŽµ', 'info');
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
                Subtle vibration feedback on mobile device taps, link verification, and dump actions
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
                Disable 3D badge tilts and float animations for accessibility and battery conservation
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
                Receive a warning 4 hours before daily midnight reset if no challenge was completed today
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
                Updates when challenges you published cross 100, 500, or 1,000 orbiter completions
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
                Hide your profile avatar, username, and level ranking from global leaderboard podiums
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
                When enabled, your verified video/post links (TikTok, IG, X, YouTube) appear in the public proof feed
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
                          @{b.username} â€¢ Blocked {new Date(b.blockedAt).toLocaleDateString()}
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
                Account Security & Session Telemetry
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
                <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 800 }}>ACTIVE DEVICE</div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)', marginTop: '2px' }}>
                  {navigator.platform || 'Desktop Browser'} â€¢ Active Session
                </div>
              </div>
              <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 800 }}>ACCOUNT STATUS</div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)', marginTop: '2px' }}>
                  {isGuest ? 'Guest Session' : `Active Orbiter (@${user.username})`}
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
                  width: `${Math.min(100, Math.max(3, (storageUsage.kb / 5000) * 100))}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--color-primary), var(--color-mint))',
                  borderRadius: '999px'
                }}
              />
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
              High-speed local caching active â€¢ Instant offline challenge loading enabled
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
          SocialOP â€” Social Challenge Platform
        </div>
        <div>Powered by Public Social Link Proof Verification</div>
        <div style={{ marginTop: '3px', opacity: 0.75 }}>Â© 2026 SocialOP, Inc.</div>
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
