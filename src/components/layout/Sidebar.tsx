import React from 'react';
import { useApp } from '../../context/AppContext';
import type { AppView, ChallengeCategory } from '../../types';
import { 
  Home, 
  Compass, 
  Plus, 
  Camera, 
  Target, 
  User as UserIcon, 
  Lock,
  Trophy,
  Settings,
  Sparkles
} from 'lucide-react';

import { OrbitLogo } from '../common/OrbitLogo';
import { activateOnKey } from '../../utils/a11y';

interface NavItem {
  view: AppView;
  label: string;
  icon: React.ReactNode;
  badge?: string;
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

export const Sidebar: React.FC = () => {
  const { 
    currentView, 
    navigateTo, 
    user, 
    isGuest, 
    selectedCategory, 
    setSelectedCategory, 
    requireAuth 
  } = useApp();

  const NAV_ITEMS: NavItem[] = [
    { view: 'home', label: 'Home', icon: <Home size={18} /> },
    { view: 'discovery', label: 'Explore', icon: <Compass size={18} /> },
    { view: 'showcase', label: 'Showcase', icon: <Camera size={18} />, badge: 'PROOFS' },
    { view: 'leaderboard', label: 'Leaderboard', icon: <Trophy size={18} /> },
    { view: 'create', label: 'Create', icon: <Plus size={18} strokeWidth={2.5} /> },
    { view: 'my-challenges', label: 'My Orbit', icon: <Target size={18} /> },
    { view: 'profile', label: 'Profile', icon: <UserIcon size={18} /> },
    { view: 'settings', label: 'Settings', icon: <Settings size={18} /> }
  ];

  const handleCategoryClick = (catId: ChallengeCategory | 'all') => {
    setSelectedCategory(catId);
    if (currentView !== 'home' && currentView !== 'discovery' && currentView !== 'trending') {
      navigateTo('home');
    }
  };

  return (
    <aside className="desktop-sidebar">
      {/* Brand Header */}
      <div style={{ padding: '4px 8px', marginBottom: 'var(--space-5)' }}>
        <OrbitLogo onClick={() => navigateTo('home')} size={36} />
      </div>

      {/* Primary Navigation */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {NAV_ITEMS.map(item => {
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => navigateTo(item.view)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isActive ? 'var(--color-primary-bg)' : 'transparent',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontWeight: isActive ? 800 : 600,
                fontSize: 'var(--text-sm)',
                transition: 'all 0.15s ease',
                width: '100%',
                textAlign: 'left'
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--color-bg)';
                  e.currentTarget.style.color = 'var(--color-text-primary)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  style={{
                    fontSize: '9px',
                    fontWeight: 900,
                    padding: '2px 6px',
                    borderRadius: '5px',
                    background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
                    color: 'white',
                    letterSpacing: '0.04em'
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: 'var(--space-4) 0' }} />

      {/* Categories Section */}
      <div>
        <div 
          className="text-caption" 
          style={{ 
            padding: '0 12px 8px', 
            fontWeight: 800, 
            letterSpacing: '0.08em', 
            color: 'var(--color-text-muted)' 
          }}
        >
          CATEGORIES
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {CATEGORIES.map(cat => {
            const isCatActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isCatActive ? 'var(--color-primary-bg)' : 'transparent',
                  color: isCatActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  fontWeight: isCatActive ? 800 : 500,
                  fontSize: 'var(--text-xs)',
                  transition: 'all 0.15s ease',
                  width: '100%',
                  textAlign: 'left'
                }}
                onMouseEnter={e => {
                  if (!isCatActive) {
                    e.currentTarget.style.backgroundColor = 'var(--color-bg)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isCatActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span style={{ fontSize: '13px' }}>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Creator Credits Pill */}
      <div style={{ marginTop: 'auto', paddingTop: 'var(--space-4)' }}>
        {isGuest ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => requireAuth()}
            onKeyDown={activateOnKey(() => requireAuth())}
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.15s ease'
            }}
            title="Sign in to earn creator credits"
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary)'
              }}
            >
              <Lock size={15} />
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Guest
              </div>
              <div style={{ fontSize: '10px', color: 'var(--color-primary)', fontWeight: 700 }}>
                Sign in to your account →
              </div>
            </div>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigateTo(user.creatorUnlocked ? 'create' : 'home')}
            onKeyDown={activateOnKey(() => navigateTo(user.creatorUnlocked ? 'create' : 'home'))}
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-lg)',
              background: user.creatorUnlocked 
                ? 'linear-gradient(135deg, #FAF8FE 0%, #FFFFFF 100%)' 
                : 'var(--color-bg)',
              border: user.creatorUnlocked 
                ? '1.5px solid rgba(109, 61, 245, 0.3)' 
                : '1px solid var(--color-border)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.15s ease'
            }}
            title={user.creatorUnlocked ? "Launch new challenge" : "Complete 1 challenge to unlock Creator Lab"}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: user.creatorUnlocked 
                  ? 'var(--color-orbit-gradient)' 
                  : 'var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                flexShrink: 0
              }}
            >
              {user.creatorUnlocked ? <Sparkles size={16} /> : <Lock size={15} />}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.creatorUnlocked ? `${user.creatorCredits} Creator Credits` : 'Creator Lab Locked'}
              </div>
              <div style={{ fontSize: '10px', color: user.creatorUnlocked ? 'var(--color-primary)' : 'var(--color-text-muted)', fontWeight: 600 }}>
                {user.creatorUnlocked ? 'Ready to launch ✦' : 'Complete 1 to unlock'}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
