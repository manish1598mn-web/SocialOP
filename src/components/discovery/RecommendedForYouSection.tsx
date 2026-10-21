import React from 'react';
import type { RecommendedChallenge } from '../../services/recommendationService';
import { Button } from '../common/Button';
import { Sparkles, ArrowRight, Compass } from 'lucide-react';
import { getCategoryColor } from '../../utils/colors';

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
              background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-magenta) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 2px 10px rgba(109, 61, 245, 0.4)'
            }}
          >
            <Sparkles size={14} />
          </div>
          <div>
            <h2 className="text-h2" style={{ fontSize: '1.15rem', margin: 0, fontWeight: 800, color: 'var(--text-primary)' }}>
              Recommended For Your Orbit
            </h2>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Ranked by your interests, completed categories & streaks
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
          const catColor = getCategoryColor(challenge.category);

          return (
            <div
              key={challenge.id}
              className="card card-interactive"
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                position: 'relative',
                overflow: 'hidden',
                transition: 'var(--transition-fast)'
              }}
            >
              {/* Category-themed top accent strip */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '2.5px',
                  background: `linear-gradient(90deg, transparent 0%, ${catColor.color} 50%, transparent 100%)`
                }}
              />

              {/* Top Match Badge and Category */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      background: 'rgba(16, 185, 129, 0.12)',
                      color: 'var(--accent-green)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span>●</span>
                    <span>{matchScore}% Match</span>
                  </span>

                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: 'var(--color-primary-light)',
                      backgroundColor: 'rgba(109, 61, 245, 0.18)',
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
                    color: 'var(--text-primary)',
                    margin: '0 0 6px',
                    lineHeight: 1.35
                  }}
                >
                  "{challenge.title}"
                </h3>

                <p
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-secondary)',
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
                    fontSize: '10.5px',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Compass size={11} color={catColor.color} />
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
                  borderTop: '1px solid var(--border-subtle)',
                  marginTop: 'auto'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      fontSize: '10px',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      background: catColor.bg,
                      color: catColor.color,
                      fontWeight: 700,
                      textTransform: 'capitalize'
                    }}
                  >
                    #{challenge.category}
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent-gold)' }}>
                    {challenge.difficulty === 'hard' ? '+150 XP' : challenge.difficulty === 'medium' ? '+100 XP' : '+50 XP'}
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
