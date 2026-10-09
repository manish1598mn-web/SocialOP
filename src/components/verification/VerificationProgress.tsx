import React, { useState, useEffect } from 'react';
import type { VerificationStep, VerificationStatus } from '../../types';
import { CheckCircle2, XCircle, Loader2, Clock } from 'lucide-react';

interface VerificationProgressProps {
  steps: VerificationStep[];
  status: VerificationStatus;
}

export const VerificationProgress: React.FC<VerificationProgressProps> = ({ steps, status }) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const isScanning = status === 'validating_url' || status === 'analyzing' || status === 'fetching_content';

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isScanning) {
      const startTime = Date.now();
      interval = setInterval(() => {
        const diff = (Date.now() - startTime) / 1000;
        setElapsedSeconds(Number(diff.toFixed(1)));
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isScanning]);

  // Calculate completed steps ratio
  const completedCount = steps.filter(s => s.status === 'completed').length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  return (
    <div
      className="card anim-slide-in"
      style={{
        padding: 'clamp(20px, 4vw, 28px)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-surface-elevated)',
        border: '1.5px solid var(--border-subtle)',
        marginBottom: 'var(--space-6)',
        boxShadow: 'var(--shadow-md)',
        position: 'relative',
        overflow: 'hidden',
        backdropFilter: 'blur(16px)'
      }}
    >
      {/* Top Progress Line Indicator */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          backgroundColor: 'var(--bg-surface-glass)',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPercent}%`,
            background: status === 'failed' 
              ? 'var(--accent-red)' 
              : 'linear-gradient(90deg, var(--accent-purple) 0%, var(--accent-green) 100%)',
            boxShadow: status === 'failed'
              ? '0 0 10px rgba(239, 68, 68, 0.5)'
              : '0 0 12px var(--accent-purple-glow)',
            transition: 'width 0.4s ease-out'
          }}
        />
      </div>

      {/* Header with Title & Live Timer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: '8px' }}>
        <h4 className="text-h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
          {isScanning ? (
            <>
              <Loader2 size={18} color="var(--accent-purple)" style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ color: 'var(--text-primary)' }}>Multi-Factor Link Verification</span>
            </>
          ) : status === 'verified' ? (
            <>
              <CheckCircle2 size={18} color="var(--accent-green)" />
              <span style={{ color: 'var(--accent-green)' }}>Verification Confirmed</span>
            </>
          ) : (
            <>
              <XCircle size={18} color="var(--accent-red)" />
              <span style={{ color: 'var(--accent-red)' }}>Verification Diagnostics</span>
            </>
          )}
        </h4>

        {/* Live Elapsed Counter Badge */}
        {isScanning && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(109, 61, 245, 0.15)',
              border: '1px solid rgba(109, 61, 245, 0.3)',
              color: 'var(--accent-purple)',
              fontSize: '11px',
              fontWeight: 800
            }}
          >
            <Clock size={12} />
            <span>Scanning... {elapsedSeconds}s</span>
          </div>
        )}
      </div>

      {/* Step checklist pipeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {steps.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isInProgress = step.status === 'in_progress';
          const isFailed = step.status === 'failed';

          return (
            <div
              key={step.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: isCompleted
                  ? 'rgba(16, 185, 129, 0.12)'
                  : isFailed
                  ? 'rgba(239, 68, 68, 0.12)'
                  : isInProgress
                  ? 'rgba(109, 61, 245, 0.14)'
                  : 'var(--bg-surface-glass)',
                border: `1px solid ${
                  isCompleted
                    ? 'rgba(16, 185, 129, 0.3)'
                    : isFailed
                    ? 'rgba(239, 68, 68, 0.3)'
                    : isInProgress
                    ? 'rgba(109, 61, 245, 0.4)'
                    : 'var(--border-subtle)'
                }`,
                transform: isInProgress ? 'scale(1.01)' : 'none',
                boxShadow: isInProgress ? '0 0 16px rgba(109, 61, 245, 0.2)' : 'none',
                transition: 'var(--transition-fast)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    backgroundColor: isCompleted
                      ? 'rgba(16, 185, 129, 0.2)'
                      : isFailed
                      ? 'rgba(239, 68, 68, 0.2)'
                      : isInProgress
                      ? 'rgba(109, 61, 245, 0.25)'
                      : 'rgba(255, 255, 255, 0.05)',
                    boxShadow: isInProgress ? '0 0 10px var(--accent-purple-glow)' : 'none'
                  }}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={16} color="var(--accent-green)" />
                  ) : isFailed ? (
                    <XCircle size={16} color="var(--accent-red)" />
                  ) : isInProgress ? (
                    <Loader2 size={15} color="var(--accent-purple)" style={{ animation: 'spin 1s linear infinite' }} />
                  ) : (
                    <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)' }}>
                      {index + 1}
                    </span>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: isCompleted || isInProgress ? 700 : 500,
                      color: isCompleted
                        ? 'var(--text-primary)'
                        : isFailed
                        ? 'var(--accent-red)'
                        : isInProgress
                        ? 'var(--accent-purple)'
                        : 'var(--text-secondary)'
                    }}
                  >
                    {step.label}
                  </div>
                  {isInProgress && (
                    <div style={{ fontSize: '11px', color: 'var(--accent-purple)', fontWeight: 600, marginTop: '2px' }}>
                      Checking this step...
                    </div>
                  )}
                </div>
              </div>

              {step.detail && (
                <span
                  style={{
                    fontSize: '11px',
                    color: isFailed ? 'var(--accent-red)' : isCompleted ? 'var(--accent-green)' : 'var(--text-muted)',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.12)' : isFailed ? 'rgba(239, 68, 68, 0.12)' : 'transparent',
                    border: `1px solid ${isCompleted ? 'rgba(16, 185, 129, 0.2)' : isFailed ? 'rgba(239, 68, 68, 0.2)' : 'transparent'}`
                  }}
                >
                  {step.detail}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
