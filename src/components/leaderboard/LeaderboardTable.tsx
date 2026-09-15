import React from 'react';
import type { LeaderboardEntry } from '../../types';
import { ChevronUp, ChevronDown, Minus, Zap, ArrowRight } from 'lucide-react';
import { activateOnKey } from '../../utils/a11y';

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentUserEntry?: LeaderboardEntry;
  onSelectUser?: (entry: LeaderboardEntry) => void;
  onTakeChallenge?: () => void;
}

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({
  entries,
  currentUserEntry,
  onSelectUser,
  onTakeChallenge
}) => {
  // Entries starting from rank 4 if podium is shown, otherwise all entries
  const remainingEntries = entries.length >= 3 ? entries.slice(3) : entries;

  const getDeltaIndicator = (delta?: number) => {
    if (!delta || delta === 0) {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-text-muted)', fontSize: '10px' }}>
          <Minus size={11} />
        </span>
      );
    }
    if (delta > 0) {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-success)', fontSize: '10px', fontWeight: 800, gap: '1px' }}>
          <ChevronUp size={13} strokeWidth={3} />
          <span>{delta}</span>
        </span>
      );
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-danger)', fontSize: '10px', fontWeight: 800, gap: '1px' }}>
        <ChevronDown size={13} strokeWidth={3} />
        <span>{Math.abs(delta)}</span>
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', position: 'relative' }}>
      <div
        className="card"
        style={{
          padding: '0',
          borderRadius: 'var(--radius-2xl)',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {remainingEntries.map((entry, index) => {
            const isMe = entry.isCurrentUser;
            return (
              <div
                key={entry.userId}
                role="button"
                tabIndex={0}
                onClick={() => onSelectUser?.(entry)}
                onKeyDown={activateOnKey(() => onSelectUser?.(entry))}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderBottom: index < remainingEntries.length - 1 ? '1px solid var(--color-border)' : 'none',
                  background: isMe ? 'rgba(109, 61, 245, 0.08)' : 'transparent',
                  borderLeft: isMe ? '4px solid var(--color-primary)' : '4px solid transparent',
                  cursor: 'pointer',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={e => {
                  if (!isMe) e.currentTarget.style.background = 'var(--color-bg)';
                }}
                onMouseLeave={e => {
                  if (!isMe) e.currentTarget.style.background = 'transparent';
                }}
              >
                {/* Left Column: Rank + Delta + Avatar + Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28px' }}>
                    <span style={{ fontWeight: 900, fontSize: 'var(--text-sm)', color: isMe ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}>
                      #{entry.rank}
                    </span>
                    {getDeltaIndicator(entry.delta)}
                  </div>

                  <img
                    src={entry.avatar}
                    alt={entry.displayName}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: isMe ? '2px solid var(--color-primary)' : '1px solid var(--color-border)'
                    }}
                  />

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                        {entry.displayName}
                      </span>
                      {isMe && (
                        <span
                          style={{
                            fontSize: '9px',
                            fontWeight: 900,
                            padding: '1px 6px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--color-primary)',
                            color: 'white'
                          }}
                        >
                          YOU
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 800,
                          color: 'var(--color-text-muted)',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          background: 'var(--color-bg)'
                        }}
                      >
                        LVL {entry.level}
                      </span>
                    </div>

                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      @{entry.username}
                    </div>
                  </div>
                </div>

                {/* Right Column: Primary Metric */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 900, fontSize: 'var(--text-base)', color: isMe ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>
                      {entry.primaryMetric.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                      {entry.metricLabel}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {remainingEntries.length === 0 && (
            <div style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
              All challengers are on the podium!
            </div>
          )}
        </div>
      </div>

      {/* Sticky User Standing Footer (if current user exists) */}
      {currentUserEntry && (
        <div
          className="card anim-slide-in"
          style={{
            padding: '14px 20px',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, #1C1033 0%, #2A1754 100%)',
            color: 'white',
            border: '1.5px solid rgba(109, 61, 245, 0.4)',
            boxShadow: '0 8px 24px rgba(28, 16, 51, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-pink))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '14px',
                color: 'white'
              }}
            >
              #{currentUserEntry.rank}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 800, fontSize: 'var(--text-sm)' }}>
                  Your Current Standing
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(0, 210, 180, 0.2)',
                    color: '#00D2B4'
                  }}
                >
                  â–² +2 spots this week
                </span>
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.7)' }}>
                {currentUserEntry.primaryMetric.toLocaleString()} {currentUserEntry.metricLabel}
              </div>
            </div>
          </div>

          <button
            onClick={onTakeChallenge}
            className="btn btn-primary btn-sm"
            style={{
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #FF4D8D 0%, #FF8A3D 100%)',
              border: 'none',
              fontWeight: 800,
              gap: '6px',
              fontSize: '11px'
            }}
          >
            <Zap size={13} fill="white" />
            <span>Climb Ranks</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
};
