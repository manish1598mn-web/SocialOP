import React, { useState, useMemo, useRef, useEffect } from 'react';
import { OrbitLogo } from './OrbitLogo';
import { challengeService } from '../../services/challengeService';
import { getCategoryColor } from '../../utils/colors';
import { useApp } from '../../context/AppContext';

interface OrbitNodeData {
  id: string;
  label: string;
  category?: string;
  color: string;
  angle: number; // degrees
  radius: number; // px from center
  type: 'challenge' | 'activity' | 'creator';
  detail: string;
  targetId?: string;
}

interface SocialOrbitProps {
  size?: number;
  className?: string;
}

const DEFAULT_NODES: OrbitNodeData[] = [
  { id: 'n1', label: 'Comedy POV', category: 'fun', color: 'var(--accent-orange)', angle: 30, radius: 125, type: 'challenge', detail: '14.2K Orbiters' },
  { id: 'n2', label: '60s Fitness', category: 'fitness', color: 'var(--accent-cyan)', angle: 105, radius: 130, type: 'challenge', detail: '8.9K Completed' },
  { id: 'n3', label: 'Color Match', category: 'creative', color: 'var(--accent-magenta)', angle: 195, radius: 120, type: 'challenge', detail: 'Trending #1' },
  { id: 'n4', label: 'Viral Duet', category: 'social', color: 'var(--accent-blue)', angle: 285, radius: 135, type: 'challenge', detail: '5.1K Submissions' },

  // Outer Orbit Activity
  { id: 'n5', label: 'Verified ✓', color: 'var(--accent-green)', angle: 65, radius: 185, type: 'activity', detail: 'Proof approved +100 XP' },
  { id: 'n6', label: '@alex created', color: 'var(--accent-purple)', angle: 150, radius: 190, type: 'creator', detail: 'New wildcard mission' },
  { id: 'n7', label: 'Streak 🔥 14d', color: 'var(--accent-gold)', angle: 240, radius: 180, type: 'activity', detail: 'Streak Titan Unlocked' },
  { id: 'n8', label: 'Proof Submitted', color: 'var(--accent-blue)', angle: 335, radius: 195, type: 'activity', detail: 'TikTok video link' },
];

