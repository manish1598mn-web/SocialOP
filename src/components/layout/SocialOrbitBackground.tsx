import React, { memo } from 'react';

/**
 * SocialOrbitBackground — Dual-Cosmos Gravitational Topography & Astrometrical Skeleton
 *
 * Provides two distinct, tailor-crafted visual atmospheres:
 *
 * 1. DEEP SPACE DARK MODE (.bg-dark-only):
 *    - Curvilinear Gravitational Isobars (Multi-frequency flow splines)
 *    - Keplerian Inclined Orbits (3D rotated elliptical trajectories)
 *    - Astrometrical Telemetry (Degree ticks, coordinate crosshairs, radar dial)
 *    - Harmonic Resonance Nodes & Glowing Beacons
 *    - Deep Cosmic Dust Lanes
 *
 * 2. ORIGINAL LIGHT MODE (.bg-light-only):
 *    - Luminous Ethereal Silk Topography (Soft organic fluid gradient ribbons)
 *    - Gentle Flowing Isobar Contours (Clean, daylight-calibrated aesthetic curves)
 *    - Harmonic Golden-Ratio Ripples (Continuous zen-like wave rings, no harsh radar)
 *    - Prismatic Celestial Diamond Stars & Micro-Stardust (Delicate ✦ glyphs)
 *    - Sunlit Atmospheric Light Pools (Morning amber, lavender mist, spring aqua)
 *
 * Fully GPU-accelerated, zero canvas overhead, instant CSS theme switching.
 */
