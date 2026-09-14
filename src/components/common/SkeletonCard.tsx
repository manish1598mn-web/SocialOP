import React from 'react';

export type SkeletonType = 'hero' | 'card' | 'list' | 'notification' | 'profile' | 'activity' | 'stats';

export interface SkeletonCardProps {
  type?: SkeletonType;
  count?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  type = 'card',
  count = 1,
  className = '',
  style
}) => {
  const renderSingle = (key: number) => {
    switch (type) {
      case 'hero':
        return (
          <div
            key={key}
            className={`card skeleton-shimmer ${className}`}
            style={{
              height: '400px',
              width: '100%',
              borderRadius: 'var(--radius-2xl)',
              padding: 'var(--space-8)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: '1px solid var(--color-border)',
              ...style
            }}
          >
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                <div style={{ width: '80px', height: '24px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.4)' }} />
                <div style={{ width: '60px', height: '24px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.3)' }} />
              </div>
              <div style={{ width: '85%', height: '36px', borderRadius: '10px', background: 'rgba(200, 200, 220, 0.4)', marginBottom: '16px' }} />
              <div style={{ width: '65%', height: '20px', borderRadius: '6px', background: 'rgba(200, 200, 220, 0.3)', marginBottom: '12px' }} />
              <div style={{ width: '50%', height: '16px', borderRadius: '6px', background: 'rgba(200, 200, 220, 0.25)' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
              <div style={{ flex: 1, height: '48px', borderRadius: '16px', background: 'rgba(200, 200, 220, 0.4)' }} />
              <div style={{ width: '100px', height: '48px', borderRadius: '16px', background: 'rgba(200, 200, 220, 0.25)' }} />
            </div>
          </div>
        );

      case 'list':
        return (
          <div
            key={key}
            className={`card skeleton-shimmer ${className}`}
            style={{
              height: '68px',
              width: '100%',
              borderRadius: 'var(--radius-xl)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              border: '1px solid var(--color-border)',
              marginBottom: '8px',
              ...style
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(200, 200, 220, 0.4)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ width: '65%', height: '16px', borderRadius: '6px', background: 'rgba(200, 200, 220, 0.4)', marginBottom: '6px' }} />
                <div style={{ width: '40%', height: '12px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.25)' }} />
              </div>
            </div>
            <div style={{ width: '70px', height: '26px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.3)' }} />
          </div>
        );

      case 'notification':
        return (
          <div
            key={key}
            className={`card skeleton-shimmer ${className}`}
            style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius-xl)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              border: '1px solid var(--color-border)',
              marginBottom: '10px',
              ...style
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ width: '60px', height: '18px', borderRadius: '999px', background: 'rgba(200, 200, 220, 0.4)' }} />
              <div style={{ width: '40px', height: '14px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.25)' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(200, 200, 220, 0.4)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ width: '75%', height: '15px', borderRadius: '5px', background: 'rgba(200, 200, 220, 0.4)', marginBottom: '6px' }} />
                <div style={{ width: '90%', height: '12px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.25)' }} />
              </div>
            </div>
          </div>
        );

      case 'profile':
        return (
          <div
            key={key}
            className={`card skeleton-shimmer ${className}`}
            style={{
              borderRadius: 'var(--radius-2xl)',
              overflow: 'hidden',
              border: '1px solid var(--color-border)',
              paddingBottom: 'var(--space-6)',
              ...style
            }}
          >
            <div style={{ height: '120px', width: '100%', background: 'rgba(200, 200, 220, 0.35)' }} />
            <div style={{ padding: '0 var(--space-6)', marginTop: '-40px' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(200, 200, 220, 0.6)', border: '4px solid white', marginBottom: '14px' }} />
              <div style={{ width: '45%', height: '24px', borderRadius: '8px', background: 'rgba(200, 200, 220, 0.4)', marginBottom: '8px' }} />
              <div style={{ width: '25%', height: '14px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.25)', marginBottom: '16px' }} />
              <div style={{ width: '80%', height: '14px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.3)', marginBottom: '24px' }} />
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ width: '90px', height: '36px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.35)' }} />
                <div style={{ width: '90px', height: '36px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.35)' }} />
                <div style={{ width: '90px', height: '36px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.35)' }} />
              </div>
            </div>
          </div>
        );

      case 'activity':
        return (
          <div
            key={key}
            className={`card skeleton-shimmer ${className}`}
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-xl)',
              display: 'flex',
              gap: '14px',
              border: '1px solid var(--color-border)',
              marginBottom: '12px',
              ...style
            }}
          >
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'rgba(200, 200, 220, 0.5)', marginTop: '4px', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ width: '55%', height: '16px', borderRadius: '5px', background: 'rgba(200, 200, 220, 0.4)' }} />
                <div style={{ width: '50px', height: '12px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.25)' }} />
              </div>
              <div style={{ width: '80%', height: '14px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.25)', marginBottom: '8px' }} />
              <div style={{ width: '100%', height: '56px', borderRadius: '10px', background: 'rgba(200, 200, 220, 0.2)' }} />
            </div>
          </div>
        );

      case 'stats':
        return (
          <div
            key={key}
            className={`card skeleton-shimmer ${className}`}
            style={{
              height: '110px',
              borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-4)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: '1px solid var(--color-border)',
              ...style
            }}
          >
            <div style={{ width: '50%', height: '14px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.3)' }} />
            <div style={{ width: '70%', height: '32px', borderRadius: '8px', background: 'rgba(200, 200, 220, 0.45)' }} />
            <div style={{ width: '40%', height: '12px', borderRadius: '4px', background: 'rgba(200, 200, 220, 0.25)' }} />
          </div>
        );

      case 'card':
      default:
        return (
          <div
            key={key}
            className={`card skeleton-shimmer ${className}`}
            style={{
              height: '240px',
              borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-6)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              ...style
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ width: '80px', height: '24px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.4)' }} />
                <div style={{ width: '50px', height: '24px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.3)' }} />
              </div>
              <div style={{ width: '90%', height: '22px', borderRadius: '8px', background: 'rgba(200, 200, 220, 0.4)', marginBottom: '12px' }} />
              <div style={{ width: '70%', height: '16px', borderRadius: '6px', background: 'rgba(200, 200, 220, 0.3)' }} />
            </div>
            <div style={{ width: '100%', height: '40px', borderRadius: '12px', background: 'rgba(200, 200, 220, 0.4)' }} />
          </div>
        );
    }
  };

  if (count <= 1) {
    return renderSingle(0);
  }

  return (
    <>
      {Array.from({ length: count }, (_, idx) => renderSingle(idx))}
    </>
  );
};