export const SocialOrbit: React.FC<SocialOrbitProps> = ({ size = 460, className = '' }) => {
  const { navigateTo, activeChallenge } = useApp();
  const [hoveredNode, setHoveredNode] = useState<OrbitNodeData | null>(null);

  // Responsive Container Auto-Measurement (Scales gracefully to any viewport)
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const parent = containerRef.current.parentElement || containerRef.current;
    const updateSize = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width > 0) {
        setMeasuredWidth(rect.width);
      }
    };
    updateSize();

    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(entries => {
          for (const entry of entries) {
            if (entry.contentRect.width > 0) {
              setMeasuredWidth(entry.contentRect.width);
            }
          }
        })
      : null;

    if (ro) ro.observe(parent);
    window.addEventListener('resize', updateSize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Compute effective size and mathematical scaling ratios. The 16px inset keeps the
  // outermost pills from pressing against the column edge once the orbit is full width.
  const effectiveSize = Math.max(280, Math.min(size, measuredWidth ? Math.min(size, measuredWidth - 16) : size));
  const center = effectiveSize / 2;
  const scale = effectiveSize / 460;
  const isCompact = scale < 0.8;
  const coreSize = Math.max(76, Math.min(108, Math.round(108 * scale)));

  // Unified Pointer (Mouse + Touch) Drag Rotation (Phase 11)
  const [rotationOffset, setRotationOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartAngle = useRef<number | null>(null);
  const currentRotation = useRef(0);

  const getPointerAngle = (clientX: number, clientY: number) => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const angle = getPointerAngle(e.clientX, e.clientY);
    dragStartAngle.current = angle - currentRotation.current;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartAngle.current === null) return;
    const angle = getPointerAngle(e.clientX, e.clientY);
    const newRotation = angle - dragStartAngle.current;
    currentRotation.current = newRotation;
    setRotationOffset(newRotation);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartAngle.current = null;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Fallback
    }
  };

  // Dynamically compute nodes based on real challenge pool if available
  const nodes = useMemo<OrbitNodeData[]>(() => {
    try {
      const liveChallenges = challengeService.getTrendingChallenges().slice(0, 4);
      if (liveChallenges.length < 2) return DEFAULT_NODES;

      const angles = [30, 105, 195, 285];
      const dynamicInner: OrbitNodeData[] = liveChallenges.map((c, idx) => ({
        id: c.id,
        label: c.title.length > 22 ? `${c.title.slice(0, 21)}…` : c.title,
        category: c.category,
        color: getCategoryColor(c.category).color,
        angle: angles[idx % angles.length],
        radius: 125 + (idx % 2) * 8,
        type: 'challenge',
        detail: `${c.acceptedCount + c.completedCount} Orbiters`,
        targetId: c.id,
      }));

      // Outer activity nodes
      const outerNodes = DEFAULT_NODES.filter(n => n.type !== 'challenge');
      return [...dynamicInner, ...outerNodes];
    } catch {
      return DEFAULT_NODES;
    }
  }, []);

  const handleNodeClick = (node: OrbitNodeData) => {
    if (node.targetId) {
      navigateTo('challenge-detail', node.targetId);
    } else if (node.type === 'activity') {
      navigateTo('showcase');
    } else {
      navigateTo('discovery');
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`social-orbit-container ${className}`}
      style={{
        position: 'relative',
        width: `${effectiveSize}px`,
        height: `${effectiveSize}px`,
        maxWidth: '100%',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        touchAction: 'none'
      }}
      role="region"
      aria-label="Interactive Tilted Social Orbit Network"
    >
      {/* Background Tilted & Curvy Orbital Rings (SVG) */}
      <svg
        width={effectiveSize}
        height={effectiveSize}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <radialGradient id="hero-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.45" />
            <stop offset="60%" stopColor="var(--accent-cyan)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>

          {/* Curvy Wave & Orbit Stroke Gradients */}
          <linearGradient id="hero-inner-orbit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.9" />
            <stop offset="50%" stopColor="var(--accent-cyan)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--accent-magenta)" stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id="hero-outer-orbit" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-magenta)" stopOpacity="0.8" />
            <stop offset="50%" stopColor="var(--accent-purple)" stopOpacity="0.65" />
            <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0.75" />
          </linearGradient>

          <linearGradient id="hero-curvy-wave" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.15" />
            <stop offset="50%" stopColor="var(--accent-purple)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--accent-magenta)" stopOpacity="0.25" />
          </linearGradient>

          <linearGradient id="hero-saturn-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-purple-light)" stopOpacity="0.95" />
            <stop offset="60%" stopColor="var(--color-primary)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.9" />
          </linearGradient>

          {/* Pure-blur line filters. The orbit strokes used to be dashed, which read
              as stitched rather than gravitational; they are continuous now and rendered
              as soft light trails. stdDeviation tracks `scale`, so the blur stays
              optically even at every container size the ResizeObserver reports. */}
          <filter id="orbit-blur-wave" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={Math.max(1.6, 3.4 * scale)} />
          </filter>
          <filter id="orbit-blur-ring" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={Math.max(1.2, 2.4 * scale)} />
          </filter>
          <filter id="orbit-blur-soft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={Math.max(0.9, 1.6 * scale)} />
          </filter>
        </defs>

        {/* Center Gravitational Core Glow */}
        <circle cx={center} cy={center} r={96 * scale} fill="url(#hero-core-glow)" />

        {/* Curvy Transverse Gravitational Wave Arc (Slices gracefully across hero) */}
        <path
          d={`M ${center - 200 * scale},${center + 45 * scale} C ${center - 85 * scale},${center - 75 * scale} ${center + 85 * scale},${center + 85 * scale} ${center + 200 * scale},${center - 35 * scale}`}
          fill="none"
          stroke="url(#hero-curvy-wave)"
          strokeWidth="3.2"
          strokeLinecap="round"
          filter="url(#orbit-blur-wave)"
          opacity="0.75"
        />

        {/* Curvy Secondary Harmonic Contour Wave */}
        <path
          d={`M ${center - 180 * scale},${center + 70 * scale} C ${center - 70 * scale},${center - 50 * scale} ${center + 95 * scale},${center + 110 * scale} ${center + 180 * scale},${center - 15 * scale}`}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="2.2"
          filter="url(#orbit-blur-wave)"
          opacity="0.5"
        />

        {/* Tilted Inner Orbit Path (Inclined at -22° - Thicker & Bolder) */}
        <ellipse
          cx={center}
          cy={center}
          rx={138 * scale}
          ry={82 * scale}
          transform={`rotate(-22 ${center} ${center})`}
          fill="none"
          stroke="url(#hero-inner-orbit)"
          strokeWidth="3"
          filter="url(#orbit-blur-ring)"
          opacity="0.85"
        />

        {/* Tilted Outer Orbit Path (Counter-inclined at +26° - Thicker & Bolder) */}
        <ellipse
          cx={center}
          cy={center}
          rx={196 * scale}
          ry={120 * scale}
          transform={`rotate(26 ${center} ${center})`}
          fill="none"
          stroke="url(#hero-outer-orbit)"
          strokeWidth="2.8"
          filter="url(#orbit-blur-ring)"
          opacity="0.75"
        />

        {/* Tilted Planetary Core Ring (Encircling central planet at -22°) */}
        <ellipse
          cx={center}
          cy={center}
          rx={74 * scale}
          ry={25 * scale}
          transform={`rotate(-22 ${center} ${center})`}
          fill="none"
          stroke="url(#hero-saturn-glow)"
          strokeWidth="3.2"
          filter="url(#orbit-blur-soft)"
          opacity="0.85"
        />
        <ellipse
          cx={center}
          cy={center}
          rx={84 * scale}
          ry={29 * scale}
          transform={`rotate(-22 ${center} ${center})`}
          fill="none"
          stroke="var(--accent-purple-light)"
          strokeWidth="1.8"
          filter="url(#orbit-blur-soft)"
          opacity="0.55"
        />

        {/* Dual Satellite Particle Orbiters on Tilted Keplerian Path */}
        {[0, 180].map((phase, idx) => {
          const tRad = ((-22 * Math.PI) / 180);
          const curAngle = (((rotationOffset * 0.75) + phase + 45) * Math.PI) / 180;
          const pXPrime = 138 * scale * Math.cos(curAngle);
          const pYPrime = 82 * scale * Math.sin(curAngle);
          const pX = center + (pXPrime * Math.cos(tRad) - pYPrime * Math.sin(tRad));
          const pY = center + (pXPrime * Math.sin(tRad) + pYPrime * Math.cos(tRad));
          return (
            <g key={`satellite-${idx}`}>
              <circle
                cx={pX}
                cy={pY}
                r={Math.max(2.5, 4 * scale)}
                fill={idx === 0 ? 'var(--accent-cyan)' : 'var(--accent-magenta)'}
                filter={idx === 0 ? 'drop-shadow(0 0 6px var(--accent-cyan))' : 'drop-shadow(0 0 6px var(--accent-magenta))'}
              />
              <circle
                cx={pX}
                cy={pY}
                r={Math.max(1, 1.8 * scale)}
                fill="#ffffff"
              />
            </g>
          );
        })}
      </svg>

      {/* Central Core: SocialOP Planetary Core */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: `${coreSize}px`,
          height: `${coreSize}px`,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, var(--bg-surface-elevated) 0%, var(--bg-space) 100%)',
          border: '2px solid var(--border-glow)',
          boxShadow: 'var(--shadow-orbit), inset 0 0 24px rgba(109, 61, 245, 0.35)',
          cursor: 'pointer',
          transition: 'var(--transition-smooth)',
        }}
      >
        <OrbitLogo size={Math.max(24, Math.round(36 * Math.max(0.72, scale)))} showText={false} />
        <span
          style={{
            marginTop: '3px',
            fontSize: `${Math.max(9, Math.round(11 * Math.max(0.8, scale)))}px`,
            fontWeight: 800,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-primary)',
          }}
        >
          SocialOP
        </span>
      </div>

      {/* Orbiting Activity & Challenge Nodes on 3D Tilted Ellipses */}
      {nodes.map((node) => {
        const rad = ((node.angle + rotationOffset) * Math.PI) / 180;
        const isInner = node.radius < 155;
        const a = (isInner ? 138 : 196) * scale;
        const b = (isInner ? 82 : 120) * scale;
        const tiltDeg = isInner ? -22 : 26;
        const tiltRad = (tiltDeg * Math.PI) / 180;

        // Position on unrotated ellipse
        const xPrime = a * Math.cos(rad);
        const yPrime = b * Math.sin(rad);

        // 3D Rotated Cartesian Projection
        const x = center + (xPrime * Math.cos(tiltRad) - yPrime * Math.sin(tiltRad));
        const y = center + (xPrime * Math.sin(tiltRad) + yPrime * Math.cos(tiltRad));

        const isHovered = hoveredNode?.id === node.id;
        const isActiveMission = Boolean(activeChallenge && node.targetId === activeChallenge.id);

        // Natural depth effect: nodes in foreground (yPrime >= 0) pass in front of central core (z-index 10)
        const isInForeground = yPrime >= 0;
        const depthZIndex = isActiveMission ? 35 : isHovered ? 30 : isInForeground ? 22 : 8;
        const depthScale = isActiveMission ? 1.12 : isHovered ? 1.15 : isInForeground ? 1.03 : 0.94;
        const depthOpacity = isInForeground ? 1 : 0.88;

        return (
          <div
            key={node.id}
            onClick={() => handleNodeClick(node)}
            onMouseEnter={() => setHoveredNode(node)}
            onMouseLeave={() => setHoveredNode(null)}
            tabIndex={0}
            role="button"
            aria-label={`${node.label}: ${node.detail}`}
            style={{
              position: 'absolute',
              left: `${x}px`,
              top: `${y}px`,
              transform: `translate(-50%, -50%) scale(${depthScale})`,
              zIndex: depthZIndex,
              opacity: depthOpacity,
              display: 'flex',
              alignItems: 'center',
              gap: isCompact ? '4px' : '7px',
              padding: isCompact ? '4px 9px' : '7px 14px',
              borderRadius: 'var(--radius-full)',
              background: isActiveMission ? 'rgba(255, 77, 141, 0.25)' : 'var(--bg-surface-glass)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: isActiveMission
                ? '2px solid var(--accent-magenta)'
                : `1.5px solid ${isHovered ? node.color : 'var(--border-subtle)'}`,
              boxShadow: isActiveMission
                ? '0 0 24px var(--accent-magenta), 0 0 8px #ffffff'
                : isHovered
                ? `0 0 18px ${node.color}`
                : 'var(--shadow-sm)',
              cursor: isDragging ? 'grabbing' : 'pointer',
              transition: isDragging ? 'none' : 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Glowing Node Dot */}
            <span
              style={{
                width: isCompact ? '6px' : '8px',
                height: isCompact ? '6px' : '8px',
                borderRadius: '50%',
                backgroundColor: isActiveMission ? 'var(--accent-magenta)' : node.color,
                boxShadow: `0 0 10px ${isActiveMission ? 'var(--accent-magenta)' : node.color}`,
                flexShrink: 0,
              }}
            />
            {/* Node Title */}
            <span
              style={{
                fontSize: isCompact ? '10px' : '11px',
                fontWeight: isActiveMission ? 800 : 700,
                color: isActiveMission ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              {isActiveMission ? `🎯 ${node.label}` : node.label}
            </span>
          </div>
        );
      })}

      {/* Hover Info Tooltip Preview */}
      {hoveredNode && (
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            zIndex: 40,
            padding: '6px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-medium)',
            boxShadow: 'var(--shadow-md)',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeIn 0.15s ease',
          }}
        >
          <span style={{ color: hoveredNode.color, fontWeight: 700 }}>● {hoveredNode.label}</span>
          <span>—</span>
          <span>{hoveredNode.detail}</span>
        </div>
      )}
    </div>
  );
};
