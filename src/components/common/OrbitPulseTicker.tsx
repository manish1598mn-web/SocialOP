import React, { useState, useEffect, useMemo } from 'react';
import { Target, Flame, Trophy, ShieldCheck, Sparkles } from 'lucide-react';
import { platformStatsService } from '../../services/platformStatsService';
import { challengeService } from '../../services/challengeService';

/**
 * A rotating strip of platform statistics.
 *
 * It was written as a live activity feed and read as one — a pulsing neon dot, the
 * word LIVE, and a trailing recency tag ("Live", "Online", "Today") on every item —
 * but there is no feed behind it. The items are computed from
 * `platformStatsService.getSnapshot()`, which aggregates the user's own local data.
 *
 * Those recency tags and the LIVE framing were the fabrication, not the numbers, so
 * the framing is gone and the strip stays: it is the only surface that shows
 * accepted/completed totals and the current streak, all of which the stat row below
 * it omits.
 *
 * It reads `getDataVersion()` rather than snapshotting once on mount, which is what
 * it used to do — `useMemo(..., [])` captured the stats object at mount and never
 * re-read it, so the strip would keep announcing stale totals, and could be seen
 * disagreeing with the stat row further down the same page.
 */
interface PulseItem {
  id: string;
  handle: string;
  actionText: string;
  badge: string;
  icon: React.ReactNode;
}

export const OrbitPulseTicker: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Depends on the service's mutation counter, so the snapshot is rebuilt whenever
  // the underlying data actually changes.
  const dataVersion = challengeService.getDataVersion();

  const pulseEvents = useMemo<PulseItem[]>(() => {
    if (dataVersion < 0) return [];
    const stats = platformStatsService.getSnapshot();
    const items: PulseItem[] = [
      {
        id: 'stat_challenges',
        handle: 'Challenges',
        actionText: `${stats.totalChallenges} missions available`,
        badge: 'Explore',
        icon: <Target size={12} color="var(--color-primary)" />
      },
      {
        id: 'stat_accepted',
        handle: 'Activity',
        actionText: stats.totalAccepted > 0
          ? `${stats.totalAccepted} challenges accepted so far`
          : 'No challenges accepted yet — pick one to start',
        badge: stats.totalAccepted > 0 ? 'Active' : 'Ready',
        icon: <Flame size={12} color="var(--color-orange)" />
      },
      {
        id: 'stat_completions',
        handle: 'Completions',
        actionText: stats.totalCompletions > 0
          ? `${stats.totalCompletions} verified completions recorded`
          : 'Complete missions & submit links for verification',
        badge: stats.totalCompletions > 0 ? 'Proof' : 'New',
        icon: <Trophy size={12} color="var(--color-mint)" />
      },
      {
        id: 'stat_verification',
        handle: 'Verification',
        actionText: 'Public link verification ready for supported platforms',
        badge: 'Ready',
        icon: <ShieldCheck size={12} color="var(--color-primary)" />
      }
    ];

    if (stats.userStreak > 0) {
      items.unshift({
        id: 'stat_streak',
        handle: 'Streak',
        actionText: `${stats.userStreak}-day active streak — keep it rolling`,
        badge: 'Streak',
        icon: <Sparkles size={12} color="var(--color-orange)" />
      });
    }

    return items;
  }, [dataVersion]);

  useEffect(() => {
    if (pulseEvents.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % pulseEvents.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [pulseEvents.length]);

  // Modulo rather than a bounds check: the streak item makes the list variable in
  // length, so an index that was valid a moment ago can now be past the end, and
  // `|| pulseEvents[0]` would snap the rotation backwards instead of continuing it.
  const currentEvent = pulseEvents[activeIndex % pulseEvents.length];
  if (!currentEvent) return null;

  return (
    <div
      style={{
        position: 'relative',
        padding: '8px 14px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        overflow: 'hidden'
      }}
    >
      {/* Rotating Stat Item */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', flex: 1 }}>
        <div
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-primary-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            border: '1px solid var(--color-border)',
            flexShrink: 0
          }}
        >
          {currentEvent.icon}
        </div>

        <div
          key={currentEvent.id}
          className="anim-slide-in"
          style={{
            fontSize: 'var(--text-xs)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          <span style={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>{currentEvent.handle}</span>{' '}
          <span style={{ color: 'var(--color-text-secondary)' }}>{currentEvent.actionText}</span>
        </div>
      </div>

      <span
        className="badge"
        style={{
          flexShrink: 0,
          fontSize: '10px',
          fontWeight: 800,
          padding: '2px 8px',
          borderRadius: 'var(--radius-full)',
          background: 'var(--color-bg)',
          color: 'var(--color-text-secondary)',
          border: '1px solid var(--color-border)'
        }}
      >
        {currentEvent.badge}
      </span>
    </div>
  );
};
