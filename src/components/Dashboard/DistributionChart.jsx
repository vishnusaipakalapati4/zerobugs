import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Card } from '../Common/Card';

export function DistributionChart({ safeCount, suspiciousCount, scamCount }) {
  const data = [
    { name: 'Safe', value: safeCount, color: '#22C55E' },
    { name: 'Suspicious', value: suspiciousCount, color: '#F59E0B' },
    { name: 'Scam', value: scamCount, color: '#EF4444' },
  ];

  const total = safeCount + suspiciousCount + scamCount || 1;

  return (
    <Card className="p-5 flex flex-col">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-[var(--text)]">
          Detection Distribution
        </h3>
        <p className="text-xs text-[var(--muted)]">
          Safe vs Suspicious vs Scam breakdown
        </p>
      </div>

      <div className="relative h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value} (${Math.round((value / total) * 100)}%)`, name]}
              contentStyle={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border-strong)',
                borderRadius: '12px',
                fontSize: '12px',
                color: 'var(--text)',
              }}
              itemStyle={{ color: 'var(--text)' }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-[var(--text)]">{total}</span>
          <span className="text-[11px] text-[var(--muted)]">Total Scans</span>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 border-t border-[var(--border)] pt-4">
        {data.map((item) => {
          const pct = Math.round((item.value / total) * 100);
          return (
            <div key={item.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium text-[var(--text)]">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[var(--muted)]">{item.value}</span>
                <span className="font-semibold text-[var(--text)] w-9 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
