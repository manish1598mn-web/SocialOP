import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  Trophy, 
  Target, 
  BarChart2, 
  Bell, 
  Settings, 
  HelpCircle, 
  Flame, 
  Sparkles, 
  ChevronRight, 
  LogOut, 
  LogIn
} from 'lucide-react';
import { OrbitLogo } from '../common/OrbitLogo';
import { HowItWorksModal } from '../common/HowItWorksModal';
import { challengeService } from '../../services/challengeService';
import { useToast } from '../../context/ToastContext';
import type { AppView, ChallengeCategory } from '../../types';

interface MobileFeaturesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FeatureItem {
  view: AppView;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  badge?: string;
  color: string;
}

const CATEGORIES: { id: ChallengeCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all', label: 'All', emoji: '✦' },
  { id: 'fun', label: 'Fun', emoji: '😂' },
  { id: 'social', label: 'Social', emoji: '🌟' },
  { id: 'friends', label: 'Friends', emoji: '👥' },
  { id: 'conversation', label: 'Banter', emoji: '💬' },
  { id: 'photo', label: 'Photo', emoji: '📸' },
  { id: 'video', label: 'Video', emoji: '🎥' },
  { id: 'creative', label: 'Creative', emoji: '✨' },
  { id: 'random', label: 'Random', emoji: '🎲' }
];

