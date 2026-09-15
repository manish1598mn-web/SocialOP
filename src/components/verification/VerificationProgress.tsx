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
        background: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        marginBottom: 'var(--space-6)',
        boxShadow: 'var(--shadow-md)',
        position: 'relative',
        overflow: 'hidden'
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
          backgroundColor: 'var(--color-bg)',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPercent}%`,
            background: status === 'failed' 
              ? 'var(--color-danger)' 
              : 'linear-gradient(90deg, var(--color-primary) 0%, #10B981 100%)',
            transition: 'width 0.4s ease-out'
          }}
        />
      </div>

      {/* Header with Title & Live Timer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: '8px' }}>
        <h4 className="text-h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
          {isScanning ? (
            <>
              <Loader2 size={18} color="var(--color-primary)" style={{ animation: 'spin 1s linear infinite' }} />
              <span>Multi-Factor Link Verification</span>
            </>
          ) : status === 'verified' ? (
            <>
              <CheckCircle2 size={18} color="var(--color-success)" />
              <span style={{ color: 'var(--color-success)' }}>Verification Confirmed</span>
            </>
          ) : (
            <>
              <XCircle size={18} color="var(--color-danger)" />
              <span style={{ color: 'var(--color-danger)' }}>Verification Status</span>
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
              background: 'var(--color-primary-bg)',
              color: 'var(--color-primary)',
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
                  ? 'var(--color-success-bg)'
                  : isFailed
                  ? 'var(--color-danger-bg)'
                  : isInProgress
                  ? 'var(--color-primary-bg)'
                  : 'var(--color-bg)',
                border: `1px solid ${
                  isCompleted
                    ? 'rgba(16, 185, 129, 0.25)'
                    : isFailed
                    ? 'rgba(239, 68, 68, 0.25)'
                    : isInProgress
                    ? 'rgba(109, 61, 245, 0.3)'
                    : 'var(--color-border)'
                }`,
                transform: isInProgress ? 'scale(1.01)' : 'none',
                boxShadow: isInProgress ? '0 2px 8px rgba(109, 61, 245, 0.12)' : 'none',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    backgroundColor: isCompleted
                      ? 'rgba(16, 185, 129, 0.15)'
                      : isFailed
                      ? 'rgba(239, 68, 68, 0.15)'
                      : isInProgress
                      ? 'rgba(109, 61, 245, 0.15)'
                      : 'rgba(0,0,0,0.04)'
                  }}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={16} color="var(--color-success)" />
                  ) : isFailed ? (
                    <XCircle size={16} color="var(--color-danger)" />
                  ) : isInProgress ? (
                    <Loader2 size={15} color="var(--color-primary)" style={{ animation: 'spin 1s linear infinite' }} />
                  ) : (
                    <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)' }}>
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
                        ? 'var(--color-text-primary)'
                        : isFailed
                        ? 'var(--color-danger)'
                        : isInProgress
                        ? 'var(--color-primary)'
                        : 'var(--color-text-secondary)'
                    }}
                  >
                    {step.label}
                  </div>
                  {isInProgress && (
                    <div style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600, marginTop: '2px' }}>
                      Executing automated safety and freshness checks...
                    </div>
                  )}
                </div>
              </div>

              {step.detail && (
                <span
                  style={{
                    fontSize: '11px',
                    color: isFailed ? 'var(--color-danger)' : isCompleted ? 'var(--color-success)' : 'var(--color-text-muted)',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.1)' : 'transparent'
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
