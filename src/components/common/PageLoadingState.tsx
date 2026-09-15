import React from 'react';
import { OrbitLogo } from './OrbitLogo';

/**
 * Suspense fallback shown while a lazily code-split view chunk loads
 * (Phase 10). Intentionally minimal and centered so it reads as a brief
 * transition rather than a full skeleton. Announced politely to assistive tech.
 */
export const PageLoadingState: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    aria-label="Loading"
    style={{
      minHeight: '60vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-4)',
      color: 'var(--color-text-muted)'
    }}
  >
    <div className="anim-pulse" style={{ opacity: 0.9 }}>
      <OrbitLogo size={44} showText={false} />
    </div>
    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, letterSpacing: '0.03em' }}>
      Loading…
    </span>
  </div>
);
