import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ParticipationStatsProps {
  activeCount?: number;
  completedCount?: number;
  size?: 'sm' | 'md';
  variant?: 'inline' | 'stacked';
}

/**
 * The engagement line under a challenge: who is doing it, and how many finished.
 *
 * It previously rendered a stack of three stock Unsplash photographs of real
 * people whenever `activeCount > 0`, so accepting any challenge made three
 * strangers appear as your fellow participants. There is no participant data to
 * draw on — `acceptedCount`/`activeCount` are counters, not identities, and the
 * app reads no challenge data from a server (§0.2), so every other participant
 * is invented. The count stays because it is real, if local: your own accept is
 * what increments it. The faces are gone.
 *
 * The count is also stated once now. It used to be printed twice — as
 * "{n} doing this" here and again as a pulsing green-dot pill reading "{n}
 * active" a few lines below, which is the same number wearing the same "LIVE"
 * framing OrbitPulseTicker carried until §3 removed it for the same reason.
 */
export const ParticipationStats: React.FC<ParticipationStatsProps> = ({
  activeCount,
  completedCount,
  size = 'md',
  variant = 'inline'
}) => {
  const iconSize = size === 'sm' ? 12 : 14;
  const fontSize = size === 'sm' ? 'var(--text-xs)' : 'var(--text-sm)';

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: variant === 'inline' ? 'var(--space-3)' : 'var(--space-2)',
        alignItems: 'center',
        color: 'var(--color-text-secondary)',
        fontSize,
        fontWeight: 600
      }}
    >

      {/* Social Proof: Participants */}
      {activeCount !== undefined && (
        <span style={{ color: 'var(--color-text-primary)', fontWeight: 700 }}>
          {activeCount > 0 ? `${activeCount.toLocaleString()} doing this` : 'Be the first to accept'}
        </span>
      )}

      {/* Completed count. The tick is the icon; spelling it in the text too
          would print two of them on every card. */}
      {completedCount !== undefined && completedCount > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <CheckCircle2 size={iconSize} color="var(--color-success)" />
          <span>{completedCount.toLocaleString()} completed</span>
        </div>
      )}
    </div>
  );
};
