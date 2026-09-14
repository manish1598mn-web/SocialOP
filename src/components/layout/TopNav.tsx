import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, HelpCircle, LogIn, Bell } from 'lucide-react';
import { Button } from '../common/Button';
import { OrbitLogo } from '../common/OrbitLogo';
import { HowItWorksModal } from '../common/HowItWorksModal';
import { NotificationDrawer } from '../notifications/NotificationDrawer';
import { challengeService } from '../../services/challengeService';

export const TopNav: React.FC = () => {
  const { user, isGuest, currentView, navigateTo, activeChallenge, requireAuth } = useApp();
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadNotifCount = challengeService.getUnreadNotificationCount();

  return (
    <>
      <header
        className="glass-panel"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 'var(--z-sticky)',
          height: 'var(--header-height-desktop)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 'var(--max-content-width)',
            margin: '0 auto',
            padding: '0 var(--space-4)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          {/* Logo & Brand */}
          <OrbitLogo onClick={() => navigateTo('home')} size={38} textSize="1.4rem" />

          {/* Desktop Nav Links */}
          <nav
            className="desktop-nav-links"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-1)'
            }}
          >
            <button
              onClick={() => navigateTo('home')}
              className={`btn btn-sm ${currentView === 'home' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              Home
            </button>

            <button
              onClick={() => navigateTo('discovery')}
              className={`btn btn-sm ${currentView === 'discovery' || currentView === 'trending' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              Discover
            </button>

            <button
              onClick={() => navigateTo('showcase')}
              className={`btn btn-sm ${currentView === 'showcase' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', gap: '4px' }}
            >
              <span>📸</span> Showcase
            </button>

            {activeChallenge && (
              <button
                onClick={() => navigateTo('active')}
                className={`btn btn-sm ${currentView === 'active' || currentView === 'verify' ? 'btn-primary' : 'btn-ghost'}`}
                style={{
                  borderRadius: 'var(--radius-full)',
                  color: currentView !== 'active' ? 'var(--color-primary)' : undefined,
                  fontWeight: 800
                }}
              >
                Active Mission 🔥
              </button>
            )}

            <button
              onClick={() => navigateTo('my-challenges')}
              className={`btn btn-sm ${currentView === 'my-challenges' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              My Challenges
            </button>

            <button
              onClick={() => navigateTo('activity')}
              className={`btn btn-sm ${currentView === 'activity' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              Activity
            </button>
          </nav>

          {/* Right Section: Notification Bell, How it Works, Stats & Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            {/* Notification Bell Button */}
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

            {/* How It Works Button */}
            <button
              onClick={() => setShowHowItWorks(true)}
              className="btn btn-ghost btn-sm"
              style={{
                borderRadius: 'var(--radius-full)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: 'var(--text-xs)',
                fontWeight: 700
              }}
            >
              <HelpCircle size={15} color="var(--color-primary)" />
              <span>How It Works</span>
            </button>

            {/* If Guest: Sign In Button */}
            {isGuest ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => requireAuth()}
                icon={<LogIn size={15} />}
                style={{ borderRadius: 'var(--radius-full)' }}
              >
                Sign In
              </Button>
            ) : (
              <>
                {/* Streak & XP Pill (Desktop) */}
                <div className="desktop-stats-pills" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--color-orange-bg)',
                      border: '1px solid rgba(255, 138, 61, 0.25)',
                      color: 'var(--color-orange)',
                      fontWeight: 700,
                      fontSize: 'var(--text-xs)'
                    }}
                  >
                    <span>🔥</span>
                    <span>{user.streakDays}d</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--color-primary-bg)',
                      border: '1px solid rgba(108, 61, 245, 0.25)',
                      color: 'var(--color-primary)',
                      fontWeight: 700,
                      fontSize: 'var(--text-xs)'
                    }}
                  >
                    <span>⭐</span>
                    <span>{user.xp} XP</span>
                  </div>
                </div>

                {/* Create Action (Desktop) */}
                <div className="desktop-create-btn">
                  <Button
                    variant="accent-pink"
                    size="sm"
                    onClick={() => navigateTo('create')}
                    icon={<Plus size={16} strokeWidth={3} />}
                    style={{ borderRadius: 'var(--radius-full)' }}
                  >
                    Create
                  </Button>
                </div>

                {/* User Profile Avatar */}
                <div
                  onClick={() => navigateTo('profile')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '3px',
                    borderRadius: 'var(--radius-full)',
                    cursor: 'pointer',
                    border: currentView === 'profile' ? '2px solid var(--color-primary)' : '2px solid transparent',
                    transition: 'all 0.15s ease'
                  }}
                  title="View profile"
                >
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      objectFit: 'cover'
                    }}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        <style>{`
          @media (max-width: 768px) {
            .desktop-nav-links {
              display: none !important;
            }
            .desktop-create-btn {
              display: none !important;
            }
            .desktop-stats-pills {
              display: none !important;
            }
          }
        `}</style>
      </header>

      <HowItWorksModal
        isOpen={showHowItWorks}
        onClose={() => setShowHowItWorks(false)}
        onStart={() => navigateTo('home')}
      />

      <NotificationDrawer
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </>
  );
};
