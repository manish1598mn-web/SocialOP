import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { leaderboardService } from '../services/leaderboardService';
import type { LeaderboardCategory, LeaderboardTimeframe, LeaderboardEntry } from '../types';
import { LeaderboardPodium } from '../components/leaderboard/LeaderboardPodium';
import { LeaderboardTable } from '../components/leaderboard/LeaderboardTable';
import { DailyQuestsCard } from '../components/gamification/DailyQuestsCard';
import { Trophy, Flame, Sparkles } from 'lucide-react';

export const LeaderboardView: React.FC = () => {
  const { user, navigateTo } = useApp();
  const [category, setCategory] = useState<LeaderboardCategory>('xp');
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>('weekly');

  // Compute leaderboard entries
  const entries = useMemo(() => {
    return leaderboardService.getLeaderboard(category, timeframe, user);
  }, [category, timeframe, user]);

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

        {/* Timeframe Toggle */}
        <div
          style={{
            display: 'flex',
            background: 'var(--color-bg)',
            padding: '3px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--color-border)',
            gap: '2px'
          }}
        >
          <button
            onClick={() => setTimeframe('weekly')}
            style={{
              padding: '5px 12px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: timeframe === 'weekly' ? 'var(--color-primary)' : 'transparent',
              color: timeframe === 'weekly' ? 'white' : 'var(--color-text-secondary)',
              fontWeight: 800,
              fontSize: '11px',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            This Week
          </button>

          <button
            onClick={() => setTimeframe('all-time')}
            style={{
              padding: '5px 12px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: timeframe === 'all-time' ? 'var(--color-primary)' : 'transparent',
              color: timeframe === 'all-time' ? 'white' : 'var(--color-text-secondary)',
              fontWeight: 800,
              fontSize: '11px',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            All-Time
          </button>
        </div>
      </div>

      {/* Honest note: a populated global ranking needs the backend leaderboard
          (not yet built); until then only your own standing is shown. */}
      {entries.length <= 1 && (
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
          🌐 Global rankings appear here once more orbiters join. For now this shows your own standing.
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
