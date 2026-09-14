import React, { useState, useEffect, useMemo } from 'react';
import { Target, Flame, Trophy, ShieldCheck, Sparkles } from 'lucide-react';
import { platformStatsService } from '../../services/platformStatsService';

interface PulseItem {
  id: string;
  avatarIcon: string;
  handle: string;
  actionText: string;
  badge: string;
  icon: React.ReactNode;
  timeAgo: string;
}

export const OrbitPulseTicker: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const pulseEvents = useMemo<PulseItem[]>(() => {
    const stats = platformStatsService.getSnapshot();
    const items: PulseItem[] = [
      {
        id: 'stat_challenges',
        avatarIcon: '🎯',
        handle: 'Challenges',
        actionText: `${stats.totalChallenges} community missions available`,
        badge: 'Explore',
        icon: <Target size={12} color="var(--color-primary)" />,
        timeAgo: 'Live'
      },
      {
        id: 'stat_accepted',
        avatarIcon: '⚡',
        handle: 'Activity',
        actionText: stats.totalAccepted > 0 
          ? `${stats.totalAccepted} total challenges accepted across platforms`
          : 'Social challenge verification engine active',
        badge: stats.totalAccepted > 0 ? 'Active' : 'Ready',
        icon: <Flame size={12} color="var(--color-orange)" />,
        timeAgo: 'Live'
      },
      {
        id: 'stat_completions',
        avatarIcon: '🏆',
        handle: 'Completions',
        actionText: stats.totalCompletions > 0
          ? `${stats.totalCompletions} verified completions recorded`
          : 'Complete missions & submit links for instant verification',
        badge: stats.totalCompletions > 0 ? 'Proof' : 'New',
        icon: <Trophy size={12} color="var(--color-mint)" />,
        timeAgo: 'Live'
      },
      {
        id: 'stat_verification',
        avatarIcon: '🛡️',
        handle: 'Verification',
        actionText: 'AI link & media proof validation ready',
        badge: 'Secure',
        icon: <ShieldCheck size={12} color="var(--color-primary)" />,
        timeAgo: 'Online'
      }
    ];

    if (stats.userStreak > 0) {
      items.unshift({
        id: 'stat_streak',
        avatarIcon: '🔥',
        handle: 'Streak',
        actionText: `${stats.userStreak}-day active streak — keep it rolling`,
        badge: 'Streak',
        icon: <Sparkles size={12} color="var(--color-orange)" />,
        timeAgo: 'Today'
      });
    }

    return items;
  }, []);

  useEffect(() => {
    if (pulseEvents.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % pulseEvents.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [pulseEvents.length]);

  const currentEvent = pulseEvents[activeIndex] || pulseEvents[0];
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
      {/* Live Event Item */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', flex: 1 }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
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
              border: '1px solid var(--color-border)'
            }}
          >
            {currentEvent.avatarIcon}
          </div>
          <span
            style={{
              position: 'absolute',
              bottom: '-2px',
              right: '-2px',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-accent-neon)',
              border: '1.5px solid var(--color-surface)'
            }}
          />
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
          <span style={{ color: 'var(--color-text-secondary)' }}>{currentEvent.actionText}</span>{' '}
          <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>• {currentEvent.timeAgo}</span>
        </div>
      </div>

      {/* Live Pulse Indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-accent-neon)',
            boxShadow: '0 0 8px var(--color-accent-neon)',
            animation: 'pulse 1.5s infinite'
          }}
        />
        <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>
          LIVE
        </span>
      </div>
    </div>
  );
};