export const SocialOrbitBackground: React.FC = memo(() => {
  return (
    <div
      className="social-orbit-bg-root"
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at 50% 15%, var(--bg-space) 0%, var(--bg-space-deep) 100%)',
        transform: 'translate3d(0, 0, 0)',
        WebkitBackfaceVisibility: 'hidden',
      }}
    >
      {/* Primary Curvy Vector Canvas */}
      <svg
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
      >
        <defs>
          {/* =============================================================== */}
          {/* Dark Mode Filters & Gradients                                   */}
          {/* =============================================================== */}
          <filter id="bg-glow-purple" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="bg-glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="bg-glow-magenta" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="flow-gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--bg-wave-primary)" stopOpacity="0.8" />
            <stop offset="50%" stopColor="var(--bg-wave-secondary)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--bg-wave-tertiary)" stopOpacity="0.75" />
          </linearGradient>

          <linearGradient id="flow-gradient-reverse" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--bg-wave-secondary)" stopOpacity="0.75" />
            <stop offset="60%" stopColor="var(--bg-wave-primary)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--bg-wave-tertiary)" stopOpacity="0.6" />
          </linearGradient>

          {/* =============================================================== */}
          {/* Light Mode Silk Topography & Ethereal Gradients                */}
          {/* =============================================================== */}
          <linearGradient id="light-silk-primary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D3DF5" stopOpacity="0.05" />
            <stop offset="45%" stopColor="#00D2B4" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#FF4D8D" stopOpacity="0.035" />
          </linearGradient>

          <linearGradient id="light-silk-secondary" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF8A3D" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#6D3DF5" stopOpacity="0.035" />
            <stop offset="100%" stopColor="#2979FF" stopOpacity="0.03" />
          </linearGradient>

          <linearGradient id="light-contour-primary" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6D3DF5" stopOpacity="0.24" />
            <stop offset="50%" stopColor="#00D2B4" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FF4D8D" stopOpacity="0.20" />
          </linearGradient>

          <linearGradient id="light-contour-secondary" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#00D2B4" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#6D3DF5" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#FF8A3D" stopOpacity="0.18" />
          </linearGradient>

          <linearGradient id="light-ripple-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D3DF5" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#00D2B4" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#FF8A3D" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* =================================================================== */}
        {/* LIGHT MODE: Ethereal Organic Silk Topography & Harmonics             */}
        {/* Clean, elegant, fluid daylight cosmos (No harsh radar or crosses)    */}
        {/* =================================================================== */}
        <g className="bg-light-only">
          {/* Ethereal Silk Topography Fluid Ribbon 1 */}
          <path
            d="M -120,240 C 260,90 540,360 920,200 C 1240,70 1480,280 1720,150 L 1720,540 C 1460,700 1160,470 880,620 C 540,810 220,560 -120,680 Z"
            fill="url(#light-silk-primary)"
          />

          {/* Ethereal Silk Topography Fluid Ribbon 2 (Lower Wave) */}
          <path
            d="M -120,620 C 320,480 660,700 1040,540 C 1360,420 1560,590 1720,510 L 1720,860 C 1420,950 1120,780 840,900 C 480,1020 180,820 -120,920 Z"
            fill="url(#light-silk-secondary)"
          />

          {/* Primary Silk Flow Contour Ridge */}
          <path
            d="M -120,240 C 260,90 540,360 920,200 C 1240,70 1480,280 1720,150"
            fill="none"
            stroke="url(#light-contour-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Harmonic Contour Echo 1 */}
          <path
            d="M -120,275 C 260,125 540,395 920,235 C 1240,105 1480,315 1720,185"
            fill="none"
            stroke="#6D3DF5"
            strokeWidth="1.2"
            strokeDasharray="10 12"
            strokeOpacity="0.18"
          />

          {/* Harmonic Contour Echo 2 (Subtle) */}
          <path
            d="M -120,310 C 260,160 540,430 920,270 C 1240,140 1480,350 1720,220"
            fill="none"
            stroke="#00D2B4"
            strokeWidth="1.0"
            strokeDasharray="4 14"
            strokeOpacity="0.14"
          />

          {/* Lower Counter-Tidal Flow Ridge */}
          <path
            d="M -120,620 C 320,480 660,700 1040,540 C 1360,420 1560,590 1720,510"
            fill="none"
            stroke="url(#light-contour-secondary)"
            strokeWidth="2.0"
            strokeLinecap="round"
          />

          {/* Lower Tidal Echo Contour */}
          <path
            d="M -120,660 C 320,520 660,740 1040,580 C 1360,460 1560,630 1720,550"
            fill="none"
            stroke="#FF8A3D"
            strokeWidth="1.2"
            strokeDasharray="8 12"
            strokeOpacity="0.16"
          />

          {/* Transverse Graceful Swell Arc */}
          <path
            d="M 80,-40 C 360,320 720,640 1260,800 C 1480,870 1640,910 1740,940"
            fill="none"
            stroke="#FF4D8D"
            strokeWidth="1.4"
            strokeDasharray="16 16"
            strokeOpacity="0.15"
          />

          {/* Zen Golden-Ratio Harmonic Ripples — Epicenter Alpha at (1140, 360) */}
          <g>
            <circle cx="1140" cy="360" r="70" fill="none" stroke="url(#light-ripple-stroke)" strokeWidth="1.2" strokeOpacity="0.28" />
            <circle cx="1140" cy="360" r="140" fill="none" stroke="url(#light-ripple-stroke)" strokeWidth="1.0" strokeOpacity="0.22" strokeDasharray="6 6" />
            <circle cx="1140" cy="360" r="230" fill="none" stroke="url(#light-ripple-stroke)" strokeWidth="0.8" strokeOpacity="0.15" />
            <circle cx="1140" cy="360" r="340" fill="none" stroke="url(#light-ripple-stroke)" strokeWidth="0.7" strokeOpacity="0.10" strokeDasharray="4 8" />
          </g>

          {/* Zen Golden-Ratio Harmonic Ripples — Epicenter Beta at (380, 680) */}
          <g>
            <circle cx="380" cy="680" r="60" fill="none" stroke="#00D2B4" strokeWidth="1.2" strokeOpacity="0.24" />
            <circle cx="380" cy="680" r="120" fill="none" stroke="#00D2B4" strokeWidth="1.0" strokeOpacity="0.18" strokeDasharray="5 5" />
            <circle cx="380" cy="680" r="190" fill="none" stroke="#00D2B4" strokeWidth="0.8" strokeOpacity="0.12" />
          </g>

          {/* Prismatic Celestial Diamond Stars (✦ Delicate Geometric Sparkles) */}
          {[
            { x: 340, y: 220, s: 7, fill: '#6D3DF5', op: 0.38 },
            { x: 820, y: 150, s: 6, fill: '#00D2B4', op: 0.36 },
            { x: 1340, y: 230, s: 8, fill: '#FF4D8D', op: 0.38 },
            { x: 560, y: 720, s: 6, fill: '#FF8A3D', op: 0.35 },
            { x: 1440, y: 640, s: 7, fill: '#2979FF', op: 0.32 },
            { x: 1040, y: 790, s: 5, fill: '#6D3DF5', op: 0.32 },
            { x: 220, y: 820, s: 6, fill: '#00D2B4', op: 0.30 },
            { x: 1220, y: 460, s: 5, fill: '#FF8A3D', op: 0.30 },
          ].map((star, idx) => (
            <path
              key={`light-star-${idx}`}
              d={`M ${star.x},${star.y - star.s} Q ${star.x},${star.y} ${star.x + star.s},${star.y} Q ${star.x},${star.y} ${star.x},${star.y + star.s} Q ${star.x},${star.y} ${star.x - star.s},${star.y} Q ${star.x},${star.y} ${star.x},${star.y - star.s} Z`}
              fill={star.fill}
              opacity={star.op}
              className="bg-telemetry-twinkle"
            />
          ))}

          {/* Delicate Daylight Pearlescent Micro-Specks */}
          {[
            { cx: 200, cy: 300, r: 1.4, fill: '#6D3DF5' },
            { cx: 480, cy: 190, r: 1.2, fill: '#00D2B4' },
            { cx: 720, cy: 260, r: 1.3, fill: '#FF4D8D' },
            { cx: 960, cy: 180, r: 1.2, fill: '#FFB800' },
            { cx: 1220, cy: 220, r: 1.4, fill: '#2979FF' },
            { cx: 1540, cy: 580, r: 1.3, fill: '#00D2B4' },
            { cx: 1360, cy: 810, r: 1.4, fill: '#6D3DF5' },
            { cx: 1100, cy: 830, r: 1.2, fill: '#FFB800' },
            { cx: 460, cy: 790, r: 1.4, fill: '#FF4D8D' },
            { cx: 180, cy: 660, r: 1.2, fill: '#2979FF' },
          ].map((speck, i) => (
            <circle
              key={`light-speck-${i}`}
              cx={speck.cx}
              cy={speck.cy}
              r={speck.r}
              fill={speck.fill}
              opacity="0.35"
              className="bg-telemetry-twinkle"
            />
          ))}
        </g>

        {/* =================================================================== */}
        {/* DARK MODE: Deep Space Gravitational Topography & Radar Cosmos       */}
        {/* Keplerian orbits, telemetry crosshairs, compass dial & beacon halos */}
        {/* =================================================================== */}
        <g className="bg-dark-only">
          {/* Gravitational Topography Manifold */}
          <g className="bg-wave-drift">
            {/* Wave Alpha 1 (Primary High Ridge - Thicker) */}
            <path
              d="M -120,280 C 280,120 520,440 880,260 C 1180,130 1420,380 1720,210"
              fill="none"
              stroke="url(#flow-gradient-primary)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Wave Alpha 2 (Harmonic Isobar Contour +35px) */}
            <path
              d="M -120,315 C 280,155 520,475 880,295 C 1180,165 1420,415 1720,245"
              fill="none"
              stroke="var(--bg-contour-subtle)"
              strokeWidth="1.8"
              strokeDasharray="6 8"
            />

            {/* Wave Alpha 3 (Sub-Harmonic Echo +70px) */}
            <path
              d="M -120,350 C 280,190 520,510 880,330 C 1180,200 1420,450 1720,280"
              fill="none"
              stroke="var(--bg-contour-subtle)"
              strokeWidth="1.4"
              strokeDasharray="3 10"
            />

            {/* Wave Beta 1 (Counter-Harmonic Tidal Wave - Thicker) */}
            <path
              d="M -100,700 C 240,840 560,570 940,740 C 1260,880 1490,620 1720,710"
              fill="none"
              stroke="url(#flow-gradient-reverse)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            {/* Wave Beta 2 (Tidal Echo Contour +40px) */}
            <path
              d="M -100,740 C 240,880 560,610 940,780 C 1260,920 1490,660 1720,750"
              fill="none"
              stroke="var(--bg-contour-subtle)"
              strokeWidth="1.8"
              strokeDasharray="8 10"
            />

            {/* Wave Gamma (Transverse Diagonal Crossing Swell - Thicker) */}
            <path
              d="M 60,-60 C 320,340 680,680 1240,840 C 1460,910 1620,950 1740,980"
              fill="none"
              stroke="var(--bg-wave-tertiary)"
              strokeWidth="2.0"
              strokeDasharray="14 14"
              opacity="0.8"
            />

            {/* Wave Delta (Fine Curvilinear Latitude Filament) */}
            <path
              d="M -100,520 C 380,420 720,600 1140,490 C 1380,430 1560,560 1720,500"
              fill="none"
              stroke="var(--bg-contour-subtle)"
              strokeWidth="1.5"
              strokeDasharray="4 12"
            />
          </g>

          {/* Inclined Keplerian Orbital Skeletons */}
          <g id="bg-keplerian-orbits">
            <ellipse
              cx="800"
              cy="490"
              rx="580"
              ry="250"
              transform="rotate(-16 800 490)"
              fill="none"
              stroke="var(--bg-orbit-accent)"
              strokeWidth="2.4"
              strokeDasharray="8 10"
              opacity="var(--bg-orbit-opacity, 0.85)"
            />

            <ellipse
              cx="800"
              cy="490"
              rx="840"
              ry="370"
              transform="rotate(22 800 490)"
              fill="none"
              stroke="var(--bg-orbit-stroke)"
              strokeWidth="2.0"
              strokeDasharray="4 14"
              opacity="0.9"
            />

            <ellipse
              cx="800"
              cy="490"
              rx="1140"
              ry="530"
              transform="rotate(-7 800 490)"
              fill="none"
              stroke="var(--bg-orbit-stroke)"
              strokeWidth="1.6"
              strokeDasharray="16 18"
              opacity="0.75"
            />

            <ellipse
              cx="800"
              cy="490"
              rx="340"
              ry="150"
              transform="rotate(12 800 490)"
              fill="none"
              stroke="var(--bg-orbit-accent)"
              strokeWidth="1.4"
              strokeDasharray="2 6"
              opacity="0.65"
            />
          </g>

          {/* Astrometrical Navigation & Telemetry Markings */}
          <g id="bg-telemetry-skeleton" className="bg-telemetry-twinkle">
            {[
              { x: 340, y: 240 },
              { x: 1260, y: 260 },
              { x: 620, y: 690 },
              { x: 1380, y: 740 },
              { x: 220, y: 820 },
              { x: 980, y: 160 },
              { x: 740, y: 350 },
              { x: 1480, y: 440 },
            ].map((pt, i) => (
              <g key={`cross-${i}`} transform={`translate(${pt.x}, ${pt.y})`}>
                <line x1="-6" y1="0" x2="6" y2="0" stroke="var(--bg-telemetry-color)" strokeWidth="1.4" />
                <line x1="0" y1="-6" x2="0" y2="6" stroke="var(--bg-telemetry-color)" strokeWidth="1.4" />
                <circle cx="0" cy="0" r="1.5" fill="var(--bg-telemetry-color)" />
              </g>
            ))}

            <text x="210" y="475" fill="var(--bg-telemetry-color)" fontSize="10" fontFamily="monospace" fontWeight="700" opacity="0.8">
              180° W
            </text>
            <text x="1370" y="475" fill="var(--bg-telemetry-color)" fontSize="10" fontFamily="monospace" fontWeight="700" opacity="0.8">
              000° E
            </text>
            <text x="790" y="225" fill="var(--bg-telemetry-color)" fontSize="10" fontFamily="monospace" fontWeight="700" opacity="0.8">
              090° N
            </text>
            <text x="790" y="765" fill="var(--bg-telemetry-color)" fontSize="10" fontFamily="monospace" fontWeight="700" opacity="0.8">
              270° S
            </text>

            <circle cx="800" cy="490" r="22" fill="none" stroke="var(--bg-telemetry-dim)" strokeWidth="1.2" strokeDasharray="3 4" />
            <line x1="786" y1="490" x2="814" y2="490" stroke="var(--bg-telemetry-dim)" strokeWidth="1.2" />
            <line x1="800" y1="476" x2="800" y2="504" stroke="var(--bg-telemetry-dim)" strokeWidth="1.2" />
          </g>

          {/* Harmonic Resonance Focal Points & Ripple Halos */}
          <g id="bg-focal-ripples">
            <g transform="translate(480, 360)">
              <circle cx="0" cy="0" r="9" fill="none" stroke="var(--bg-ripple-glow)" strokeWidth="1.8" />
              <circle cx="0" cy="0" r="20" fill="none" stroke="var(--bg-ripple-glow)" strokeWidth="1.4" strokeDasharray="3 5" opacity="0.8" />
              <circle cx="0" cy="0" r="34" fill="none" stroke="var(--bg-ripple-glow)" strokeWidth="1.0" strokeDasharray="2 8" opacity="0.55" />
              <polygon points="0,-5 5,0 0,5 -5,0" fill="var(--accent-purple)" opacity="0.9" />
            </g>

            <g transform="translate(1160, 440)">
              <circle cx="0" cy="0" r="9" fill="none" stroke="var(--bg-wave-secondary)" strokeWidth="1.8" />
              <circle cx="0" cy="0" r="20" fill="none" stroke="var(--bg-wave-secondary)" strokeWidth="1.4" strokeDasharray="4 6" opacity="0.75" />
              <circle cx="0" cy="0" r="32" fill="none" stroke="var(--bg-wave-secondary)" strokeWidth="1.0" strokeDasharray="2 8" opacity="0.5" />
              <polygon points="0,-5 5,0 0,5 -5,0" fill="var(--accent-cyan)" opacity="0.9" />
            </g>

            <g transform="translate(780, 715)">
              <circle cx="0" cy="0" r="8" fill="none" stroke="var(--bg-wave-tertiary)" strokeWidth="1.6" />
              <circle cx="0" cy="0" r="18" fill="none" stroke="var(--bg-wave-tertiary)" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.75" />
              <circle cx="0" cy="0" r="3" fill="var(--accent-magenta)" />
            </g>
          </g>

          {/* Dynamic Social Mission Beacons & Satellite Stardust */}
          <g id="bg-stellar-beacons">
            <g transform="translate(310, 420)">
              <circle r="7.5" fill="var(--accent-purple)" filter="url(#bg-glow-purple)" opacity="0.9" />
              <circle r="3" fill="#FFFFFF" />
              <circle r="1.2" fill="var(--accent-purple)" />
            </g>

            <g transform="translate(1300, 460)">
              <circle r="7" fill="var(--accent-cyan)" filter="url(#bg-glow-cyan)" opacity="0.85" />
              <circle r="2.8" fill="#FFFFFF" />
              <circle r="1" fill="var(--accent-cyan)" />
            </g>

            <g transform="translate(570, 210)">
              <circle r="6.5" fill="var(--accent-magenta)" filter="url(#bg-glow-magenta)" opacity="0.85" />
              <circle r="2.5" fill="#FFFFFF" />
            </g>

            <g transform="translate(1030, 690)">
              <circle r="6" fill="var(--accent-gold)" opacity="0.85" />
              <circle r="2.2" fill="#FFFFFF" />
            </g>

            <g transform="translate(1440, 280)">
              <circle r="5" fill="var(--accent-blue)" opacity="0.75" />
              <circle r="1.8" fill="#FFFFFF" />
            </g>

            {[
              { cx: 160, cy: 320, r: 1.5, fill: 'var(--accent-purple)' },
              { cx: 420, cy: 180, r: 1.2, fill: 'var(--accent-cyan)' },
              { cx: 690, cy: 260, r: 1.4, fill: 'var(--accent-magenta)' },
              { cx: 910, cy: 190, r: 1.2, fill: 'var(--accent-gold)' },
              { cx: 1190, cy: 220, r: 1.5, fill: 'var(--accent-blue)' },
              { cx: 1520, cy: 620, r: 1.3, fill: 'var(--accent-cyan)' },
              { cx: 1350, cy: 820, r: 1.4, fill: 'var(--accent-purple)' },
              { cx: 1110, cy: 810, r: 1.2, fill: 'var(--accent-gold)' },
              { cx: 490, cy: 780, r: 1.5, fill: 'var(--accent-magenta)' },
              { cx: 190, cy: 650, r: 1.2, fill: 'var(--accent-blue)' },
            ].map((star, i) => (
              <circle
                key={`stardust-${i}`}
                cx={star.cx}
                cy={star.cy}
                r={star.r}
                fill={star.fill}
                opacity="0.65"
                className="bg-telemetry-twinkle"
              />
            ))}
          </g>
        </g>
      </svg>

      {/* =================================================================== */}
      {/* Flowing Curvy Atmospheric Glow Pools                                 */}
      {/* =================================================================== */}
      {/* Dark Mode Nebulae */}
      <div className="bg-dark-only">
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            right: '-5%',
            width: '650px',
            height: '600px',
            borderRadius: '50% 40% 60% 50%',
            background: 'radial-gradient(ellipse at 60% 40%, var(--bg-nebula-a) 0%, transparent 70%)',
            filter: 'blur(95px)',
            transform: 'rotate(-25deg)',
            opacity: 0.9,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-15%',
            left: '-8%',
            width: '700px',
            height: '650px',
            borderRadius: '60% 50% 50% 40%',
            background: 'radial-gradient(ellipse at 40% 60%, var(--bg-nebula-b) 0%, transparent 70%)',
            filter: 'blur(100px)',
            transform: 'rotate(18deg)',
            opacity: 0.85,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '30%',
            left: '35%',
            width: '450px',
            height: '450px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, var(--bg-nebula-c) 0%, transparent 65%)',
            filter: 'blur(80px)',
            opacity: 0.65,
          }}
        />
      </div>

      {/* Light Mode Sunlit Atmospheric Radiance */}
      <div className="bg-light-only">
        {/* Morning Amber Sunbeam in Top-Right */}
        <div
          style={{
            position: 'absolute',
            top: '-5%',
            right: '-5%',
            width: '620px',
            height: '560px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 184, 0, 0.09) 0%, rgba(255, 138, 61, 0.04) 50%, transparent 70%)',
            filter: 'blur(90px)',
            opacity: 0.9,
          }}
        />
        {/* Soft Lavender Mist on Center-Left */}
        <div
          style={{
            position: 'absolute',
            top: '25%',
            left: '-6%',
            width: '580px',
            height: '540px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(109, 61, 245, 0.07) 0%, rgba(255, 77, 141, 0.03) 55%, transparent 70%)',
            filter: 'blur(85px)',
            opacity: 0.85,
          }}
        />
        {/* Fresh Spring Aqua Breeze at Bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: '-10%',
            right: '20%',
            width: '640px',
            height: '480px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0, 210, 180, 0.06) 0%, transparent 65%)',
            filter: 'blur(80px)',
            opacity: 0.8,
          }}
        />
      </div>

      {/* Perimeter Depth Vignette & Optical Depth Feather */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 50% 50%, transparent 58%, var(--bg-vignette) 100%)',
        }}
      />
    </div>
  );
});

SocialOrbitBackground.displayName = 'SocialOrbitBackground';

