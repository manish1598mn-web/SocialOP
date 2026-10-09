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
  LogIn,
  Sun,
  Moon
} from 'lucide-react';
import { OrbitLogo } from '../common/OrbitLogo';
import { HowItWorksModal } from '../common/HowItWorksModal';
import { useToast } from '../../context/ToastContext';
import type { AppView, ChallengeCategory } from '../../types';
import { CATEGORY_FILTERS } from '../../utils/challengeCategories';
import { sounds } from '../../utils/soundEffects';
import { useTheme } from '../../hooks/useTheme';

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
  const { isDark, toggleTheme } = useTheme();

  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const handleToggleTheme = () => {
    sounds.playPop();
    const nextTheme = toggleTheme();
    showToast(
      nextTheme === 'light'
        ? '☀️ Original Orbit Light mode activated'
        : '🌌 Deep Space Dark atmosphere activated',
      'info'
    );
  };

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
      // No badge. It used to carry the unread-notification count — and the word "LIVE"
      // when there were none — on a row that navigates to the Activity view, which lists
      // mission history and the community pulse and shows no notifications at all (§10).
      // The unread count lives on the header's bell, which is visible at this width.
      sublabel: 'Your mission history, community pulse & reactions',
      icon: <Bell size={18} />,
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
          background: 'var(--bg-surface-elevated, #161d2f)',
          borderRight: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
          boxShadow: '0 0 40px rgba(0, 0, 0, 0.65)',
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
            borderBottom: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            background: 'var(--bg-surface-glass, rgba(22, 29, 47, 0.92))',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            zIndex: 10
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <OrbitLogo onClick={() => { navigateTo('home'); onClose(); }} size={28} textSize="1.1rem" />
          </div>

          <button
            onClick={onClose}
            className="btn-icon btn-ghost"
            style={{
              width: '40px',
              height: '40px',
              minWidth: '40px',
              minHeight: '40px',
              borderRadius: '50%',
              color: 'var(--text-secondary, #94a3b8)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* User Card / Orbiter Status */}
        <div
          style={{
            padding: '16px 18px',
            borderBottom: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
            background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.12) 0%, rgba(255, 77, 141, 0.08) 100%)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'var(--color-orbit-gradient)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  boxShadow: '0 2px 10px rgba(109, 61, 245, 0.35)',
                  border: '1.5px solid rgba(255, 255, 255, 0.15)'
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
                <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--text-primary, #f8fafc)' }}>
                  {user.displayName}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted, #64748b)' }}>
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
                backgroundColor: 'rgba(255, 138, 61, 0.14)',
                color: 'var(--accent-orange, #ff7a00)',
                fontWeight: 800,
                fontSize: '11px',
                border: '1px solid rgba(255, 138, 61, 0.25)'
              }}
            >
              <Flame size={13} fill="var(--accent-orange, #ff7a00)" />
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
              borderTop: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
              fontSize: '11px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary, #94a3b8)' }}>
              <Sparkles size={12} color="var(--accent-purple, #6d3df5)" />
              <span>Level <strong>{user.level || 1}</strong></span>
            </div>
            <div style={{ color: 'var(--text-muted, #64748b)' }}>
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
              color: 'var(--text-muted, #64748b)',
              padding: '4px 8px 8px',
              textTransform: 'uppercase'
            }}
          >
            Full Features Menu
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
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
                    padding: '11px 13px',
                    minHeight: '48px',
                    borderRadius: 'var(--radius-lg, 16px)',
                    backgroundColor: isActive ? 'rgba(109, 61, 245, 0.16)' : 'rgba(255, 255, 255, 0.02)',
                    border: isActive ? '1px solid var(--accent-purple, #6d3df5)' : '1px solid var(--border-subtle, rgba(255, 255, 255, 0.06))',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: 'var(--radius-md, 10px)',
                        backgroundColor: isActive ? 'var(--accent-purple, #6d3df5)' : 'rgba(255, 255, 255, 0.06)',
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
                          color: isActive ? 'var(--accent-purple, #6d3df5)' : 'var(--text-primary, #f8fafc)'
                        }}
                      >
                        {feat.label}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted, #64748b)' }}>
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
                          backgroundColor: isActive ? 'var(--accent-purple, #6d3df5)' : 'rgba(255, 255, 255, 0.07)',
                          color: isActive ? '#FFFFFF' : 'var(--text-secondary, #94a3b8)',
                          border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))'
                        }}
                      >
                        {feat.badge}
                      </span>
                    )}
                    <ChevronRight size={14} color="var(--text-muted, #64748b)" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section: Challenge Categories */}
        <div style={{ padding: '8px 14px', borderTop: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))' }}>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: 'var(--text-muted, #64748b)',
              padding: '4px 8px 8px',
              textTransform: 'uppercase'
            }}
          >
            Explore Categories
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            {CATEGORY_FILTERS.map(cat => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    minHeight: '44px',
                    padding: '9px 11px',
                    borderRadius: 'var(--radius-md, 10px)',
                    backgroundColor: isSelected ? 'rgba(109, 61, 245, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected ? '1.5px solid var(--accent-purple, #6d3df5)' : '1px solid var(--border-subtle, rgba(255, 255, 255, 0.07))',
                    color: isSelected ? 'var(--accent-purple, #6d3df5)' : 'var(--text-secondary, #94a3b8)',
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
        <div style={{ padding: '12px 14px', marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-space-deep)' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <button
              onClick={() => setShowHowItWorks(true)}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                minHeight: '44px',
                padding: '8px 10px',
                borderRadius: 'var(--radius-md, 10px)',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <HelpCircle size={14} color="var(--accent-purple, #6d3df5)" />
              <span>How It Works</span>
            </button>

            <button
              type="button"
              id="mobile-drawer-theme-toggle"
              onClick={handleToggleTheme}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                minHeight: '44px',
                padding: '8px 10px',
                borderRadius: 'var(--radius-md, 10px)',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title={isDark ? 'Switch to Original Light Mode' : 'Switch to Deep Space Dark Mode'}
              aria-label={isDark ? 'Switch to Original Light Mode' : 'Switch to Deep Space Dark Mode'}
            >
              {isDark ? (
                <>
                  <Sun size={14} color="var(--accent-gold, #ffb800)" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon size={14} color="var(--accent-purple, #6d3df5)" />
                  <span>Dark Mode</span>
                </>
              )}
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
                minHeight: '46px',
                padding: '10px',
                borderRadius: 'var(--radius-lg, 14px)',
                background: 'linear-gradient(135deg, var(--accent-purple, #6d3df5) 0%, var(--accent-magenta, #ff4d8d) 100%)',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                boxShadow: '0 4px 18px rgba(109, 61, 245, 0.35)'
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
                minHeight: '44px',
                padding: '8px',
                borderRadius: 'var(--radius-md, 10px)',
                backgroundColor: 'rgba(239, 68, 68, 0.06)',
                color: 'var(--accent-red, #ef4444)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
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
