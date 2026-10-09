import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Bell,
  HelpCircle,
  LogIn,
  ChevronDown,
  User as UserIcon,
  Target,
  LogOut,
  RotateCcw,
  Sparkles,
  MoreVertical,
  BarChart2,
  Search,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { Button } from '../common/Button';
import { OrbitLogo } from '../common/OrbitLogo';
import { HowItWorksModal } from '../common/HowItWorksModal';
import { NotificationDrawer } from '../notifications/NotificationDrawer';
import { MobileFeaturesDrawer } from './MobileFeaturesDrawer';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { challengeService } from '../../services/challengeService';
import { useChallengeDataVersion } from '../../hooks/useChallengeDataVersion';
import { useToast } from '../../context/ToastContext';
import { getCategoryColor } from '../../utils/colors';
import { sounds } from '../../utils/soundEffects';
import { useTheme } from '../../hooks/useTheme';

export const Header: React.FC = () => {
  const {
    user,
    isGuest,
    navigateTo,
    requireAuth,
    logout,
    refreshData,
    setSelectedCategory
  } = useApp();
  const { showToast } = useToast();
  const { isDark, toggleTheme } = useTheme();

  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);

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


  // Universal Search State (Phase 9)
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered search results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { challenges: [], categories: [], creators: [] };

    const all = challengeService.getAllChallenges();
    const challenges = all
      .filter(c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
      .slice(0, 4);

    const categories = ['creative', 'fun', 'social', 'fitness', 'wildcard']
      .filter(cat => cat.includes(q));

    const creators = Array.from(new Set(all.map(c => c.creatorHandle).filter(Boolean)))
      .filter(h => (h as string).toLowerCase().includes(q))
      .slice(0, 3) as string[];

    return { challenges, categories, creators };
  }, [searchQuery]);

  const hasResults =
    searchResults.challenges.length > 0 ||
    searchResults.categories.length > 0 ||
    searchResults.creators.length > 0;

  // The badge is a value this component *draws*, so reading the count is not enough — the
  // read has to be paired with a subscription, or a notification written by a path that
  // never calls `refreshData()` leaves the bell showing a stale number (§10).
  useChallengeDataVersion();
  const unreadNotifCount = challengeService.getUnreadNotificationCount();

  const handleResetData = () => {
    setProfileDropdownOpen(false);
    setShowResetDialog(true);
  };

  const handleConfirmReset = () => {
    challengeService.resetAllData();
    refreshData();
    showToast('All data has been reset.', 'info');
    setShowResetDialog(false);
    navigateTo('home');
  };

  return (
    <>
      <header
        className="glass-panel"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 'var(--z-sticky)',
          height: 'var(--header-height-desktop)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--bg-surface-glass)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)'
        }}
      >
        <div
          style={{
            width: '100%',
            padding: '0 var(--space-4)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--space-4)'
          }}
        >
          {/* Desktop Brand: sits directly above the sidebar so the header and
              sidebar read as one merged L-shaped chrome. Width matches the
              sidebar. Shows the name and its full form. */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="desktop-brand"
            aria-label="SocialOP — Social Orbit Platform, go to home"
          >
            <OrbitLogo size={34} showText={false} />
            <span className="desktop-brand-text">
              <span className="desktop-brand-name">SocialOP</span>
              <span className="desktop-brand-full">Social Orbit Platform</span>
            </span>
          </button>

          {/* Mobile / Tablet Left: 3-dot Option + Logo */}
          <div className="mobile-header-left" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={() => setShowMobileDrawer(true)}
              className="btn-icon btn-ghost mobile-3dots-btn"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-text-primary)'
              }}
              title="All Features Menu"
              aria-label="Open mobile features menu"
            >
              <MoreVertical size={20} />
            </button>
            <OrbitLogo onClick={() => navigateTo('home')} size={30} textSize="1.15rem" />
          </div>

          {/* Universal Search Bar (Phase 9) */}
          <div
            ref={searchContainerRef}
            className="desktop-header-search"
            style={{
              position: 'relative',
              flex: '1',
              maxWidth: '440px',
              margin: '0 var(--space-4)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                background: 'var(--bg-surface-elevated)',
                border: isSearchOpen ? '1.5px solid var(--accent-purple)' : '1px solid var(--border-subtle)',
                boxShadow: isSearchOpen ? '0 0 16px rgba(109, 61, 245, 0.2)' : 'none',
                borderRadius: 'var(--radius-full)',
                padding: '7px 14px',
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
            >
              <Search size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search challenges, categories, creators..."
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-xs)',
                  width: '100%'
                }}
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              ) : (
                <kbd
                  style={{
                    fontSize: '10px',
                    padding: '2px 5px',
                    borderRadius: '4px',
                    background: 'var(--bg-surface-glass)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-muted)',
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)',
                    flexShrink: 0
                  }}
                >
                  Ctrl K
                </kbd>
              )}
            </div>

            {/* Autocomplete Dropdown */}
            {isSearchOpen && searchQuery.trim().length > 0 && (
              <div
                className="anim-slide-in"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  left: 0,
                  right: 0,
                  background: 'var(--bg-surface-elevated)',
                  border: '1.5px solid var(--border-glow)',
                  borderRadius: 'var(--radius-xl)',
                  boxShadow: 'var(--shadow-xl)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  padding: '8px',
                  zIndex: 'var(--z-modal)',
                  maxHeight: '380px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                {!hasResults ? (
                  <div style={{ padding: '12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                    No orbital missions found for "{searchQuery}"
                  </div>
                ) : (
                  <>
                    {/* Category matches */}
                    {searchResults.categories.length > 0 && (
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', padding: '4px 8px', letterSpacing: '0.05em' }}>
                          CATEGORIES
                        </div>
                        <div style={{ display: 'flex', gap: '6px', padding: '2px 8px 8px', flexWrap: 'wrap' }}>
                          {searchResults.categories.map(cat => (
                            <button
                              key={cat}
                              onClick={() => {
                                setSelectedCategory(cat as any);
                                navigateTo('discovery');
                                setIsSearchOpen(false);
                                setSearchQuery('');
                              }}
                              style={{
                                padding: '3px 10px',
                                borderRadius: 'var(--radius-full)',
                                background: 'var(--bg-surface-glass)',
                                border: `1px solid ${getCategoryColor(cat as any).border}`,
                                color: getCategoryColor(cat as any).color,
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              #{cat}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Challenge matches */}
                    {searchResults.challenges.length > 0 && (
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', padding: '4px 8px', letterSpacing: '0.05em' }}>
                          CHALLENGES
                        </div>
                        {searchResults.challenges.map(c => (
                          <div
                            key={c.id}
                            onClick={() => {
                              navigateTo('challenge-detail', c.id);
                              setIsSearchOpen(false);
                              setSearchQuery('');
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '8px 10px',
                              borderRadius: 'var(--radius-md)',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.backgroundColor = 'var(--bg-surface-glass-hover)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                              <span
                                style={{
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: '50%',
                                  backgroundColor: getCategoryColor(c.category).color,
                                  flexShrink: 0
                                }}
                              />
                              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {c.title}
                              </span>
                            </div>
                            <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--accent-gold)', marginLeft: '8px', flexShrink: 0 }}>
                              {c.difficulty === 'hard' ? '+150 XP' : c.difficulty === 'medium' ? '+100 XP' : '+50 XP'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Section: Notification, How It Works, Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexShrink: 0, marginLeft: 'auto' }}>

            {/* How It Works Trigger */}
            <button
              onClick={() => setShowHowItWorks(true)}
              className="btn btn-ghost btn-sm desktop-how-it-works-btn"
              style={{
                borderRadius: 'var(--radius-full)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                padding: '6px 12px'
              }}
            >
              <HelpCircle size={15} color="var(--color-primary)" />
              <span>How It Works</span>
            </button>

            {/* Quick Theme Switcher (Deep Space Dark / Original Orbit Light) */}
            <button
              type="button"
              id="header-theme-toggle"
              onClick={handleToggleTheme}
              className="btn-icon btn-ghost theme-toggle-btn"
              style={{
                position: 'relative',
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isDark ? 'var(--accent-gold, #ffb800)' : 'var(--color-primary, #6d3df5)',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
              title={isDark ? 'Switch to Original Light Mode' : 'Switch to Deep Space Dark Mode'}
              aria-label={isDark ? 'Switch to Original Light Mode' : 'Switch to Deep Space Dark Mode'}
            >
              {isDark ? (
                <Sun size={18} className="anim-pop-in" />
              ) : (
                <Moon size={18} className="anim-pop-in" />
              )}
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setShowNotifications(true)}
              className="btn-icon btn-ghost"
              style={{ position: 'relative', width: '38px', height: '38px', borderRadius: '50%' }}
              title="Notifications"
            >
              <Bell size={18} />
              {unreadNotifCount > 0 && (
                <span
                  className="anim-badge-pulse"
                  style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    backgroundColor: 'var(--color-danger)',
                    color: 'white',
                    fontSize: '9px',
                    fontWeight: 800,
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid white',
                    boxShadow: '0 0 10px rgba(255, 75, 75, 0.65)'
                  }}
                >
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown / Sign In */}
            {isGuest ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => requireAuth()}
                icon={<LogIn size={15} />}
                style={{ borderRadius: 'var(--radius-full)', padding: '6px 16px', fontSize: 'var(--text-xs)' }}
              >
                Sign In
              </Button>
            ) : (
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(prev => !prev)}
                  aria-expanded={profileDropdownOpen}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '4px 8px 4px 4px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: profileDropdownOpen ? 'var(--color-primary-bg)' : 'var(--color-bg)',
                    border: `1.5px solid ${profileDropdownOpen ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      objectFit: 'cover'
                    }}
                  />
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                    {user.displayName}
                  </span>
                  <ChevronDown size={14} color="var(--color-text-muted)" />
                </button>

                {/* Profile Popup Menu */}
                {profileDropdownOpen && (
                  <div
                    className="card anim-slide-in"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: '240px',
                      padding: '8px',
                      borderRadius: 'var(--radius-xl)',
                      backgroundColor: 'var(--color-surface)',
                      border: '1.5px solid var(--color-border)',
                      boxShadow: 'var(--shadow-xl)',
                      zIndex: 'var(--z-modal)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    {/* User Header */}
                    <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--color-border)', marginBottom: '4px' }}>
                      <div style={{ fontWeight: 800, fontSize: 'var(--text-xs)', color: 'var(--color-text-primary)' }}>
                        {user.displayName}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                        @{user.username} • Level {user.level} (⭐ {user.xp} XP)
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        navigateTo('profile');
                        setProfileDropdownOpen(false);
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', fontSize: 'var(--text-xs)', gap: '8px', padding: '8px 10px' }}
                    >
                      <UserIcon size={15} />
                      <span>View Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        navigateTo('my-challenges');
                        setProfileDropdownOpen(false);
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', fontSize: 'var(--text-xs)', gap: '8px', padding: '8px 10px' }}
                    >
                      <Target size={15} />
                      <span>My Orbit</span>
                    </button>

                    <button
                      onClick={() => {
                        navigateTo('creator-dashboard');
                        setProfileDropdownOpen(false);
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', fontSize: 'var(--text-xs)', gap: '8px', padding: '8px 10px' }}
                    >
                      <BarChart2 size={15} />
                      <span>Creator Lab</span>
                    </button>

                    <button
                      onClick={() => {
                        navigateTo('auth');
                        setProfileDropdownOpen(false);
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', fontSize: 'var(--text-xs)', gap: '8px', padding: '8px 10px' }}
                    >
                      <Sparkles size={15} />
                      <span>Switch Account</span>
                    </button>

                    <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: '4px 0' }} />

                    <button
                      onClick={handleResetData}
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', fontSize: 'var(--text-xs)', gap: '8px', padding: '8px 10px', color: 'var(--color-text-muted)' }}
                    >
                      <RotateCcw size={15} />
                      <span>Reset All Data</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', fontSize: 'var(--text-xs)', gap: '8px', padding: '8px 10px', color: 'var(--color-danger)' }}
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <style>{`
          /* Desktop brand is hidden by default (mobile shows the compact
             left group instead). */
          .desktop-brand {
            display: none;
          }
          @media (min-width: 768px) {
            .mobile-header-left {
              display: none !important;
            }
            .desktop-brand {
              display: flex;
              align-items: center;
              gap: 10px;
              flex-shrink: 0;
              /* Occupy the same column as the sidebar so the brand sits
                 directly above it, merging header + sidebar into one chrome.
                 The sidebar has space-3 side padding; matching that keeps the
                 brand's icon left-aligned with the nav items below it. */
              width: var(--sidebar-width);
              padding: 4px var(--space-3);
              margin-left: calc(-1 * var(--space-4) + var(--space-3));
              border-radius: var(--radius-md);
              background: transparent;
              border: none;
              cursor: pointer;
              text-align: left;
              transition: background 0.15s ease;
            }
            .desktop-brand:hover {
              background: var(--color-bg);
            }
            .desktop-brand-text {
              display: flex;
              flex-direction: column;
              line-height: 1.1;
              min-width: 0;
            }
            .desktop-brand-name {
              font-size: 1.15rem;
              font-weight: 800;
              letter-spacing: -0.035em;
              background: linear-gradient(135deg, var(--color-primary) 0%, #3B1CB8 100%);
              -webkit-background-clip: text;
              background-clip: text;
              -webkit-text-fill-color: transparent;
            }
            .desktop-brand-full {
              font-size: 10px;
              font-weight: 600;
              letter-spacing: 0.02em;
              color: var(--color-text-muted);
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
          @media (max-width: 768px) {
            .desktop-how-it-works-btn {
              display: none !important;
            }
          }
        `}</style>
      </header>

      {/* Global Modals */}

      <HowItWorksModal
        isOpen={showHowItWorks}
        onClose={() => setShowHowItWorks(false)}
        onStart={() => navigateTo('home')}
      />

      <NotificationDrawer
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      {/* Mobile 3-dot Full Features Drawer */}
      <MobileFeaturesDrawer
        isOpen={showMobileDrawer}
        onClose={() => setShowMobileDrawer(false)}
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