export const MobileFeaturesDrawer: React.FC<MobileFeaturesDrawerProps> = ({
  isOpen,
  onClose
}) => {
  const {
    currentView,
    navigateTo,
    user,
    isGuest,
    selectedCategory,
    setSelectedCategory,
    requireAuth,
    logout
  } = useApp();
  const { showToast } = useToast();

  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const unreadNotifCount = challengeService.getUnreadNotificationCount();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Features that are hidden on mobile because BottomNav only has 5 items
  const HIDDEN_DESKTOP_FEATURES: FeatureItem[] = [
    {
      view: 'leaderboard',
      label: 'Leaderboard',
      sublabel: 'Top Orbiters, XP rankings & hall of fame',
      icon: <Trophy size={18} />,
      badge: 'RANKINGS',
      color: '#FFB800'
    },
    {
      view: 'my-challenges',
      label: 'My Orbit',
      sublabel: 'Active missions, progress & history',
      icon: <Target size={18} />,
      badge: 'MISSIONS',
      color: 'var(--color-primary)'
    },
    {
      view: 'creator-dashboard',
      label: 'Creator Lab',
      sublabel: 'Challenge metrics, submissions & analytics',
      icon: <BarChart2 size={18} />,
      badge: 'ANALYTICS',
      color: 'var(--color-pink)'
    },
    {
      view: 'activity',
      label: 'Activity Radar',
      sublabel: 'Live notifications, cheer reactions & pulses',
      icon: <Bell size={18} />,
      badge: unreadNotifCount > 0 ? `${unreadNotifCount} NEW` : 'LIVE',
      color: '#00F0FF'
    },
    {
      view: 'settings',
      label: 'Settings',
      sublabel: 'Audio, stealth mode, privacy & export',
      icon: <Settings size={18} />,
      color: 'var(--color-text-secondary)'
    }
  ];

  const handleNavClick = (view: AppView) => {
    navigateTo(view);
    onClose();
  };

  const handleCategoryClick = (catId: ChallengeCategory | 'all') => {
    setSelectedCategory(catId);
    if (currentView !== 'home' && currentView !== 'discovery' && currentView !== 'trending') {
      navigateTo('home');
    }
    onClose();
    showToast(`Filtered by ${catId === 'all' ? 'All Orbits' : '#' + catId}`, 'info');
  };

  return (
    <>
      {/* Dark Blur Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(18, 17, 26, 0.65)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          zIndex: 9999,
          animation: 'fadeIn 0.2s ease-out'
        }}
      />

      {/* Drawer Container (Sliding in from left) */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '86%',
          maxWidth: '350px',
          backgroundColor: 'var(--color-surface)',
          boxShadow: '0 0 40px rgba(0, 0, 0, 0.35)',
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideFromLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '16px 18px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(8px)',
            zIndex: 10
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <OrbitLogo onClick={() => { navigateTo('home'); onClose(); }} size={28} textSize="1.1rem" />
          </div>

          <button
            onClick={onClose}
            className="btn-icon btn-ghost"
            style={{ width: '32px', height: '32px', borderRadius: '50%', color: 'var(--color-text-secondary)' }}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* User Card / Orbiter Status */}
        <div
          style={{
            padding: '16px 18px',
            borderBottom: '1px solid var(--color-border)',
            background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.05) 0%, rgba(255, 77, 141, 0.05) 100%)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'var(--color-orbit-gradient)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  boxShadow: '0 2px 8px rgba(109, 61, 245, 0.3)'
                }}
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  user.displayName.charAt(0).toUpperCase()
                )}
              </div>

              <div>
                <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--color-text-primary)' }}>
                  {user.displayName}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  @{user.username} {isGuest && '(Guest)'}
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(255, 138, 61, 0.12)',
                color: 'var(--color-orange)',
                fontWeight: 800,
                fontSize: '11px'
              }}
            >
              <Flame size={13} fill="var(--color-orange)" />
              <span>{user.streakDays || 1}d</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '12px',
              paddingTop: '10px',
              borderTop: '1px solid rgba(0, 0, 0, 0.05)',
              fontSize: '11px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-text-secondary)' }}>
              <Sparkles size={12} color="var(--color-primary)" />
              <span>Level <strong>{user.level || 1}</strong></span>
            </div>
            <div style={{ color: 'var(--color-text-muted)' }}>
              <strong>{user.xp?.toLocaleString() || 0}</strong> Social XP
            </div>
          </div>
        </div>


        {/* Section: Features Hidden on Mobile View */}
        <div style={{ padding: '10px 14px' }}>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: 'var(--color-text-muted)',
              padding: '4px 8px 8px',
              textTransform: 'uppercase'
            }}
          >
            Full Features Menu
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {HIDDEN_DESKTOP_FEATURES.map(feat => {
              const isActive = currentView === feat.view;
              return (
                <button
                  key={feat.view}
                  onClick={() => handleNavClick(feat.view)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: isActive ? 'var(--color-primary-bg)' : 'transparent',
                    border: isActive ? '1px solid var(--color-primary-light)' : '1px solid transparent',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: isActive ? '#FFFFFF' : feat.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {feat.icon}
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: isActive ? 800 : 700,
                          color: isActive ? 'var(--color-primary)' : 'var(--color-text-primary)'
                        }}
                      >
                        {feat.label}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                        {feat.sublabel}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {feat.badge && (
                      <span
                        style={{
                          fontSize: '9px',
                          fontWeight: 900,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-bg)',
                          color: isActive ? '#FFFFFF' : 'var(--color-text-secondary)',
                          border: '1px solid var(--color-border)'
                        }}
                      >
                        {feat.badge}
                      </span>
                    )}
                    <ChevronRight size={14} color="var(--color-text-muted)" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section: Challenge Categories */}
        <div style={{ padding: '8px 14px', borderTop: '1px solid var(--color-border)' }}>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: 'var(--color-text-muted)',
              padding: '4px 8px 8px',
              textTransform: 'uppercase'
            }}
          >
            Explore Categories
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            {CATEGORIES.map(cat => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: isSelected ? 'var(--color-primary-bg)' : 'var(--color-bg)',
                    border: isSelected ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                    color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    fontSize: '11px',
                    fontWeight: isSelected ? 800 : 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{ fontSize: '13px' }}>{cat.emoji}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section: Help & Community */}
        <div style={{ padding: '12px 14px', marginTop: 'auto', borderTop: '1px solid var(--color-border)', background: 'var(--color-bg)' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <button
              onClick={() => setShowHowItWorks(true)}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 10px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-secondary)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <HelpCircle size={14} color="var(--color-primary)" />
              <span>How It Works</span>
            </button>
          </div>

          {/* Auth Action */}
          {isGuest ? (
            <button
              onClick={() => {
                requireAuth();
                onClose();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <LogIn size={15} />
              <span>Enter SocialOP (Join / Login)</span>
            </button>
          ) : (
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'transparent',
                color: 'var(--color-danger)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                fontWeight: 700,
                fontSize: '11px',
                cursor: 'pointer'
              }}
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* How It Works Modal Triggered from Drawer */}
      <HowItWorksModal
        isOpen={showHowItWorks}
        onClose={() => setShowHowItWorks(false)}
        onStart={() => {
          setShowHowItWorks(false);
          onClose();
        }}
      />

      <style>{`
        @keyframes slideFromLeft {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </>
  );
};
