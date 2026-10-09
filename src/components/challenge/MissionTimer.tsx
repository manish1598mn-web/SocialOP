import React, { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';

interface MissionTimerProps {
  acceptedAt: string; // ISO timestamp
}

/**
 * Time since the challenge was accepted.
 *
 * There is no pause control. There used to be one, and it was never true of
 * anything: this component keeps no running total — `elapsed` is recomputed from
 * the `acceptedAt` timestamp on every tick — so pausing only stopped the display
 * from updating. The count kept accruing and the flag was component state, so the
 * timer resumed as if nothing had happened the moment you navigated away and back.
 * A "TIMER PAUSED" label over a clock that had not paused is worse than no control,
 * and there is no honest pause to offer: the elapsed time is a fact about a stored
 * timestamp, not a stopwatch the app owns.
 */
export const MissionTimer: React.FC<MissionTimerProps> = ({ acceptedAt }) => {
  const [elapsed, setElapsed] = useState(0);

  // A single effect owns the interval (A20). It was previously split across two,
  // which recreated the interval on an `acceptedAt` change and resumed ticking
  // behind a paused display; the second effect has since lost its subject entirely,
  // so one effect keyed on the timestamp is now the whole of it.
  useEffect(() => {
    const startTime = new Date(acceptedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - startTime) / 1000));

    // Always reflect the current elapsed value immediately.
    tick();

    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [acceptedAt]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    const pad = (n: number) => n.toString().padStart(2, '0');
    
    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  // Urgency: over 30 min = warm, over 1 hour = hot
  const urgencyColor = elapsed > 3600
    ? 'var(--color-danger)' 
    : elapsed > 1800 
      ? 'var(--color-orange)' 
      : 'var(--color-primary)';

  const urgencyBg = elapsed > 3600
    ? 'var(--color-danger-bg)' 
    : elapsed > 1800 
      ? 'var(--color-orange-bg)' 
      : 'var(--color-primary-bg)';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        borderRadius: 'var(--radius-lg)',
        background: urgencyBg,
        border: `1.5px solid ${urgencyColor}22`,
        transition: 'all 0.4s ease'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Pulsing live dot */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: urgencyColor,
              display: 'block'
            }}
          />
          <span
            style={{
              position: 'absolute',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: urgencyColor,
              opacity: 0.5,
              animation: 'pulseSlow 1.5s ease-in-out infinite'
            }}
          />
        </div>

        <Timer size={16} color={urgencyColor} />

        <div>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: urgencyColor,
              lineHeight: 1
            }}
          >
            TIME ELAPSED
          </div>
          <div
            style={{
              fontSize: '1.2rem',
              fontWeight: 800,
              color: urgencyColor,
              fontVariantNumeric: 'tabular-nums',
              fontFamily: 'var(--font-mono)',
              lineHeight: 1.3
            }}
          >
            {formatTime(elapsed)}
          </div>
        </div>
      </div>
    </div>
  );
};
