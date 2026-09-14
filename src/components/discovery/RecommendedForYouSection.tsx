import React from 'react';
import type { RecommendedChallenge } from '../../services/recommendationService';
import { Button } from '../common/Button';
import { Sparkles, ArrowRight, Compass } from 'lucide-react';

interface RecommendedForYouSectionProps {
  recommendations: RecommendedChallenge[];
  onAccept: (challengeId: string) => void;
  onExploreAll?: () => void;
}

export const RecommendedForYouSection: React.FC<RecommendedForYouSectionProps> = ({
  recommendations,
  onAccept,
  onExploreAll
}) => {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <section style={{ marginBottom: 'var(--space-6)' }}>
      {/* Section Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-3)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'var(--color-orbit-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(109, 61, 245, 0.3)'
            }}
          >
            <Sparkles size={14} />
          </div>
          <div>
            <h2 className="text-h2" style={{ fontSize: '1.15rem', margin: 0, fontWeight: 800 }}>
              Recommended For Your Orbit
            </h2>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
              Personalized AI match based on your completed categories & skills
            </span>
          </div>
        </div>

        {onExploreAll && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onExploreAll}
            icon={<ArrowRight size={13} />}
            iconPosition="right"
            style={{ fontSize: '11px', padding: '4px 8px' }}
          >
            Explore
          </Button>
        )}
      </div>

      {/* Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 'var(--space-3)'
        }}
      >
        {recommendations.map(item => {
          const { challenge, matchScore, reason, badge } = item;

          return (
            <div
              key={challenge.id}
              className="card card-interactive"
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-xl)',
                border: '1.5px solid var(--color-border)',
                background: 'var(--color-surface)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.2s ease'
              }}
            >
              {/* Subtle top orbit accent border */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: 'var(--color-orbit-gradient)'
                }}
              />

              {/* Top Match Badge and Category */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      background: 'rgba(0, 255, 163, 0.12)',
                      color: 'var(--color-text-primary)',
                      border: '1px solid rgba(0, 255, 163, 0.35)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span style={{ color: 'var(--color-accent-neon)' }}>●</span>
                    <span>{matchScore}% Match</span>
                  </span>

                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                      backgroundColor: 'var(--color-primary-bg)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)'
                    }}
                  >
                    {badge}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: 'var(--text-sm)',
                    fontWeight: 800,
                    color: 'var(--color-text-primary)',
                    margin: '0 0 6px',
                    lineHeight: 1.35
                  }}
                >
                  "{challenge.title}"
                </h3>

                <p
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-secondary)',
                    margin: '0 0 8px',
                    lineHeight: 1.4,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {challenge.description}
                </p>

                {/* Reason Tag */}
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Compass size={11} color="var(--color-primary)" />
                  <span>{reason}</span>
                </div>
              </div>

              {/* Bottom Meta & Accept Action */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '8px',
                  borderTop: '1px solid var(--color-border)',
                  marginTop: 'auto'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="badge" style={{ fontSize: '10px', padding: '2px 6px', background: 'var(--color-bg)', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'capitalize' }}>
                    #{challenge.category}
                  </span>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onAccept(challenge.id)}
                  style={{ fontSize: '11px', padding: '5px 12px' }}
                >
                  Accept
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
