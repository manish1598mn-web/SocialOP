import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, Compass, Plus, User, Camera } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { currentView, navigateTo } = useApp();

  return (
    <nav
      className="mobile-bottom-nav glass-panel"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--bottom-nav-height)',
        borderTop: '1px solid var(--color-border)',
        zIndex: 'var(--z-sticky)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '0 var(--space-2)',
        background: 'rgba(255, 255, 255, 0.92)'
      }}
    >
      {/* Home */}
      <button
        onClick={() => navigateTo('home')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3px',
          color: currentView === 'home' ? 'var(--color-primary)' : 'var(--color-text-muted)',
          fontSize: 'var(--text-xs)',
          fontWeight: currentView === 'home' ? 800 : 500
        }}
      >
        <Home size={22} />
        <span>Home</span>
      </button>

      {/* Explore */}
      <button
        onClick={() => navigateTo('discovery')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3px',
          color: currentView === 'discovery' ? 'var(--color-primary)' : 'var(--color-text-muted)',
          fontSize: 'var(--text-xs)',
          fontWeight: currentView === 'discovery' ? 800 : 500
        }}
      >
        <Compass size={22} />
        <span>Explore</span>
      </button>

      {/* Prominent Center Create Button */}
      <div style={{ position: 'relative', top: '-14px' }}>
        <button
          onClick={() => navigateTo('create')}
          style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            background: 'var(--color-orbit-gradient)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-orbit)',
            border: '3px solid var(--color-surface)',
            cursor: 'pointer',
            transition: 'transform 0.15s ease'
          }}
          aria-label="Launch Challenge"
        >
          <Plus size={28} strokeWidth={3} />
        </button>
      </div>

      {/* Showcase */}
      <button
        onClick={() => navigateTo('showcase')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3px',
          color: currentView === 'showcase' ? 'var(--color-primary)' : 'var(--color-text-muted)',
          fontSize: 'var(--text-xs)',
          fontWeight: currentView === 'showcase' ? 800 : 500,
          position: 'relative'
        }}
      >
        <Camera size={22} />
        <span>Showcase</span>
      </button>

      {/* Profile */}
      <button
        onClick={() => navigateTo('profile')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3px',
          color: currentView === 'profile' ? 'var(--color-primary)' : 'var(--color-text-muted)',
          fontSize: 'var(--text-xs)',
          fontWeight: currentView === 'profile' ? 800 : 500
        }}
      >
        <User size={22} />
        <span>Profile</span>
      </button>

      <style>{`
        @media (min-width: 769px) {
          .mobile-bottom-nav {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
};
