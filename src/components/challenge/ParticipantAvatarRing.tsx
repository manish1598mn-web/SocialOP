import React from 'react';
import type { Challenge } from '../../types';
import { Users, CheckCircle2, Orbit } from 'lucide-react';

interface ParticipantAvatarRingProps {
  challenge: Challenge;
  isCurrentActive?: boolean;
  isCompleted?: boolean;
}

// Deterministic orbital gradient palettes for avatar rings
const AVATAR_PALETTES = [
  'linear-gradient(135deg, #6d3df5, #2979ff)',
  'linear-gradient(135deg, #ff4d8d, #ff7a00)',
  'linear-gradient(135deg, #00d2b4, #2979ff)',
  'linear-gradient(135deg, #ffb800, #ff4d8d)',
  'linear-gradient(135deg, #10b981, #00d2b4)'
];

const SAMPLE_INITIALS = ['SO', 'AL', 'ZX', 'MR', 'NV'];

export const ParticipantAvatarRing: React.FC<ParticipantAvatarRingProps> = ({
  challenge,
  isCurrentActive,
  isCompleted
}) => {
  const { acceptedCount, activeCount, completedCount } = challenge;
  const displayAvatarsCount = Math.min(5, Math.max(1, Math.min(acceptedCount, 5)));

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 'var(--space-3)',
        padding: '14px 18px',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-surface-glass)',
        border: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(12px)',
        marginBottom: 'var(--space-5)'
      }}
    >
      {/* Left: Avatar Stack & Participant Count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {Array.from({ length: displayAvatarsCount }).map((_, index) => (
            <div
              key={index}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: AVATAR_PALETTES[index % AVATAR_PALETTES.length],
                border: '2px solid var(--bg-surface-elevated)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                marginLeft: index === 0 ? 0 : '-10px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.35)',
                zIndex: 5 - index
              }}
              title={`Orbiter ${index + 1}`}
            >
              {index === 0 && challenge.creatorName
                ? challenge.creatorName.slice(0, 2).toUpperCase()
                : SAMPLE_INITIALS[index % SAMPLE_INITIALS.length]}
            </div>
          ))}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Users size={14} color="var(--accent-purple)" />
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--text-primary)' }}>
              {acceptedCount > 0 ? (
                <>
                  <span style={{ color: 'var(--accent-purple)' }}>{acceptedCount.toLocaleString()}</span> orbiters accepted
                </>
              ) : (
                'Be the first to accept this mission'
              )}
            </span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', gap: '8px', marginTop: '2px' }}>
            <span>🏃 {activeCount.toLocaleString()} in flight</span>
            <span>•</span>
            <span style={{ color: 'var(--accent-green)' }}>✅ {completedCount.toLocaleString()} verified</span>
          </div>
        </div>
      </div>

      {/* Right: Personal Participation Status Pill */}
      {isCompleted ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            color: 'var(--accent-green)',
            fontSize: '11px',
            fontWeight: 800,
            boxShadow: '0 0 12px rgba(16, 185, 129, 0.2)'
          }}
        >
          <CheckCircle2 size={13} />
          <span>✓ Mission Completed</span>
        </div>
      ) : isCurrentActive ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(0, 210, 180, 0.15)',
            border: '1px solid rgba(0, 210, 180, 0.35)',
            color: 'var(--accent-cyan)',
            fontSize: '11px',
            fontWeight: 800,
            boxShadow: '0 0 12px rgba(0, 210, 180, 0.2)'
          }}
        >
          <Orbit size={13} className="spin-slow" />
          <span>In Your Active Orbit</span>
        </div>
      ) : null}
    </div>
  );
};
