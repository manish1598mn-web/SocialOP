import React from 'react';
import type { ConfidenceScoreBreakdown } from '../../types';
import { ShieldCheck, Award, CheckCircle2, Sparkles } from 'lucide-react';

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

  // Dynamic Tier Badge Styling
  const getTierStyle = (tier: ConfidenceScoreBreakdown['ratingTier']) => {
    switch (tier) {
      case 'Exceptional':
        return {
          bg: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          color: 'var(--accent-green)',
          glow: '0 0 12px rgba(16, 185, 129, 0.25)'
        };
      case 'High':
        return {
          bg: 'rgba(0, 210, 180, 0.15)',
          border: '1px solid rgba(0, 210, 180, 0.35)',
          color: 'var(--accent-cyan)',
          glow: '0 0 12px rgba(0, 210, 180, 0.25)'
        };
      case 'Moderate':
        return {
          bg: 'rgba(255, 184, 0, 0.15)',
          border: '1px solid rgba(255, 184, 0, 0.35)',
          color: 'var(--accent-gold)',
          glow: '0 0 12px rgba(255, 184, 0, 0.25)'
        };
      case 'Low':
      default:
        return {
          bg: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          color: 'var(--accent-red)',
          glow: '0 0 12px rgba(239, 68, 68, 0.25)'
        };
    }
  };

  const tierStyle = getTierStyle(ratingTier);

  return (
    <div
      style={{
        padding: 'clamp(16px, 3vw, 22px)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-surface-elevated)',
        border: '1.5px solid var(--border-medium)',
        boxShadow: 'var(--shadow-md)',
        backdropFilter: 'blur(16px)',
        marginBottom: 'var(--space-5)',
        animation: 'cardSlideIn 0.3s ease-out'
      }}
    >
      {/* Header with Score Ring & Rating Tier */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(109, 61, 245, 0.15)',
              border: '1px solid rgba(109, 61, 245, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-purple)'
            }}
          >
            <ShieldCheck size={20} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              Multi-Factor Confidence Breakdown
            </h4>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Self-attested heuristic analysis & link structure
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              background: tierStyle.bg,
              border: tierStyle.border,
              color: tierStyle.color,
              boxShadow: tierStyle.glow,
              fontWeight: 800,
              fontSize: '11px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}
          >
            <Award size={13} /> {ratingTier}
          </span>
          <div
            style={{
              fontSize: '1.4rem',
              fontWeight: 900,
              color: 'var(--accent-purple)',
              letterSpacing: '-0.03em',
              lineHeight: 1
            }}
          >
            {totalScore}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>/100</span>
          </div>
        </div>
      </div>

      {/* 4 Factor Gauges */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: 'var(--space-2)' }}>
        {factorList.map(factor => {
          const percentage = Math.round((factor.score / factor.max) * 100);
          return (
            <div key={factor.label} style={{ fontSize: 'var(--text-xs)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{factor.label}</span>
                <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                  {factor.score}/{factor.max} <span style={{ color: 'var(--accent-cyan)', marginLeft: '2px' }}>({percentage}%)</span>
                </span>
              </div>

              {/* Progress bar */}
              <div
                style={{
                  height: '7px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--bg-surface-glass)',
                  border: '1px solid var(--border-subtle)',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${percentage}%`,
                    borderRadius: 'var(--radius-full)',
                    background: 'linear-gradient(90deg, var(--accent-purple), var(--accent-cyan))',
                    transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                />
              </div>

              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                {factor.details}
              </div>
            </div>
          );
        })}
      </div>

      {/* Verified Attributes & Hashtags Footer */}
      {(verifiedAttributes && verifiedAttributes.length > 0 || detectedHashtags && detectedHashtags.length > 0) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginTop: 'var(--space-4)',
            paddingTop: 'var(--space-3)',
            borderTop: '1px solid var(--border-subtle)'
          }}
        >
          {verifiedAttributes && verifiedAttributes.length > 0 && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {verifiedAttributes.map(attr => (
                <span
                  key={attr}
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--accent-green)',
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-full)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <CheckCircle2 size={12} /> {attr}
                </span>
              ))}
            </div>
          )}

          {detectedHashtags && detectedHashtags.length > 0 && (
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {detectedHashtags.map(tag => (
                <span
                  key={tag}
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--accent-purple)',
                    backgroundColor: 'rgba(109, 61, 245, 0.12)',
                    border: '1px solid rgba(109, 61, 245, 0.25)',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-sm)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px'
                  }}
                >
                  <Sparkles size={10} /> {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
