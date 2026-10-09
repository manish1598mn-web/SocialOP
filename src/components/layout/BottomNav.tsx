import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, Compass, Plus, User, Camera } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { currentView, navigateTo } = useApp();

  const navItems = [
    { view: 'home' as const, label: 'Home', icon: Home },
    { view: 'discovery' as const, label: 'Explore', icon: Compass },
    // Center create button is rendered separately
    { view: 'showcase' as const, label: 'Showcase', icon: Camera },
    { view: 'profile' as const, label: 'Profile', icon: User }
  ];

  return (
    <nav
      className="mobile-bottom-nav glass-panel"
      aria-label="Mobile Bottom Navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'calc(var(--bottom-nav-height, 64px) + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        borderTop: '1px solid var(--border-subtle)',
        zIndex: 'var(--z-sticky, 100)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingLeft: 'var(--space-2, 8px)',
        paddingRight: 'var(--space-2, 8px)',
        background: 'var(--bg-surface-glass, rgba(22, 29, 47, 0.85))',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.25)'
      }}
    >
      {/* Home */}
      {(() => {
        const item = navItems[0];
        const isActive = currentView === item.view;
        const Icon = item.icon;
        return (
          <button
            key={item.view}
            onClick={() => navigateTo(item.view)}
            className="bottom-nav-btn"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '52px',
              minHeight: '48px',
              padding: '6px 4px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: isActive ? 'var(--accent-purple, #6d3df5)' : 'var(--text-muted, #94a3b8)',
              fontSize: 'var(--text-xs, 11px)',
              fontWeight: isActive ? 700 : 500,
              transition: 'all 0.15s ease'
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={22} style={{ transform: isActive ? 'scale(1.08)' : 'scale(1)', transition: 'transform 0.15s ease' }} />
            <span style={{ marginTop: '2px', lineHeight: 1 }}>{item.label}</span>
            <div
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: isActive ? 'var(--accent-purple, #6d3df5)' : 'transparent',
                boxShadow: isActive ? '0 0 8px var(--accent-purple, #6d3df5)' : 'none',
                marginTop: '3px',
                transition: 'all 0.2s ease'
              }}
            />
          </button>
        );
      })()}

      {/* Explore */}
      {(() => {
        const item = navItems[1];
        const isActive = currentView === item.view;
        const Icon = item.icon;
        return (
          <button
            key={item.view}
            onClick={() => navigateTo(item.view)}
            className="bottom-nav-btn"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '52px',
              minHeight: '48px',
              padding: '6px 4px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: isActive ? 'var(--accent-purple, #6d3df5)' : 'var(--text-muted, #94a3b8)',
              fontSize: 'var(--text-xs, 11px)',
              fontWeight: isActive ? 700 : 500,
              transition: 'all 0.15s ease'
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={22} style={{ transform: isActive ? 'scale(1.08)' : 'scale(1)', transition: 'transform 0.15s ease' }} />
            <span style={{ marginTop: '2px', lineHeight: 1 }}>{item.label}</span>
            <div
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: isActive ? 'var(--accent-purple, #6d3df5)' : 'transparent',
                boxShadow: isActive ? '0 0 8px var(--accent-purple, #6d3df5)' : 'none',
                marginTop: '3px',
                transition: 'all 0.2s ease'
              }}
            />
          </button>
        );
      })()}

      {/* Prominent Center Create Button */}
      <div style={{ position: 'relative', top: '-14px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <button
          onClick={() => navigateTo('create')}
          className="bottom-nav-create-btn"
          style={{
            width: '56px',
            height: '56px',
            minWidth: '56px',
            minHeight: '56px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-purple, #6d3df5) 0%, var(--accent-magenta, #ff4d8d) 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(109, 61, 245, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.18) inset',
            border: '3px solid var(--bg-surface-elevated, #161d2f)',
            cursor: 'pointer',
            transition: 'transform 0.15s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.15s ease'
          }}
          aria-label="Launch Challenge"
        >
          <Plus size={28} strokeWidth={2.8} />
        </button>
      </div>

      {/* Showcase */}
      {(() => {
        const item = navItems[2];
        const isActive = currentView === item.view;
        const Icon = item.icon;
        return (
          <button
            key={item.view}
            onClick={() => navigateTo(item.view)}
            className="bottom-nav-btn"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '52px',
              minHeight: '48px',
              padding: '6px 4px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: isActive ? 'var(--accent-purple, #6d3df5)' : 'var(--text-muted, #94a3b8)',
              fontSize: 'var(--text-xs, 11px)',
              fontWeight: isActive ? 700 : 500,
              transition: 'all 0.15s ease'
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={22} style={{ transform: isActive ? 'scale(1.08)' : 'scale(1)', transition: 'transform 0.15s ease' }} />
            <span style={{ marginTop: '2px', lineHeight: 1 }}>{item.label}</span>
            <div
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: isActive ? 'var(--accent-purple, #6d3df5)' : 'transparent',
                boxShadow: isActive ? '0 0 8px var(--accent-purple, #6d3df5)' : 'none',
                marginTop: '3px',
                transition: 'all 0.2s ease'
              }}
            />
          </button>
        );
      })()}

      {/* Profile */}
      {(() => {
        const item = navItems[3];
        const isActive = currentView === item.view;
        const Icon = item.icon;
        return (
          <button
            key={item.view}
            onClick={() => navigateTo(item.view)}
            className="bottom-nav-btn"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '52px',
              minHeight: '48px',
              padding: '6px 4px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: isActive ? 'var(--accent-purple, #6d3df5)' : 'var(--text-muted, #94a3b8)',
              fontSize: 'var(--text-xs, 11px)',
              fontWeight: isActive ? 700 : 500,
              transition: 'all 0.15s ease'
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={22} style={{ transform: isActive ? 'scale(1.08)' : 'scale(1)', transition: 'transform 0.15s ease' }} />
            <span style={{ marginTop: '2px', lineHeight: 1 }}>{item.label}</span>
            <div
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: isActive ? 'var(--accent-purple, #6d3df5)' : 'transparent',
                boxShadow: isActive ? '0 0 8px var(--accent-purple, #6d3df5)' : 'none',
                marginTop: '3px',
                transition: 'all 0.2s ease'
              }}
            />
          </button>
        );
      })()}

      <style>{`
        .bottom-nav-btn:active {
          transform: scale(0.94);
        }
        .bottom-nav-create-btn:active {
          transform: scale(0.92);
        }
        @media (min-width: 769px) {
          .mobile-bottom-nav {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
};
