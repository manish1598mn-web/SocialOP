import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { leaderboardService } from '../services/leaderboardService';
import { cloudLeaderboardService } from '../services/cloudLeaderboardService';
import type { LeaderboardCategory, LeaderboardEntry } from '../types';
import { LeaderboardPodium } from '../components/leaderboard/LeaderboardPodium';
import { LeaderboardTable } from '../components/leaderboard/LeaderboardTable';
import { DailyQuestsCard } from '../components/gamification/DailyQuestsCard';
import { getPreference } from '../utils/preferences';
import { Trophy, Flame, Sparkles } from 'lucide-react';

export const LeaderboardView: React.FC = () => {
  const { user, navigateTo } = useApp();
  const [category, setCategory] = useState<LeaderboardCategory>('xp');

  /**
   * Read here as well as inside the service, so a change to it invalidates the memo
   * below. The service is what enforces the rule — this only makes the offline board
   * re-derive rather than hand back the standing it computed before the switch moved.
   */
  const stealthMode = getPreference('stealthMode');

  /**
   * The offline standing, derived during render so it always reflects the selected
   * category and the user's current stats. It is also the fallback whenever the
   * cloud ranking is unavailable or still loading.
   */
  const offlineEntries = useMemo(() => {
    return stealthMode !== undefined
      ? leaderboardService.getLeaderboard(category, 'all-time', user)
      : [];
  }, [category, user, stealthMode]);

  /**
   * Cloud entries are tagged with the category they were fetched for, so switching
   * tabs falls back to the offline standing until the matching result arrives,
   * rather than briefly showing the previous category's ranking.
   */
  const [cloudResult, setCloudResult] = useState<{
    category: LeaderboardCategory;
    entries: LeaderboardEntry[];
  } | null>(null);

  /**
   * Cloud mode ranks every real user from `profiles`; offline mode can only show
   * your own standing, because there is no source of other users without a query.
   * The two are labelled differently so the difference is visible, not implied.
   */
  const usingCloud = cloudLeaderboardService.isAvailable();

  useEffect(() => {
    let cancelled = false;

    if (!cloudLeaderboardService.isAvailable()) return;

    cloudLeaderboardService.fetchLeaderboard(category, user.id).then((entries) => {
      // null means the query failed. Keep the offline standing rather than blanking
      // the board, so a backend blip never looks like an empty world.
      if (!cancelled && entries) setCloudResult({ category, entries });
    });

    return () => {
      cancelled = true;
    };
  }, [category, user]);

  const entries = cloudResult?.category === category ? cloudResult.entries : offlineEntries;

  const currentUserEntry = entries.find(e => e.isCurrentUser);

  const handleSelectUser = (entry: LeaderboardEntry) => {
    if (entry.isCurrentUser) {
      navigateTo('profile');
    }
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', paddingBottom: '80px' }}>
      {/* Top Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.4rem' }}>🏆</span>
          <h1 className="text-h1" style={{ margin: 0 }}>Leaderboard</h1>
        </div>
      </div>

      {/* Daily Quests Component */}
      <DailyQuestsCard onNavigateAction={navigateTo} />

      {/* Leaderboard Controls: Category Switcher & Timeframe */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        {/* Category Tabs */}
        <div
          style={{
            display: 'flex',
            background: 'var(--color-bg)',
            padding: '4px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            gap: '4px'
          }}
        >
          <button
            onClick={() => setCategory('xp')}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-lg)',
              border: 'none',
              background: category === 'xp' ? 'var(--color-surface)' : 'transparent',
              color: category === 'xp' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              fontWeight: category === 'xp' ? 800 : 600,
              fontSize: 'var(--text-xs)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: category === 'xp' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            <Trophy size={14} color={category === 'xp' ? 'var(--color-primary)' : undefined} />
            <span>Top Orbiters</span>
          </button>

          <button
            onClick={() => setCategory('creators')}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-lg)',
              border: 'none',
              background: category === 'creators' ? 'var(--color-surface)' : 'transparent',
              color: category === 'creators' ? 'var(--color-pink)' : 'var(--color-text-secondary)',
              fontWeight: category === 'creators' ? 800 : 600,
              fontSize: 'var(--text-xs)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: category === 'creators' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            <Sparkles size={14} color={category === 'creators' ? 'var(--color-pink)' : undefined} />
            <span>Viral Creators</span>
          </button>

          <button
            onClick={() => setCategory('streaks')}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-lg)',
              border: 'none',
              background: category === 'streaks' ? 'var(--color-surface)' : 'transparent',
              color: category === 'streaks' ? 'var(--color-orange)' : 'var(--color-text-secondary)',
              fontWeight: category === 'streaks' ? 800 : 600,
              fontSize: 'var(--text-xs)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: category === 'streaks' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            <Flame size={14} color={category === 'streaks' ? 'var(--color-orange)' : undefined} />
            <span>Streak Titans</span>
          </button>
        </div>

        {/* Rankings are cumulative only — no per-period XP is recorded anywhere — so a
            weekly/all-time toggle could not return different data. One honest label
            replaces two tabs that never differed. */}
        <div
          title="Rankings are cumulative. No per-period XP is recorded."
          style={{
            padding: '5px 12px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--color-border)',
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '0.04em',
            color: 'var(--color-text-secondary)'
          }}
        >
          {usingCloud ? 'ALL-TIME • ALL USERS' : 'ALL-TIME • OFFLINE'}
        </div>
      </div>

      {/* Honest note: offline there is no source of other users, so only your own
          standing can be shown. In cloud mode the board IS the real ranking, and a
          short list means there genuinely are that few users — so no caveat. */}
      {!usingCloud && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-primary-bg)',
            border: '1px solid var(--color-border)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-secondary)',
            fontWeight: 600
          }}
        >
          📴 Offline mode — no backend is configured, so there is no source of other
          users. This shows your own standing only.
        </div>
      )}

      {/* Stealth mode explains an absence that would otherwise look like a bug: with it
          on, the board below has one fewer row — your own, which is the only row the
          offline board ever had. It says what the setting does and, just as importantly,
          what it does not: the shared board is built from `profiles` server-side and is
          unaffected. */}
      {stealthMode && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-primary-bg)',
            border: '1px solid var(--color-border)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-secondary)',
            fontWeight: 600
          }}
        >
          🕵️ Stealth mode is on, so your row is hidden from the board you see here. This is a
          local view setting — the shared leaderboard other people load comes from the
          database and still includes you. Turn it off in Settings.
        </div>
      )}

      {/* Top 3 Champions Podium */}
      <LeaderboardPodium entries={entries} onSelectUser={handleSelectUser} />

      {/* Ranked Table (Ranks 4+ and Sticky User Footer) */}
      <LeaderboardTable
        entries={entries}
        currentUserEntry={currentUserEntry}
        onSelectUser={handleSelectUser}
        onTakeChallenge={() => navigateTo('home')}
      />
    </div>
  );
};
