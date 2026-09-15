import { AlertCircle, Lightbulb } from 'lucide-react';

interface DumpReasonsChartProps {
  reasons: Record<string, number>;
}

const REASON_COLORS: Record<string, string> = {
  'Too difficult': '#EF4444',
  'Not interesting': '#F97316',
  "Can't do it right now": '#EAB308',
  'Wrong platform': '#3B82F6',
  'Not comfortable': '#A855F7',
  'Other': '#94A3B8'
};

export const DumpReasonsChart: React.FC<DumpReasonsChartProps> = ({ reasons }) => {
  const totalDumps = Object.values(reasons).reduce((a, b) => a + b, 0) || 1;
  const sortedEntries = Object.entries(reasons).sort(([, a], [, b]) => b - a);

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
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} color="var(--color-orange)" />
            <h3 className="text-h3" style={{ margin: 0, fontSize: '1.1rem' }}>
              Why Challengers Dumped
            </h3>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
            Aggregated feedback from challengers who skipped your missions
          </div>
        </div>

        <span
          style={{
            fontSize: '11px',
            fontWeight: 800,
            padding: '3px 8px',
            borderRadius: '999px',
            background: 'var(--color-bg)',
            color: 'var(--color-text-secondary)',
            border: '1px solid var(--color-border)'
          }}
        >
          {totalDumps} total skips
        </span>
      </div>

      {/* Horizontal Bar Breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {sortedEntries.map(([reason, count]) => {
          const percent = Math.round((count / totalDumps) * 100);
          const color = REASON_COLORS[reason] || '#6D3DF5';

          return (
            <div key={reason} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-text-primary)' }}>{reason}</span>
                <span style={{ color: 'var(--color-text-secondary)', fontWeight: 700 }}>
                  {count} ({percent}%)
                </span>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '8px',
                  borderRadius: '999px',
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    width: `${Math.max(4, percent)}%`,
                    height: '100%',
                    background: color,
                    borderRadius: '999px',
                    transition: 'width 0.4s ease'
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Actionable Creator Retention Tip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          padding: '12px 14px',
          borderRadius: 'var(--radius-lg)',
          background: 'rgba(109, 61, 245, 0.08)',
          border: '1px solid rgba(109, 61, 245, 0.2)',
          fontSize: '12px',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.4
        }}
      >
        <Lightbulb size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          Challenges under <strong>5 min</strong> with <strong>3 or fewer steps</strong> have a <strong>38% higher completion rate</strong>.
        </div>
      </div>
    </div>
  );
};
