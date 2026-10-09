import { AlertCircle } from 'lucide-react';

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
  // The `|| 1` this used to carry was a divide-by-zero guard that leaked into the display:
  // the same variable fed the badge below, so every creator with no skips was told
  // "1 total skips" (§8.2). The total is now the real total, and the division is guarded
  // where it happens.
  const totalDumps = Object.values(reasons).reduce((a, b) => a + b, 0);
  // Reasons nobody picked are omitted rather than drawn as 0% bars.
  const sortedEntries = Object.entries(reasons)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a);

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
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} color="var(--accent-orange)" />
            <h3 className="text-h3" style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              Why Challengers Dumped
            </h3>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Aggregated feedback from challengers who skipped your missions
          </div>
        </div>

        <span
          style={{
            fontSize: '11px',
            fontWeight: 800,
            padding: '3px 10px',
            borderRadius: '999px',
            background: 'var(--bg-surface-glass)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          {totalDumps} total {totalDumps === 1 ? 'skip' : 'skips'}
        </span>
      </div>

      {/* Horizontal Bar Breakdown */}
      {totalDumps === 0 ? (
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          No skips recorded yet. When challengers dump your missions and pick a reason, the
          reasons appear here.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {sortedEntries.map(([reason, count]) => {
            const percent = Math.round((count / totalDumps) * 100);
            const color = REASON_COLORS[reason] || 'var(--accent-purple)';

            return (
              <div key={reason} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600 }}>
                  <span style={{ color: 'var(--text-primary)' }}>{reason}</span>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 700 }}>
                    {count} ({percent}%)
                  </span>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: '8px',
                    borderRadius: '999px',
                    background: 'var(--bg-surface-glass)',
                    border: '1px solid var(--border-subtle)',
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
      )}

      {/* A "38% higher completion rate for challenges under 5 min with 3 or fewer
          steps" tip used to sit here. No such analysis exists anywhere in this
          codebase — no step count, no duration bucket, no correlation is measured —
          and the numbers were asserted as fact under a lightbulb icon (§8.2). */}
    </div>
  );
};
