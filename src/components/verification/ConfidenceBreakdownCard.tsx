import React from 'react';
import type { ConfidenceScoreBreakdown } from '../../types';
import { ShieldCheck, Award, CheckCircle2 } from 'lucide-react';

interface ConfidenceBreakdownCardProps {
  breakdown: ConfidenceScoreBreakdown;
  submissionType?: 'url';
}

export const ConfidenceBreakdownCard: React.FC<ConfidenceBreakdownCardProps> = ({
  breakdown
}) => {
  const { totalScore, ratingTier, factors, detectedHashtags, verifiedAttributes } = breakdown;

  const factorList = [
    factors.formatAndPlatform,
    factors.timestampFreshness,
    factors.contentMatching,
    factors.identityOwnership
  ];

  return (
    <div
      style={{
        padding: 'var(--space-4)',
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.05) 0%, rgba(0, 255, 163, 0.05) 100%)',
        border: '1.5px solid rgba(109, 61, 245, 0.25)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: 'var(--space-5)',
        animation: 'cardSlideIn 0.3s ease-out'
      }}
    >
      {/* Header with Score Ring & Rating Tier */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={20} color="var(--color-primary)" />
          <div>
            <h4 style={{ margin: 0, fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)' }}>
              Self-Attested Confidence Estimate
            </h4>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
              Demo mode — links are not fetched or inspected
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-accent-neon)',
              color: '#07060A',
              fontWeight: 800,
              fontSize: '11px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Award size={13} /> {ratingTier}
          </span>
          <div
            style={{
              fontSize: '1.25rem',
              fontWeight: 900,
              color: 'var(--color-primary)',
              letterSpacing: '-0.02em'
            }}
          >
            {totalScore}<span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>/100</span>
          </div>
        </div>
      </div>

      {/* 4 Factor Gauges */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'var(--space-2)' }}>
        {factorList.map(factor => {
          const percentage = Math.round((factor.score / factor.max) * 100);
          return (
            <div key={factor.label} style={{ fontSize: 'var(--text-xs)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{factor.label}</span>
                <span style={{ fontWeight: 800, color: 'var(--color-primary)' }}>
                  {factor.score}/{factor.max} <span style={{ color: 'var(--color-text-muted)' }}>({percentage}%)</span>
                </span>
              </div>

              {/* Progress bar */}
              <div
                style={{
                  height: '6px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-border)',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${percentage}%`,
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--color-orbit-gradient)',
                    transition: 'width 0.8s ease-out'
                  }}
                />
              </div>

              <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {factor.details}
              </div>
            </div>
          );
        })}
      </div>

      {/* Verified Attributes & Hashtags Footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: 'var(--space-3)',
          paddingTop: 'var(--space-2)',
          borderTop: '1px dashed var(--color-border)'
        }}
      >
        {verifiedAttributes && verifiedAttributes.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {verifiedAttributes.map(attr => (
              <span
                key={attr}
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: 'var(--color-text-secondary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px'
                }}
              >
                <CheckCircle2 size={12} color="var(--color-accent-neon)" /> {attr}
              </span>
            ))}
          </div>
        )}

        {detectedHashtags && detectedHashtags.length > 0 && (
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {detectedHashtags.map(tag => (
              <span
                key={tag}
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  backgroundColor: 'var(--color-primary-bg)',
                  padding: '1px 6px',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
