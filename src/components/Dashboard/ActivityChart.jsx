import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card } from '../Common/Card';
import { ACTIVITY_SERIES } from '../../data/dashboardData';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] p-3 shadow-xl text-xs">
      <p className="font-semibold text-[var(--text)] mb-1.5">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--muted)]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[var(--text)]">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ActivityChart() {
  const [range, setRange] = useState('7d');
  const data = ACTIVITY_SERIES[range] || ACTIVITY_SERIES['7d'];

  return (
    <Card className="p-5 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-[var(--text)]">
            Detection Activity
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Simulated daily classification trends (Prototype Demo Data)
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[var(--surface-secondary)] p-1 border border-[var(--border)]">
          {['7d', '14d'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                range === key
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {key.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
            />
            <Line
              type="monotone"
              dataKey="safe"
              name="Safe"
              stroke="#22C55E"
              strokeWidth={2.2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="suspicious"
              name="Suspicious"
              stroke="#F59E0B"
              strokeWidth={2.2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="scam"
              name="Scam"
              stroke="#EF4444"
              strokeWidth={2.4}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
