import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { challengeService } from '../services/challengeService';
import { trophyService } from '../services/trophyService';
import { calculateLevel } from '../services/gamificationService';
import { sounds } from '../utils/soundEffects';
import { Button } from '../components/common/Button';
import { creatorAnalyticsService } from '../services/creatorAnalyticsService';
import { activateOnKey } from '../utils/a11y';
import { formatRelativeTime } from '../utils/formatTime';
import { 
  Trophy, 
  Plus, 
  RotateCcw, 
  Zap, 
  KeyRound, 
  LogOut, 
  ShieldCheck, 
  LogIn, 
  Smartphone, 
  Download, 
  Check, 
  BarChart2, 
  ArrowRight, 
  Settings, 
  Sparkles, 
  Flame, 
  Link2,
  Users,
  CheckCircle2
} from 'lucide-react';
import { AchievementDetailModal } from '../components/gamification/AchievementDetailModal';
import { ConnectedAccountsCard } from '../components/auth/ConnectedAccountsCard';
import { TrophyRoomModal } from '../components/gamification/TrophyRoomModal';
import { CosmicBadgeCard } from '../components/gamification/CosmicBadgeCard';
import { PersonaSelectorModal } from '../components/common/PersonaSelectorModal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { Modal } from '../components/common/Modal';
import type { AvatarPreset } from '../utils/personaAvatars';
import type { Achievement, AuthProvider } from '../types';
import { useToast } from '../context/ToastContext';
import { usePwaInstall } from '../hooks/usePwaInstall';

type ProfileTab = 'trophies' | 'social' | 'creator' | 'account';

