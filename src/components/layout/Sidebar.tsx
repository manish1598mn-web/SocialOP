import React from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import type { AppView, ChallengeCategory } from '../../types';
import {
  Home,
  Compass,
  Plus,
  Camera,
  Target,
  Trophy,
  Settings,
  Flame,
  Snowflake,
  LogIn,
  ChevronDown
} from 'lucide-react';

import { calculateLevel } from '../../services/gamificationService';
import { challengeService } from '../../services/challengeService';
import { leaderboardService } from '../../services/leaderboardService';
import { activateOnKey } from '../../utils/a11y';
import { CATEGORY_FILTERS } from '../../utils/challengeCategories';

interface NavItem {
  view: AppView;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

/**
 * Desktop "Orbit Command Rail".
 *
 * Large-screen only (CSS hides it below 768px, where BottomNav takes over). The
 * redesign is deliberately sectioned like a command deck — Navigate, Momentum,
 * Categories, and an identity dock — and every figure in it comes from the same
 * services the rest of the app reads (`calculateLevel` and the streak fields on
 * the user), so nothing here is decoration that could drift from the truth.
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
    requireAuth,
    refreshData
  } = useApp();
  const { showToast } = useToast();

  const levelInfo = calculateLevel(user.xp);
  const multiplier = challengeService.getStreakMultiplier();
  const isFrozen = !!user.streakFrozen;
  const freezeCount = user.streakFreezeCount ?? 1;

  // Responsive Category Drawer: starts compact (top 6) unless active category is in overflow
  const [showAllCategories, setShowAllCategories] = React.useState(() =>
    CATEGORY_FILTERS.slice(6).some(c => c.id === selectedCategory)
  );

  React.useEffect(() => {
    if (CATEGORY_FILTERS.slice(6).some(c => c.id === selectedCategory)) {
      setShowAllCategories(true);
    }
  }, [selectedCategory]);

  // Where the running streak sits inside its current 7-day milestone cycle.
  // Derived, not invented: day k of the cycle the very next day continues.
  const streakWeekDay = user.streakDays > 0 ? ((user.streakDays - 1) % 7) + 1 : 0;

  const handleToggleFreeze = () => {
    if (isGuest) {
      requireAuth();
      return;
    }

    const res = challengeService.toggleStreakFreeze();
    if (res.success) {
      showToast(res.isFrozen ? '🧊 Streak Freeze armed! 24h protection active.' : 'Streak Freeze disarmed.', 'info');
      refreshData();
    } else {
      showToast('No streak freezes available. Earn more with milestones!', 'warning');
    }
  };

  const NAV_ITEMS: NavItem[] = [
    { view: 'home', label: 'Home', icon: <Home size={17} /> },
    { view: 'discovery', label: 'Explore', icon: <Compass size={17} /> },
    { view: 'showcase', label: 'Showcase', icon: <Camera size={17} />, badge: 'PROOFS' },
    { view: 'leaderboard', label: 'Leaderboard', icon: <Trophy size={17} /> },
    { view: 'create', label: 'Create', icon: <Plus size={17} strokeWidth={2.5} /> },
    { view: 'my-challenges', label: 'My Orbit', icon: <Target size={17} /> }
  ];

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
        <div className="sidebar-section-label">Navigate</div>
        {NAV_ITEMS.map(item => {
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => navigateTo(item.view)}
              className={`sidebar-nav-item${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="sidebar-nav-icon" aria-hidden="true">{item.icon}</span>
              <span className="sidebar-nav-label">{item.label}</span>
              {item.badge && <span className="sidebar-nav-badge">{item.badge}</span>}
            </button>
          );
        })}
      </nav>

      {/* 2. Scrollable deck: momentum, pulse, categories */}
      <div className="desktop-sidebar-scroll">
        {/* Momentum — the streak cycle, its multiplier, and the freeze control */}
        <section className="sidebar-section" aria-label="Daily momentum">
          <div className="sidebar-section-label">Momentum</div>
          <div className="sidebar-streak-card">
            <div className="sidebar-streak-head">
              <span className="sidebar-streak-flame" aria-hidden="true">
                <Flame size={16} color="var(--accent-orange)" fill="var(--accent-orange)" />
              </span>
              <div className="sidebar-streak-count">
                <strong>{isGuest ? '—' : user.streakDays}</strong>
                <span>{isGuest ? 'Daily streak' : 'Day streak'}</span>
              </div>
              <span className="sidebar-streak-mult" title="XP multiplier earned by the current streak">
                {multiplier}x XP
              </span>
            </div>

            <div
              className="sidebar-streak-dots"
              role="img"
              aria-label={streakWeekDay > 0 ? `7-day streak cycle, day ${streakWeekDay} of 7` : 'No active streak'}
              title={streakWeekDay > 0 ? `7-day streak cycle • day ${streakWeekDay} of 7` : 'No active streak'}
            >
              {Array.from({ length: 7 }, (_, i) => (
                <span
                  key={i}
                  className={`sidebar-streak-dot${i < streakWeekDay ? ' is-lit' : ''}${i === streakWeekDay - 1 ? ' is-today' : ''}`}
                />
              ))}
            </div>

            <div className="sidebar-streak-foot">
              <span>⏱ {leaderboardService.getResetTimeRemaining()} left</span>
              <button
                type="button"
                onClick={handleToggleFreeze}
                className={`sidebar-freeze-btn${isFrozen ? ' is-armed' : ''}`}
                title={isFrozen ? 'Freeze active' : 'Arm streak freeze'}
              >
                <Snowflake size={10} />
                <span>{isFrozen ? 'Protected' : `Freeze (${freezeCount})`}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Categories — 2-column grid with smart Show More toggle */}
        <section className="sidebar-section" aria-label="Category filters">
          <div className="sidebar-section-label">
            <span>Categories</span>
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
