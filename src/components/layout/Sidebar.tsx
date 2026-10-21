import React from 'react';
import { useApp } from '../../context/AppContext';
import type { AppView, ChallengeCategory } from '../../types';
import {
  Home,
  Compass,
  Plus,
  Camera,
  Target,
  Trophy,
  Settings,
  LogIn,
  ChevronDown,
  Sparkles,
  Tag
} from 'lucide-react';

import { calculateLevel } from '../../services/gamificationService';
import { challengeService } from '../../services/challengeService';
import { activateOnKey } from '../../utils/a11y';
import { CATEGORY_FILTERS } from '../../utils/challengeCategories';
import { sounds } from '../../utils/soundEffects';

interface NavItem {
  view: AppView;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  isPulseBadge?: boolean;
  shortcut?: string;
}

/**
 * Desktop "Orbit Command Rail".
 *
 * Large-screen only (CSS hides it below 768px, where BottomNav takes over). The
 * redesign is deliberately sectioned like a command deck — Navigate,
 * Categories, and an identity dock — and every figure in it comes from the same
 * services the rest of the app reads (`calculateLevel`), so nothing here is
 * decoration that could drift from the truth.
 * Styling and interaction states live in main.css
 * (`.sidebar-*` classes) so hover, focus-visible and active are real CSS instead
 * of inline mouse handlers, and the item marked active carries `aria-current`.
 */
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

  const levelInfo = calculateLevel(user.xp);

  // Responsive Category Drawer: starts compact (top 6) unless active category is in overflow
  const [showAllCategories, setShowAllCategories] = React.useState(() =>
    CATEGORY_FILTERS.slice(6).some(c => c.id === selectedCategory)
  );

  React.useEffect(() => {
    if (CATEGORY_FILTERS.slice(6).some(c => c.id === selectedCategory)) {
      setShowAllCategories(true);
    }
  }, [selectedCategory]);

  const hasActiveMission = !isGuest && !!challengeService.getActiveChallenge();

  const NAV_ITEMS: NavItem[] = [
    { view: 'home', label: 'Home', icon: <Home size={16} />, shortcut: '1' },
    { view: 'discovery', label: 'Explore', icon: <Compass size={16} />, shortcut: '2' },
    { view: 'showcase', label: 'Showcase', icon: <Camera size={16} />, badge: 'PROOFS', shortcut: '3' },
    { view: 'leaderboard', label: 'Leaderboard', icon: <Trophy size={16} />, shortcut: '4' },
    {
      view: 'my-challenges',
      label: 'My Orbit',
      icon: <Target size={16} />,
      badge: hasActiveMission ? 'ACTIVE' : undefined,
      isPulseBadge: hasActiveMission,
      shortcut: '5'
    }
  ];

  // Quick keyboard shortcuts (1-5 for views, C for create) when not focused in input
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === '1') {
          sounds.playPop();
          navigateTo('home');
        } else if (e.key === '2') {
          sounds.playPop();
          navigateTo('discovery');
        } else if (e.key === '3') {
          sounds.playPop();
          navigateTo('showcase');
        } else if (e.key === '4') {
          sounds.playPop();
          navigateTo('leaderboard');
        } else if (e.key === '5') {
          sounds.playPop();
          navigateTo('my-challenges');
        } else if (e.key === 'c' || e.key === 'C') {
          sounds.playPop();
          navigateTo('create');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigateTo]);

  const handleCategoryClick = (catId: ChallengeCategory | 'all') => {
    setSelectedCategory(catId);
    if (currentView !== 'home' && currentView !== 'discovery' && currentView !== 'trending') {
      navigateTo('home');
    }
  };

  return (
    <aside className="desktop-sidebar" aria-label="Main Navigation and Orbit Dashboard">
      {/* 1. Navigation stack — icon tiles, active rail marker, aria-current */}
      <nav className="desktop-sidebar-nav" aria-label="Primary navigation">
        <div className="sidebar-section-label">
          <Sparkles size={11} aria-hidden="true" />
          <span>Mission Deck</span>
        </div>
        {NAV_ITEMS.map(item => {
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => {
                sounds.playPop();
                navigateTo(item.view);
              }}
              className={`sidebar-nav-item${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="sidebar-nav-icon" aria-hidden="true">{item.icon}</span>
              <span className="sidebar-nav-label">{item.label}</span>
              {item.badge && (
                <span className={`sidebar-nav-badge${item.isPulseBadge ? ' sidebar-nav-badge--pulse' : ''}`}>
                  {item.isPulseBadge && <span className="sidebar-pulse-dot" aria-hidden="true" />}
                  <span>{item.badge}</span>
                </span>
              )}
              {item.shortcut && (
                <kbd className="sidebar-kbd" aria-hidden="true" title={`Press ${item.shortcut}`}>
                  {item.shortcut}
                </kbd>
              )}
            </button>
          );
        })}

        {/* 2. Standout Action Station: Dedicated Create Challenge CTA */}
        <div className="sidebar-action-station">
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              navigateTo('create');
            }}
            className={`sidebar-create-cta${currentView === 'create' ? ' is-active' : ''}`}
            aria-current={currentView === 'create' ? 'page' : undefined}
            title="Create a new challenge (Press C)"
          >
            <div className="sidebar-create-left">
              <span className="sidebar-create-icon-wrap" aria-hidden="true">
                <Plus size={15} strokeWidth={2.6} />
              </span>
              <span className="sidebar-create-label">Create</span>
            </div>
            <div className="sidebar-create-right">
              <kbd className="sidebar-kbd sidebar-kbd--cta" aria-hidden="true">C</kbd>
              <span className="sidebar-create-sparkle" aria-hidden="true">✦</span>
            </div>
          </button>
        </div>
      </nav>

      {/* 2. Scrollable deck: categories, account */}
      <div className="desktop-sidebar-scroll">

        {/* Categories — 2-column grid with smart Show More toggle */}
        <section className="sidebar-section" aria-label="Category filters">
          <div className="sidebar-section-label">
            <div className="sidebar-section-label-left">
              <Tag size={12} color="var(--color-primary)" aria-hidden="true" />
              <span>Categories</span>
            </div>
            <span className="sidebar-section-count">{CATEGORY_FILTERS.length}</span>
          </div>
          <div
            id="sidebar-cat-grid"
            className={`sidebar-cat-grid${showAllCategories ? ' is-expanded' : ' is-collapsed'}`}
          >
            {CATEGORY_FILTERS.map((cat, idx) => {
              const isCatActive = selectedCategory === cat.id;
              const isOverflow = idx >= 6;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`sidebar-cat-chip${isCatActive ? ' is-active' : ''}${isOverflow ? ' is-overflow' : ''}`}
                  aria-pressed={isCatActive}
                >
                  <span className="sidebar-cat-emoji" aria-hidden="true">{cat.emoji}</span>
                  <span className="sidebar-cat-label">{cat.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="sidebar-cat-toggle-btn"
            onClick={() => setShowAllCategories(prev => !prev)}
            aria-expanded={showAllCategories}
            aria-controls="sidebar-cat-grid"
            title={showAllCategories ? 'Show fewer categories' : 'Show all categories'}
          >
            <span>{showAllCategories ? 'Show Less' : `Show More (+${CATEGORY_FILTERS.length - 6})`}</span>
            <ChevronDown size={13} className={`sidebar-toggle-chevron${showAllCategories ? ' is-rotated' : ''}`} aria-hidden="true" />
          </button>
        </section>

        {/* Account — sign-in and settings for the guest state. A signed-in orbiter
            already has both in the pinned identity dock, so this block exists only
            while nobody is signed in; rendering it for both states would duplicate
            the settings entry. */}
        {isGuest && (
          <section className="sidebar-section" aria-label="Account">
            <div className="sidebar-section-label">Account</div>
            <div className="sidebar-account-row">
              <button
                type="button"
                className="sidebar-signin-btn"
                onClick={() => requireAuth()}
                title="Sign in to sync your progress across devices"
              >
                <LogIn size={13} />
                <span>Sign In to SocialOP</span>
              </button>
              <button
                type="button"
                className="sidebar-icon-btn sidebar-account-settings"
                onClick={() => navigateTo('settings')}
                title="Settings"
                aria-label="Settings"
              >
                <Settings size={15} />
              </button>
            </div>
            <div className="sidebar-account-note">
              Guest mode · progress stays on this device
            </div>
          </section>
        )}
      </div>

      {/* 3. Identity dock — pinned; real level, real XP progress, real profile link.
          Signed-in only: the guest card it replaced repeated what the header already
          says, and the rail's height is better spent on the deck above. */}
      {!isGuest && (
        <div className="desktop-sidebar-footer">
          <div className="sidebar-identity-card">
            <div className="sidebar-identity-row">
              <span
                className="sidebar-avatar-ring"
                style={{ '--ring-progress': `${levelInfo.progressPercent}%` } as React.CSSProperties}
                title={`Level ${levelInfo.level} ${levelInfo.title} — ${levelInfo.progressPercent}% to level ${levelInfo.level + 1}`}
              >
                <img src={user.avatar} alt={user.displayName} />
              </span>
              <div
                className="sidebar-identity-meta"
                role="button"
                tabIndex={0}
                onClick={() => navigateTo('profile')}
                onKeyDown={activateOnKey(() => navigateTo('profile'))}
                title="View profile"
              >
                <strong>{user.displayName}</strong>
                <span className="sidebar-identity-sub">
                  <em>LVL {levelInfo.level}</em> • @{user.username}
                </span>
              </div>
              <button
                type="button"
                className="sidebar-icon-btn"
                onClick={() => navigateTo('settings')}
                title="Settings"
              >
                <Settings size={15} />
              </button>
            </div>
            <div
              className="sidebar-xp-track"
              title={`${user.xp.toLocaleString()} / ${levelInfo.nextLevelXp.toLocaleString()} XP this level (${levelInfo.progressPercent}%)`}
            >
              <div className="sidebar-xp-fill" style={{ width: `${levelInfo.progressPercent}%` }} />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
