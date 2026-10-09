import React from 'react';
import { Sparkles, Flame, Orbit } from 'lucide-react';

interface SocialGravityBadgeProps {
  acceptedCount?: number;
  completedCount?: number;
  isTrending?: boolean;
  size?: 'sm' | 'md';
}

/**
 * SocialGravityBadge — Social Gravity System (Phase 6)
 *
 * Visualizes the gravitational pull of a challenge based on participation and trending state:
 * Gravity = min(100, (acceptedCount * 1.5) + (completedCount * 3) + (isTrending ? 25 : 0))
 */
export const SocialGravityBadge: React.FC<SocialGravityBadgeProps> = ({
  acceptedCount = 0,
  completedCount = 0,
  isTrending = false,
  size = 'md',
}) => {
  const gravityScore = Math.min(
    100,
    Math.round(acceptedCount * 1.5 + completedCount * 3 + (isTrending ? 25 : 0))
  );

  const isSuperGravity = gravityScore >= 70;
  const isMidGravity = gravityScore >= 30 && gravityScore < 70;

  const badgeColor = isSuperGravity
    ? 'var(--accent-magenta)'
    : isMidGravity
    ? 'var(--accent-purple)'
    : 'var(--text-muted)';

  const badgeBg = isSuperGravity
    ? 'rgba(255, 77, 141, 0.15)'
    : isMidGravity
    ? 'rgba(109, 61, 245, 0.12)'
    : 'rgba(255, 255, 255, 0.04)';

  const label = isSuperGravity
    ? 'Supergravity'
    : isMidGravity
    ? 'Active Orbit'
    : 'Standard';

  const iconSize = size === 'sm' ? 11 : 13;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: size === 'sm' ? '2px 7px' : '3px 10px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: badgeBg,
        border: `1px solid ${isSuperGravity ? 'var(--accent-magenta-glow)' : 'var(--border-subtle)'}`,
        color: badgeColor,
        fontSize: size === 'sm' ? '10.5px' : '11.5px',
        fontWeight: 700,
        letterSpacing: '0.03em',
        boxShadow: isSuperGravity ? '0 0 12px rgba(255, 77, 141, 0.25)' : 'none',
        transition: 'var(--transition-fast)',
      }}
      title={`Social Gravity Score: ${gravityScore}/100 (${acceptedCount} accepted, ${completedCount} completed)`}
    >
      {isSuperGravity ? (
        <Flame size={iconSize} />
      ) : isMidGravity ? (
        <Orbit size={iconSize} />
      ) : (
        <Sparkles size={iconSize} />
      )}
      <span>{label}</span>
      <span
        style={{
          opacity: 0.65,
          fontWeight: 500,
          marginLeft: '2px',
        }}
      >
        {gravityScore}G
      </span>
    </div>
  );
};
