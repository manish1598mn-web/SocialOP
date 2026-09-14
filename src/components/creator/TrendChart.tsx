import React, { useState } from 'react';
import type { WeeklyTrendDay } from '../../types';
import { TrendingUp } from 'lucide-react';

interface TrendChartProps {
  data: WeeklyTrendDay[];
}

export const TrendChart: React.FC<TrendChartProps> = ({ data }) => {
  const [activeMetric, setActiveMetric] = useState<'both' | 'accepted' | 'completed'>('both');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxVal = Math.max(...data.map(d => Math.max(d.accepted, d.completed)), 400);

  // SVG Chart Dimensions
  const svgWidth = 600;
  const svgHeight = 220;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 35;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const getX = (idx: number) => padLeft + (idx / (data.length - 1)) * chartW;
  const getY = (val: number) => padTop + chartH - (val / maxVal) * chartH;

  // Generate smooth SVG paths
  const acceptedPoints = data.map((d, i) => `${getX(i)},${getY(d.accepted)}`).join(' ');
  const completedPoints = data.map((d, i) => `${getX(i)},${getY(d.completed)}`).join(' ');

  const acceptedArea = `${getX(0)},${getY(0)} ` + data.map((d, i) => `${getX(i)},${getY(d.accepted)}`).join(' ') + ` ${getX(data.length - 1)},${getY(0)}`;
  const completedArea = `${getX(0)},${getY(0)} ` + data.map((d, i) => `${getX(i)},${getY(d.completed)}`).join(' ') + ` ${getX(data.length - 1)},${getY(0)}`;

  return (
    <div
      className="card"
      style={{
        padding: 'clamp(18px, 3vw, 24px)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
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
            <TrendingUp size={18} color="var(--color-primary)" />
            <h3 className="text-h3" style={{ margin: 0, fontSize: '1.1rem' }}>
              7-Day Activity Velocity
            </h3>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
            Daily challenge engagement and verified completion volume
          </div>
        </div>

        {/* Filter Toggle Buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--color-bg)',
            padding: '3px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            gap: '2px'
          }}
        >
          <button
            onClick={() => setActiveMetric('both')}
            style={{
              border: 'none',
              background: activeMetric === 'both' ? 'var(--color-surface)' : 'transparent',
              color: activeMetric === 'both' ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              fontWeight: activeMetric === 'both' ? 800 : 600,
              fontSize: '11px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              boxShadow: activeMetric === 'both' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            All
          </button>
          <button
            onClick={() => setActiveMetric('accepted')}
            style={{
              border: 'none',
              background: activeMetric === 'accepted' ? 'var(--color-surface)' : 'transparent',
              color: activeMetric === 'accepted' ? 'var(--color-pink)' : 'var(--color-text-muted)',
              fontWeight: activeMetric === 'accepted' ? 800 : 600,
              fontSize: '11px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              boxShadow: activeMetric === 'accepted' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            Accepted
          </button>
          <button
            onClick={() => setActiveMetric('completed')}
            style={{
              border: 'none',
              background: activeMetric === 'completed' ? 'var(--color-surface)' : 'transparent',
              color: activeMetric === 'completed' ? '#10B981' : 'var(--color-text-muted)',
              fontWeight: activeMetric === 'completed' ? 800 : 600,
              fontSize: '11px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              boxShadow: activeMetric === 'completed' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            Completed
          </button>
        </div>
      </div>

      {/* SVG Chart Graphic */}
      <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        >
          <defs>
            {/* Gradients for area fills */}
            <linearGradient id="acceptedAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EC4899" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="completedAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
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
                stroke="var(--color-border)"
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
              stroke="#EC4899"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {(activeMetric === 'both' || activeMetric === 'completed') && (
            <polyline
              points={completedPoints}
              fill="none"
              stroke="#10B981"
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
                    stroke="var(--color-primary)"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                )}

                {(activeMetric === 'both' || activeMetric === 'accepted') && (
                  <circle
                    cx={x}
                    cy={yAcc}
                    r={isHovered ? 6 : 4}
                    fill="#EC4899"
                    stroke="var(--color-surface)"
                    strokeWidth="2"
                    style={{ transition: 'r 0.15s ease' }}
                  />
                )}

                {(activeMetric === 'both' || activeMetric === 'completed') && (
                  <circle
                    cx={x}
                    cy={yComp}
                    r={isHovered ? 6 : 4}
                    fill="#10B981"
                    stroke="var(--color-surface)"
                    strokeWidth="2"
                    style={{ transition: 'r 0.15s ease' }}
                  />
                )}

                {/* X Axis Day Label */}
                <text
                  x={x}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  fill={isHovered ? 'var(--color-primary)' : 'var(--color-text-muted)'}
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
              left: `${(hoveredIndex / (data.length - 1)) * 80 + 10}%`,
              transform: 'translateX(-50%)',
              background: 'rgba(15, 12, 34, 0.95)',
              color: 'white',
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              fontSize: '11px',
              pointerEvents: 'none',
              zIndex: 10,
              minWidth: '120px'
            }}
          >
            <div style={{ fontWeight: 800, color: 'rgba(255, 255, 255, 0.7)', marginBottom: '4px' }}>
              {data[hoveredIndex].day} ({data[hoveredIndex].date})
            </div>
            {(activeMetric === 'both' || activeMetric === 'accepted') && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ color: '#F472B6', fontWeight: 700 }}>Accepted:</span>
                <span style={{ fontWeight: 800 }}>{data[hoveredIndex].accepted}</span>
              </div>
            )}
            {(activeMetric === 'both' || activeMetric === 'completed') && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ color: '#34D399', fontWeight: 700 }}>Completed:</span>
                <span style={{ fontWeight: 800 }}>{data[hoveredIndex].completed}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          fontSize: '11px',
          color: 'var(--color-text-secondary)',
          fontWeight: 600,
          paddingTop: '8px',
          borderTop: '1px solid var(--color-border)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#EC4899', display: 'inline-block' }} />
          <span>Missions Accepted</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
          <span>Missions Completed</span>
        </div>
      </div>
    </div>
  );
};