export const ProfileView: React.FC = () => {
  const { 
    user, 
    isGuest,
    achievements, 
    navigateTo, 
    refreshData, 
    connectSocialAccount, 
    disconnectSocialAccount, 
    toggleSocialVisibility,
    addLoginMethod,
    logout,
    requireAuth,
    updateUserProfile
  } = useApp();
  const { showToast } = useToast();
  const { isInstallable, isInstalled, installApp } = usePwaInstall();

  const [activeTab, setActiveTab] = useState<ProfileTab>('trophies');
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [showAddLoginModal, setShowAddLoginModal] = useState(false);
  const [newLoginProvider, setNewLoginProvider] = useState<AuthProvider>('apple');
  const [newLoginIdentifier, setNewLoginIdentifier] = useState('');
  const [showTrophyRoom, setShowTrophyRoom] = useState(false);
  const [selectedTrophyId, setSelectedTrophyId] = useState<string | undefined>(undefined);
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);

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

  const levelInfo = calculateLevel(user.xp);
  const allTrophies = trophyService.getAllTrophies();
  const unlockedTrophies = trophyService.getUnlockedTrophies();

  const handleResetData = () => {
    setShowResetDialog(true);
  };

  const handleConfirmReset = () => {
    challengeService.resetAllData();
    refreshData();
    sounds.playPop();
    showToast('All data has been reset.', 'info');
    navigateTo('home');
  };

  const handleInstallClick = async () => {
    sounds.playPop();
    if (isInstallable) {
      const ok = await installApp();
      if (ok) {
        showToast('ðŸŽ‰ SocialOP installed successfully!', 'success');
      }
    } else if (isInstalled) {
      showToast('SocialOP is already installed on this device! ðŸ“±', 'info');
    } else {
      showToast('To install, tap your browser menu (â‹®) and select "Install App" or "Add to Home screen"', 'info');
    }
  };

  const handleAddLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLoginIdentifier.trim()) return;

    sounds.playHoloShine();
    addLoginMethod(newLoginProvider, newLoginIdentifier.trim());
    setShowAddLoginModal(false);
    setNewLoginIdentifier('');
    showToast(`Added ${newLoginProvider.toUpperCase()} login method! ðŸ”`, 'success');
  };

  const handleTabChange = (tab: ProfileTab) => {
    sounds.playPop();
    setActiveTab(tab);
  };

  return (
    <>
      <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        
        {/* =================================================================== */}
        {/* 1. HERO IDENTITY CARD (OR GUEST CONVERSION HERO) */}
        {/* =================================================================== */}
        {isGuest ? (
          <div
            className="card"
            style={{
              padding: 'clamp(28px, 6vw, 44px)',
              borderRadius: 'var(--radius-2xl)',
              background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.08) 0%, rgba(236, 72, 153, 0.06) 50%, rgba(0, 240, 255, 0.06) 100%)',
              border: '1.5px solid var(--color-border)',
              boxShadow: 'var(--shadow-xl)',
              textAlign: 'center'
            }}
          >
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-bg)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.2rem',
                margin: '0 auto var(--space-4)',
                boxShadow: '0 8px 24px rgba(109, 61, 245, 0.25)'
              }}
            >
              ðŸ‘¤
            </div>

            <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 800, marginBottom: '10px' }}>
              GUEST MODE
            </span>

            <h1 className="text-h1" style={{ marginBottom: 'var(--space-2)' }}>
              Join the SocialOP Network
            </h1>

            <p className="text-body" style={{ maxWidth: '540px', margin: '0 auto var(--space-6)', color: 'var(--color-text-secondary)' }}>
              Sign in to save your Social XP, keep streaks alive, unlock Cosmic Trophies, connect social accounts for instant proof verification, and launch challenges in Creator Lab.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <Button
                variant="primary"
                size="lg"
                onClick={() => requireAuth('profile')}
                icon={<LogIn size={18} />}
              >
                Sign In / Register
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigateTo('home')}
              >
                Explore Challenges
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="card"
            style={{
              padding: 'clamp(24px, 5vw, 36px)',
              borderRadius: 'var(--radius-2xl)',
              background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.07) 0%, rgba(236, 72, 153, 0.05) 50%, rgba(20, 16, 45, 0.02) 100%)',
              border: '1.5px solid var(--color-border)',
              boxShadow: 'var(--shadow-xl)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {/* Ambient Background Glow Banner */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '90px',
                background: 'linear-gradient(90deg, rgba(109, 61, 245, 0.25) 0%, rgba(236, 72, 153, 0.25) 50%, rgba(0, 240, 255, 0.2) 100%)',
                opacity: 0.6
              }}
            />

            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              {/* Avatar, Details & Quick Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)', paddingTop: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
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
                    title="Click to switch your Challenger Persona"
                  >
                    <img
                      src={user.avatar}
                      alt={user.displayName}
                      style={{
                        width: '84px',
                        height: '84px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid var(--color-surface)',
                        boxShadow: '0 8px 24px rgba(109, 61, 245, 0.3)',
                        transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '0px',
                        right: '0px',
                        backgroundColor: 'var(--color-primary)',
                        color: 'white',
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        border: '2.5px solid var(--color-surface)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px'
                      }}
                      title="Switch Persona"
                    >
                      ðŸŽ­
                    </span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h1 className="text-h2" style={{ color: 'var(--color-text-primary)', margin: 0, fontSize: '1.5rem', fontWeight: 900 }}>
                        {user.displayName}
                      </h1>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: 'var(--color-primary-bg)',
                          color: 'var(--color-primary)',
                          fontWeight: 800,
                          fontSize: '11px',
                          border: '1px solid rgba(109, 61, 245, 0.2)'
                        }}
                      >
                        LEVEL {levelInfo.level}
                      </span>
                    </div>

                    <div className="text-caption" style={{ color: 'var(--color-primary)', fontWeight: 800, margin: '3px 0 4px', fontSize: '12px' }}>
                      @{user.username} â€¢ {levelInfo.title}
                    </div>

                    <p className="text-body-sm" style={{ color: 'var(--color-text-secondary)', margin: 0, maxWidth: '420px', lineHeight: 1.4 }}>
                      {user.bio}
                    </p>
                  </div>
                </div>

                {/* Header Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      sounds.playPop();
                      setShowPersonaModal(true);
                    }}
                    icon={<Sparkles size={15} />}
                    style={{ fontWeight: 800 }}
                  >
                    Persona ðŸŽ­
                  </Button>

                  <Button
                    variant="orbit"
                    size="sm"
                    onClick={() => {
                      sounds.playHoloShine();
                      setShowTrophyRoom(true);
                    }}
                    icon={<Trophy size={15} />}
                    style={{ fontWeight: 800 }}
                  >
                    Trophies ðŸ†
                  </Button>

                  <Button
                    variant="accent-pink"
                    size="sm"
                    onClick={() => navigateTo('create')}
                    icon={<Plus size={15} strokeWidth={3} />}
                  >
                    Create
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigateTo('settings')}
                    icon={<Settings size={15} />}
                  >
                    Settings
                  </Button>
                </div>
              </div>

              {/* XP Level Progress Gauge */}
              <div
                style={{
                  padding: '14px 18px',
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 800, marginBottom: '8px' }}>
                  <span style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Zap size={15} /> LEVEL {levelInfo.level} PROGRESS â€¢ {levelInfo.title}
                  </span>
                  <span style={{ color: 'var(--color-text-secondary)', fontSize: '11px' }}>
                    <strong>{user.xp.toLocaleString()}</strong> / {levelInfo.nextLevelXp.toLocaleString()} XP ({levelInfo.progressPercent}%)
                  </span>
                </div>

                <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--color-border)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${levelInfo.progressPercent}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-pink) 100%)',
                      borderRadius: 'var(--radius-full)',
                      transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  />
                </div>
              </div>

              {/* High-Impact Metrics Summary Pod */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                  gap: '10px'
                }}
              >
                <div
                  className="card"
                  style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-primary)', lineHeight: 1.2 }}>
                    {user.completedChallengesCount}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Missions Done
                  </div>
                </div>

                <div
                  className="card"
                  style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-orange)', lineHeight: 1.2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}>
                    <Flame size={20} color="var(--color-orange)" />
                    {user.streakDays}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Day Streak
                  </div>
                </div>

                <div
                  className="card"
                  style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-pink)', lineHeight: 1.2 }}>
                    {unlockedTrophies.length}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Cosmic Trophies
                  </div>
                </div>

                <div
                  className="card"
                  style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-mint)', lineHeight: 1.2 }}>
                    {user.creatorScore}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Creator Score
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* 2. SEGMENTED PROFILE NAVIGATION TABS */}
        {/* =================================================================== */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '2px',
            scrollbarWidth: 'none'
          }}
        >
          {[
            { id: 'trophies', label: 'Trophies & Milestones', icon: <Trophy size={14} />, badge: `${unlockedTrophies.length}/${allTrophies.length}` },
            { id: 'social', label: 'Social Verification', icon: <Link2 size={14} />, badge: user.connectedAccounts?.filter(a => a.isConnected).length ? `${user.connectedAccounts.filter(a => a.isConnected).length} Linked` : undefined },
            { id: 'creator', label: 'Creator Lab & Reach', icon: <BarChart2 size={14} /> },
            { id: 'account', label: 'App & Account', icon: <Smartphone size={14} /> }
          ].map(tab => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id as ProfileTab)}
                style={{
                  padding: '9px 16px',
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
                {tab.badge && (
                  <span
                    style={{
                      fontSize: '10px',
                      padding: '1px 6px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-bg)',
                      color: isSelected ? '#FFFFFF' : 'var(--color-text-muted)',
                      fontWeight: 800
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* 3. TAB CONTENT DOMAINS */}
        {/* =================================================================== */}

        {/* TAB 1: TROPHIES & MILESTONES */}
        {activeTab === 'trophies' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="anim-slide-in">
            {/* Cosmic Trophy Showcase Box */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-2xl)',
                border: '1.5px solid var(--color-border)',
                padding: '22px 24px',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Trophy size={18} color="var(--color-primary)" />
                    Cosmic Trophy Chamber
                  </h3>
                </div>

                <Button
                  variant="orbit"
                  size="sm"
                  onClick={() => {
                    sounds.playHoloShine();
                    setShowTrophyRoom(true);
                  }}
                  icon={<Sparkles size={14} />}
                  style={{ fontWeight: 800 }}
                >
                  Enter 3D Chamber ðŸ†
                </Button>
              </div>

              {/* 4 Preview Badges */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                  gap: '12px'
                }}
              >
                {allTrophies.slice(0, 4).map(trophy => (
                  <CosmicBadgeCard
                    key={trophy.id}
                    trophy={trophy}
                    size="sm"
                    onClick={() => {
                      sounds.playHoloShine();
                      setSelectedTrophyId(trophy.id);
                      setShowTrophyRoom(true);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* General Milestone Achievements Grid */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-2xl)',
                border: '1.5px solid var(--color-border)',
                padding: '22px 24px',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={18} color="var(--color-orange)" />
                    Orbit Milestone Badges
                  </h3>
                </div>

                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    backgroundColor: 'var(--color-orange-bg)',
                    color: 'var(--color-orange)',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)'
                  }}
                >
                  {isGuest ? '0 / 8 Unlocked' : `${achievements.filter(a => a.isUnlocked).length} / ${achievements.length} Unlocked`}
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '10px'
                }}
              >
                {achievements.map(ach => (
                  <div
                    key={ach.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (isGuest) {
                        requireAuth('profile');
                      } else {
                        sounds.playPop();
                        setSelectedAchievement(ach);
                      }
                    }}
                    onKeyDown={activateOnKey(() => {
                      if (isGuest) {
                        requireAuth('profile');
                      } else {
                        sounds.playPop();
                        setSelectedAchievement(ach);
                      }
                    })}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-xl)',
                      background: !isGuest && ach.isUnlocked ? 'var(--color-bg)' : 'rgba(0,0,0,0.02)',
                      opacity: !isGuest && ach.isUnlocked ? 1 : 0.6,
                      border: `1.5px solid ${!isGuest && ach.isUnlocked ? 'rgba(109, 61, 245, 0.25)' : 'var(--color-border)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.borderColor = 'var(--color-primary)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = !isGuest && ach.isUnlocked ? 'rgba(109, 61, 245, 0.25)' : 'var(--color-border)';
                    }}
                  >
                    <div
                      style={{
                        fontSize: '1.8rem',
                        filter: !isGuest && ach.isUnlocked ? 'none' : 'grayscale(100%)'
                      }}
                    >
                      {ach.icon}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ach.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ach.description}
                      </div>
                      <div style={{ marginTop: '2px', fontSize: '10px', fontWeight: 800, color: 'var(--color-primary)' }}>
                        +{ach.rewardXp} XP Reward
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SOCIAL VERIFICATION & IDENTITY */}
        {activeTab === 'social' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="anim-slide-in">
            {/* Why Connect Explanation Banner */}
            <div
              style={{
                padding: '16px 20px',
                borderRadius: 'var(--radius-xl)',
                background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.08) 0%, rgba(0, 240, 255, 0.06) 100%)',
                border: '1.5px solid rgba(109, 61, 245, 0.3)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Link2 size={18} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  How Social Link Verification Works on SocialOP
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px', lineHeight: 1.4 }}>
                  When completing a challenge, you paste a public URL from <strong>TikTok, Instagram, X (Twitter), or YouTube</strong>. Connecting your profile handles below allows the platform to verify that the submitted post belongs to you, awarding instant XP and displaying your verified badge in the Community Showcase!
                </div>
              </div>
            </div>

            {/* Connected Social Accounts Manager */}
            {!isGuest && (
              <ConnectedAccountsCard
                accounts={user.connectedAccounts || []}
                onConnect={connectSocialAccount}
                onDisconnect={disconnectSocialAccount}
                onToggleVisibility={toggleSocialVisibility}
              />
            )}

            {/* SocialOP Login Identity Methods */}
            {!isGuest && (
              <div
                className="card"
                style={{
                  padding: '22px 24px',
                  borderRadius: 'var(--radius-2xl)',
                  background: 'var(--color-surface)',
                  border: '1.5px solid var(--color-border)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ShieldCheck size={20} color="var(--color-primary)" />
                      SocialOP Authentication & Recovery
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                      Supported login credentials linked to your account for safe multi-device sign in
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      sounds.playPop();
                      setShowAddLoginModal(true);
                    }}
                    icon={<Plus size={14} />}
                    style={{ fontSize: '11px', padding: '6px 14px' }}
                  >
                    Add Login Method
                  </Button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(user.loginMethods || []).map(method => (
                    <div
                      key={method.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: 'var(--color-bg)',
                        border: '1px solid var(--color-border)',
                        fontSize: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 800, color: 'var(--color-primary)' }}>
                          {method.provider.toUpperCase()}
                        </span>
                        <span style={{ color: 'var(--color-text-secondary)' }}>
                          ({method.emailOrIdentifier})
                        </span>
                      </div>
                      <span className="badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', fontSize: '10px', fontWeight: 800 }}>
                        Active âœ“
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CREATOR LAB & REACH */}
        {activeTab === 'creator' && (() => {
          const creatorStats = creatorAnalyticsService.getCreatorProfileStats(user);
          const recentActivities = challengeService.getActivities().slice(0, 5);

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="anim-slide-in">
              {/* Creator Lab Hero Card with Tier & Benefits */}
              <div
                className="card"
                style={{
                  padding: '24px',
                  borderRadius: 'var(--radius-2xl)',
                  background: 'linear-gradient(135deg, #160D2E 0%, #2A1550 100%)',
                  color: 'white',
                  border: '1.5px solid rgba(109, 61, 245, 0.4)',
                  boxShadow: '0 8px 30px rgba(22, 13, 46, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: 'var(--radius-xl)',
                      background: 'linear-gradient(135deg, var(--color-primary), var(--color-pink))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      boxShadow: '0 8px 20px rgba(109, 61, 245, 0.4)'
                    }}
                  >
                    <BarChart2 size={26} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 900, fontSize: '1.15rem' }}>
                        Creator Studio & Performance
                      </span>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 900,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: 'rgba(0, 240, 255, 0.15)',
                          color: '#00F0FF',
                          border: '1px solid rgba(0, 240, 255, 0.35)'
                        }}
                      >
                        {creatorStats.tierInfo.badgeEmoji} {creatorStats.tierInfo.label.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.75)', marginTop: '3px' }}>
                      Creator Score: <strong>{creatorStats.creatorScore} / 100</strong> â€¢ {creatorStats.tierInfo.benefits[0]}
                    </div>
                  </div>
                </div>

                <Button
                  variant="accent-pink"
                  size="md"
                  onClick={() => isGuest ? requireAuth('create') : navigateTo('creator-dashboard')}
                  icon={<ArrowRight size={16} />}
                  iconPosition="right"
                  style={{ fontWeight: 800 }}
                >
                  Open Creator Lab
                </Button>
              </div>

              {/* Creator Key Metrics Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '12px'
                }}
              >
                <div style={{ padding: '16px', borderRadius: 'var(--radius-xl)', backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 800, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Flame size={13} color="var(--color-orange)" />
                    <span>Orbit Streak</span>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-orange)', marginTop: '4px' }}>
                    {creatorStats.streakDays} Days
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    Active creation consistency
                  </div>
                </div>

                <div style={{ padding: '16px', borderRadius: 'var(--radius-xl)', backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 800, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <CheckCircle2 size={13} color="var(--color-mint)" />
                    <span>Completed</span>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-mint)', marginTop: '4px' }}>
                    {creatorStats.completedCount}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    Verified social challenges
                  </div>
                </div>

                <div style={{ padding: '16px', borderRadius: 'var(--radius-xl)', backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 800, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Sparkles size={13} color="var(--color-pink)" />
                    <span>Created Missions</span>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-pink)', marginTop: '4px' }}>
                    {creatorStats.createdCount}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    Published in Explore feed
                  </div>
                </div>

                <div style={{ padding: '16px', borderRadius: 'var(--radius-xl)', backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 800, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Users size={13} color="var(--color-primary)" />
                    <span>Audience Reach</span>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-primary)', marginTop: '4px' }}>
                    {creatorStats.totalParticipants > 0 ? `${creatorStats.totalParticipants.toLocaleString()}+` : '0'}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    Participants on your missions
                  </div>
                </div>

                <div style={{ padding: '16px', borderRadius: 'var(--radius-xl)', backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 800, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Zap size={13} color="#00B4D8" />
                    <span>Creator Credits</span>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#00B4D8', marginTop: '4px' }}>
                    {user.creatorCredits} âœ¦
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    Available broadcast fuel
                  </div>
                </div>
              </div>

              {/* Two Column Grid: Top Styles & Trophy Summary */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: 'var(--space-4)'
                }}
              >
                {/* Top Styles Breakdown */}
                <div
                  className="card"
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-2xl)',
                    background: 'var(--color-surface)',
                    border: '1.5px solid var(--color-border)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                      Top Creator Styles
                    </div>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                      Based on missions & activity
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {creatorStats.topStyles.map(style => (
                      <div key={style.category} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                          <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
                            #{style.category} <span style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>({style.label})</span>
                          </span>
                          <span style={{ fontWeight: 800, color: style.color }}>
                            {style.percentage}%
                          </span>
                        </div>
                        <div
                          style={{
                            height: '6px',
                            width: '100%',
                            borderRadius: '999px',
                            background: 'var(--color-bg)',
                            overflow: 'hidden'
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${style.percentage}%`,
                              borderRadius: '999px',
                              background: style.color,
                              transition: 'width 0.6s ease'
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Achievements Collection Summary */}
                <div
                  className="card"
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-2xl)',
                    background: 'var(--color-surface)',
                    border: '1.5px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Trophy size={16} color="var(--color-primary)" />
                        <span>Trophy & Badge Collection</span>
                      </div>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--color-primary-bg)',
                          color: 'var(--color-primary)',
                          fontWeight: 800,
                          fontSize: '11px'
                        }}
                      >
                        {unlockedTrophies.length} / {allTrophies.length}
                      </span>
                    </div>

                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '0 0 16px 0', lineHeight: 1.5 }}>
                      Earn permanent XP bonuses and exclusive profile badges by completing missions, hitting streaks, and publishing community challenges.
                    </p>

                    {/* Progress Bar */}
                    <div style={{ marginBottom: '16px' }}>
                      <div
                        style={{
                          height: '8px',
                          width: '100%',
                          borderRadius: '999px',
                          background: 'var(--color-bg)',
                          overflow: 'hidden'
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${Math.round((unlockedTrophies.length / Math.max(1, allTrophies.length)) * 100)}%`,
                            borderRadius: '999px',
                            background: 'linear-gradient(90deg, var(--color-primary), var(--color-pink))',
                            transition: 'width 0.6s ease'
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '4px', fontWeight: 600 }}>
                        <span>Progress: {Math.round((unlockedTrophies.length / Math.max(1, allTrophies.length)) * 100)}%</span>
                        <span>{allTrophies.length - unlockedTrophies.length} remaining</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setShowTrophyRoom(true)}
                    icon={<Trophy size={14} />}
                    style={{ borderRadius: 'var(--radius-full)', width: '100%', justifyContent: 'center' }}
                  >
                    Open Trophy Room
                  </Button>
                </div>
              </div>

              {/* Recent Activity Stream */}
              <div
                className="card"
                style={{
                  padding: '20px',
                  borderRadius: 'var(--radius-2xl)',
                  background: 'var(--color-surface)',
                  border: '1.5px solid var(--color-border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                    Recent Creator Activity
                  </div>
                  <button
                    onClick={() => navigateTo('activity')}
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 700, padding: '2px 8px' }}
                  >
                    View All â†’
                  </button>
                </div>

                {recentActivities.length === 0 ? (
                  <div style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '12px' }}>
                    No recent activity recorded yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {recentActivities.map(event => (
                      <div
                        key={event.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-lg)',
                          background: 'var(--color-bg)',
                          border: '1px solid var(--color-border)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '1.1rem' }}>
                            {event.type === 'complete' ? 'âœ…' : event.type === 'accept' ? 'ðŸŽ¯' : event.type === 'create' ? 'ðŸš€' : 'âš¡'}
                          </span>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                              {event.title || event.challengeTitle || event.description || 'Orbit Activity'}
                            </div>
                            <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                              {event.type.toUpperCase()} â€¢ {formatRelativeTime(event.timestamp)}
                            </div>
                          </div>
                        </div>

                        {(event.rewardXp || event.xpReward) ? (
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              background: 'var(--color-primary-bg)',
                              color: 'var(--color-primary)',
                              fontSize: '11px',
                              fontWeight: 800
                            }}
                          >
                            +{event.rewardXp || event.xpReward} XP
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* TAB 4: APP & ACCOUNT */}
        {activeTab === 'account' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="anim-slide-in">
            {/* PWA Mobile / Desktop App Card */}
            <div
              className="card"
              style={{
                padding: '20px 24px',
                borderRadius: 'var(--radius-2xl)',
                background: 'var(--color-surface)',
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
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--color-primary-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-primary)'
                  }}
                >
                  <Smartphone size={24} />
                </div>
                <div>
                  <div style={{ fontWeight: 900, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>SocialOP Progressive Web App</span>
                    <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontSize: '10px', fontWeight: 800 }}>
                      {isInstalled ? 'Installed âœ“' : 'Installable'}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    {isInstalled
                      ? 'Installed as a standalone native-feeling app on this device.'
                      : 'Add to home screen for fullscreen immersion, fast offline caching & instant access.'}
                  </div>
                </div>
              </div>

              <Button
                variant={isInstalled ? 'secondary' : 'primary'}
                size="sm"
                onClick={handleInstallClick}
                icon={isInstalled ? <Check size={14} /> : <Download size={14} />}
                style={{ fontSize: '11px', padding: '6px 14px' }}
              >
                {isInstalled ? 'Installed' : 'Install App'}
              </Button>
            </div>

            {/* Quick Account Switcher & Reset */}
            <div
              style={{
                padding: '20px 24px',
                borderRadius: 'var(--radius-2xl)',
                border: '1.5px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '14px'
              }}
            >
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  {isGuest ? 'Guest Session' : `Signed in as @${user.username}`}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  {isGuest ? 'Create an account to save your progress and badges across devices' : 'Manage your account and stored data'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {isGuest ? (
                  <Button variant="primary" size="sm" onClick={() => requireAuth('profile')} icon={<LogIn size={14} />}>
                    Sign In / Register
                  </Button>
                ) : (
                  <>
                    <Button variant="secondary" size="sm" onClick={() => requireAuth('profile')} icon={<KeyRound size={14} />}>
                      Switch Account
                    </Button>
                    <Button variant="ghost" size="sm" onClick={logout} icon={<LogOut size={14} />}>
                      Sign Out
                    </Button>
                  </>
                )}

                <Button variant="danger" size="sm" onClick={handleResetData} icon={<RotateCcw size={14} />}>
                  Reset All Data
                </Button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* =================================================================== */}
      {/* 4. MODALS & SUB-COMPONENTS */}
      {/* =================================================================== */}
      <AchievementDetailModal
        achievement={selectedAchievement}
        isOpen={!!selectedAchievement}
        onClose={() => setSelectedAchievement(null)}
      />

      {/* Add Login Method Modal */}
      <Modal
        isOpen={showAddLoginModal}
        onClose={() => setShowAddLoginModal(false)}
        labelledBy="add-login-method-modal-title"
        contentStyle={{ maxWidth: '420px' }}
      >
            <h3 id="add-login-method-modal-title" className="text-h2" style={{ marginBottom: 'var(--space-4)' }}>Add Login Method</h3>

            <form onSubmit={handleAddLoginSubmit}>
              <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
                <label className="input-label">Provider</label>
                <select
                  value={newLoginProvider}
                  onChange={e => setNewLoginProvider(e.target.value as AuthProvider)}
                  className="input-field"
                  style={{ cursor: 'pointer' }}
                >
                  <option value="apple">Apple</option>
                  <option value="google">Google</option>
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                  <option value="x">X</option>
                  <option value="email">Email</option>
                </select>
              </div>

              <div className="input-group" style={{ marginBottom: 'var(--space-5)' }}>
                <label className="input-label">Account or Email</label>
                <input
                  type="text"
                  value={newLoginIdentifier}
                  onChange={e => setNewLoginIdentifier(e.target.value)}
                  placeholder="Email or username"
                  className="input-field"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <Button type="button" variant="ghost" fullWidth onClick={() => setShowAddLoginModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" fullWidth disabled={!newLoginIdentifier.trim()}>
                  Save Login Method
                </Button>
              </div>
            </form>
      </Modal>

      {/* Cosmic Trophy Room 3D Chamber Modal */}
      <TrophyRoomModal
        isOpen={showTrophyRoom}
        onClose={() => {
          setShowTrophyRoom(false);
          setSelectedTrophyId(undefined);
        }}
        initialTrophyId={selectedTrophyId}
      />

      {/* Challenger Persona Selector Modal */}
      <PersonaSelectorModal
        isOpen={showPersonaModal}
        onClose={() => setShowPersonaModal(false)}
        currentAvatarUrl={user.avatar}
        onSelect={handleSelectPersona}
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
    </>
  );
};
