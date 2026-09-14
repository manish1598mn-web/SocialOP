import React, { useState, useEffect, useRef } from 'react';
import { Timer, Pause, Play } from 'lucide-react';

interface MissionTimerProps {
  acceptedAt: string; // ISO timestamp
}

export const MissionTimer: React.FC<MissionTimerProps> = ({ acceptedAt }) => {
  const [elapsed, setElapsed] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const startTime = new Date(acceptedAt).getTime();
    
    const tick = () => {
      const now = Date.now();
      setElapsed(Math.floor((now - startTime) / 1000));
    };

    tick();
    intervalRef.current = setInterval(tick, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [acceptedAt]);

  useEffect(() => {
    if (isPaused && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    } else if (!isPaused && !intervalRef.current) {
      const startTime = new Date(acceptedAt).getTime();
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
  }, [isPaused, acceptedAt]);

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
          {!isPaused && (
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
          )}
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
            {isPaused ? 'TIMER PAUSED' : 'TIME ELAPSED'}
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

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          onClick={() => setIsPaused(!isPaused)}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--color-surface)',
            border: `1px solid var(--color-border)`,
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          title={isPaused ? 'Resume timer' : 'Pause timer'}
        >
          {isPaused ? (
            <Play size={14} color={urgencyColor} />
          ) : (
            <Pause size={14} color="var(--color-text-muted)" />
          )}
        </button>
      </div>
    </div>
  );
};
