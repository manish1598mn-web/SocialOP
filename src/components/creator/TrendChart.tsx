import React, { useState } from 'react';
import type { WeeklyTrendDay } from '../../types';
import { TrendingUp } from 'lucide-react';

interface TrendChartProps {
  data: WeeklyTrendDay[];
}

/**
 * A readable y-axis ceiling above a series maximum, with headroom. Rounds up to the next
 * half-magnitude step, so 7 → 8, 3 → 3.5 and 120 → 150. Not exported, so it cannot become
 * a second public surface for a component file.
 */
function axisCeiling(seriesMax: number): number {
  if (seriesMax <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(seriesMax)) / 2;
  return Math.ceil((seriesMax * 1.1) / step) * step;
}

export const TrendChart: React.FC<TrendChartProps> = ({ data }) => {
  const [activeMetric, setActiveMetric] = useState<'both' | 'accepted' | 'completed'>('both');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // `getWeeklyTrend()` returns seven deliberate zeros: the app stores no per-day
  // accept/complete timestamps, so a real daily series cannot be reconstructed. Plotting
  // that against a fixed 400-high axis drew a flat line along the baseline that read as
  // "you had no activity today" — a claim about the days rather than about the data
  // (§8.2). The zeros stay; the chart now says what they mean.
  const hasHistory = data.some(d => d.accepted > 0 || d.completed > 0);

  // A round ceiling above the series maximum rather than a hardcoded 400, so a week with
  // real single-digit activity is legible instead of pinned to the axis floor. `1` when
  // there is nothing to plot, which also keeps the division below safe for empty data.
  const seriesMax = data.reduce((max, d) => Math.max(max, d.accepted, d.completed), 0);
  const maxVal = axisCeiling(seriesMax);

  // SVG Chart Dimensions
  const svgWidth = 600;
  const svgHeight = 220;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 35;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  // Guarded: a one-point (or empty) series would otherwise divide by zero and place the
  // only point at NaN. Latent while the producer always returns seven days, but this is a
  // public component (§8.2).
  const lastIndex = Math.max(1, data.length - 1);

  const getX = (idx: number) => padLeft + (idx / lastIndex) * chartW;
  const getY = (val: number) => padTop + chartH - (val / maxVal) * chartH;

  // Generate smooth SVG paths
  const acceptedPoints = data.map((d, i) => `${getX(i)},${getY(d.accepted)}`).join(' ');
  const completedPoints = data.map((d, i) => `${getX(i)},${getY(d.completed)}`).join(' ');

  const acceptedArea = data.length > 0
    ? `${getX(0)},${getY(0)} ` + data.map((d, i) => `${getX(i)},${getY(d.accepted)}`).join(' ') + ` ${getX(Math.max(0, data.length - 1))},${getY(0)}`
    : '';
  const completedArea = data.length > 0
    ? `${getX(0)},${getY(0)} ` + data.map((d, i) => `${getX(i)},${getY(d.completed)}`).join(' ') + ` ${getX(Math.max(0, data.length - 1))},${getY(0)}`
    : '';

  return (
    <div
      className="card"
      style={{
        padding: 'clamp(18px, 3vw, 24px)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-surface-elevated)',
        border: '1.5px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-md)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%'
      }}
    >
      {/* Chart Header & Metric Filter Toggle */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="var(--accent-purple)" />
            <h3 className="text-h3" style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              7-Day Activity Velocity
            </h3>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Daily challenge engagement and verified completion volume
          </div>
        </div>

        {/* Filter Toggle Buttons */}
        {hasHistory && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--bg-surface-glass)',
              padding: '3px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              gap: '2px'
            }}
          >
            <button
              onClick={() => setActiveMetric('both')}
              style={{
                border: 'none',
                background: activeMetric === 'both' ? 'var(--bg-surface-elevated)' : 'transparent',
                color: activeMetric === 'both' ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: activeMetric === 'both' ? 800 : 600,
                fontSize: '11px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                boxShadow: activeMetric === 'both' ? '0 2px 6px rgba(0,0,0,0.2)' : 'none',
                transition: 'all 0.15s'
              }}
            >
              All
            </button>
            <button
              onClick={() => setActiveMetric('accepted')}
              style={{
                border: 'none',
                background: activeMetric === 'accepted' ? 'var(--bg-surface-elevated)' : 'transparent',
                color: activeMetric === 'accepted' ? 'var(--accent-magenta)' : 'var(--text-muted)',
                fontWeight: activeMetric === 'accepted' ? 800 : 600,
                fontSize: '11px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                boxShadow: activeMetric === 'accepted' ? '0 2px 6px rgba(0,0,0,0.2)' : 'none',
                transition: 'all 0.15s'
              }}
            >
              Accepted
            </button>
            <button
              onClick={() => setActiveMetric('completed')}
              style={{
                border: 'none',
                background: activeMetric === 'completed' ? 'var(--bg-surface-elevated)' : 'transparent',
                color: activeMetric === 'completed' ? 'var(--accent-green)' : 'var(--text-muted)',
                fontWeight: activeMetric === 'completed' ? 800 : 600,
                fontSize: '11px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                boxShadow: activeMetric === 'completed' ? '0 2px 6px rgba(0,0,0,0.2)' : 'none',
                transition: 'all 0.15s'
              }}
            >
              Completed
            </button>
          </div>
        )}
      </div>

      {!hasHistory && (
        <div
          style={{
            padding: '24px 20px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--bg-surface-glass)',
            border: '1px dashed var(--border-subtle)',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            textAlign: 'center'
          }}
        >
          No daily history is recorded yet. Accepted and completed counts are tracked as
          running totals, not by day — so there is no seven-day series to plot. The totals
          elsewhere on this dashboard are the real figures.
        </div>
      )}

      {/* SVG Chart Graphic */}
      {hasHistory && (
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          >
            <defs>
              {/* Gradients for area fills */}
              <linearGradient id="acceptedAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-magenta)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--accent-magenta)" stopOpacity="0.0" />
              </linearGradient>

              <linearGradient id="completedAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-green)" stopOpacity="0.3" />
                <stop offset="100%" stopColor="var(--accent-green)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines */}
            {[0, 0.33, 0.66, 1].map((ratio, i) => {
              const y = padTop + chartH * ratio;
              return (
                <line
                  key={i}
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              );
            })}

            {/* Area Fills */}
            {(activeMetric === 'both' || activeMetric === 'accepted') && (
              <polygon points={acceptedArea} fill="url(#acceptedAreaGrad)" />
            )}

            {(activeMetric === 'both' || activeMetric === 'completed') && (
              <polygon points={completedArea} fill="url(#completedAreaGrad)" />
            )}

            {/* Polylines */}
            {(activeMetric === 'both' || activeMetric === 'accepted') && (
              <polyline
                points={acceptedPoints}
                fill="none"
                stroke="var(--accent-magenta)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {(activeMetric === 'both' || activeMetric === 'completed') && (
              <polyline
                points={completedPoints}
                fill="none"
                stroke="var(--accent-green)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data Points & Interactive Columns */}
            {data.map((d, i) => {
              const x = getX(i);
              const yAcc = getY(d.accepted);
              const yComp = getY(d.completed);
              const isHovered = hoveredIndex === i;

              return (
                <g key={i} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                  {/* Transparent hit area column for mouse over */}
                  <rect
                    x={x - chartW / (data.length * 2)}
                    y={padTop}
                    width={chartW / data.length}
                    height={chartH}
                    fill="transparent"
                    style={{ cursor: 'pointer' }}
                  />

                  {isHovered && (
                    <line
                      x1={x}
                      y1={padTop}
                      x2={x}
                      y2={padTop + chartH}
                      stroke="var(--accent-purple)"
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                    />
                  )}

                  {(activeMetric === 'both' || activeMetric === 'accepted') && (
                    <circle
                      cx={x}
                      cy={yAcc}
                      r={isHovered ? 6 : 4}
                      fill="var(--accent-magenta)"
                      stroke="var(--bg-surface-elevated)"
                      strokeWidth="2"
                      style={{ transition: 'r 0.15s ease' }}
                    />
                  )}

                  {(activeMetric === 'both' || activeMetric === 'completed') && (
                    <circle
                      cx={x}
                      cy={yComp}
                      r={isHovered ? 6 : 4}
                      fill="var(--accent-green)"
                      stroke="var(--bg-surface-elevated)"
                      strokeWidth="2"
                      style={{ transition: 'r 0.15s ease' }}
                    />
                  )}

                  {/* X Axis Day Label */}
                  <text
                    x={x}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    fill={isHovered ? 'var(--accent-purple)' : 'var(--text-muted)'}
                    fontSize="11"
                    fontWeight={isHovered ? '800' : '600'}
                  >
                    {d.day}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Hover Tooltip Overlay */}
          {hoveredIndex !== null && data[hoveredIndex] && (
            <div
              style={{
                position: 'absolute',
                top: '12px',
                left: `${(hoveredIndex / lastIndex) * 80 + 10}%`,
                transform: 'translateX(-50%)',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--border-medium)',
                backdropFilter: 'blur(16px)',
                fontSize: '11px',
                pointerEvents: 'none',
                zIndex: 10,
                minWidth: '120px'
              }}
            >
              <div style={{ fontWeight: 800, color: 'var(--text-muted)', marginBottom: '4px' }}>
                {data[hoveredIndex].day} ({data[hoveredIndex].date})
              </div>
              {(activeMetric === 'both' || activeMetric === 'accepted') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-magenta)', fontWeight: 700 }}>Accepted:</span>
                  <span style={{ fontWeight: 800 }}>{data[hoveredIndex].accepted}</span>
                </div>
              )}
              {(activeMetric === 'both' || activeMetric === 'completed') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>Completed:</span>
                  <span style={{ fontWeight: 800 }}>{data[hoveredIndex].completed}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Legend Footer */}
      {hasHistory && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            paddingTop: '8px',
            borderTop: '1px solid var(--border-subtle)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent-magenta)', display: 'inline-block' }} />
            <span>Missions Accepted</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent-green)', display: 'inline-block' }} />
            <span>Missions Completed</span>
          </div>
        </div>
      )}
    </div>
  );
};
