import { motion } from 'framer-motion';

export function RiskIndicator({ score, classification, scores }) {
  const norm = (classification || 'UNCERTAIN').toUpperCase();

  let color = '#94A3B8';
  let label = 'Uncertain Prediction';

  if (norm === 'HIGH RISK' || norm === 'SCAM') {
    color = '#EF4444';
    label = 'High Risk — SCAM';
  } else if (norm === 'MEDIUM RISK' || norm === 'SUSPICIOUS') {
    color = '#F59E0B';
    label = 'Medium Risk — SUSPICIOUS';
  } else if (norm === 'LOW RISK' || norm === 'SAFE') {
    color = '#22C55E';
    label = 'Low Risk — SAFE';
  }

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - ((score || 0) / 100) * circumference;

  const scoreRows = scores
    ? [
        { key: 'SCAM', val: scores.SCAM ?? 0, bar: 'bg-red-500' },
        { key: 'SUSPICIOUS', val: scores.SUSPICIOUS ?? 0, bar: 'bg-amber-500' },
        { key: 'SAFE', val: scores.SAFE ?? 0, bar: 'bg-emerald-500' },
      ]
    : null;

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="var(--surface-elevated)"
              strokeWidth="8"
            />
            <motion.circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-extrabold text-[var(--text)]">{score}</span>
            <span className="text-[10px] font-medium text-[var(--muted)]">/ 100</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            ML Model Output
          </p>
          <p className="text-base font-bold text-[var(--text)] mt-0.5">{label}</p>
          <p className="text-[11px] text-[var(--muted)] mt-1">
            Uncalibrated Logistic Regression scores — not guaranteed fraud probabilities.
          </p>
        </div>
      </div>

      {scoreRows && (
        <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
          {scoreRows.map((row) => (
            <div key={row.key} className="flex items-center gap-2 text-[11px]">
              <span className="w-20 font-semibold text-[var(--muted)]">{row.key}</span>
              <div className="flex-1 h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                <div
                  className={`h-full rounded-full ${row.bar}`}
                  style={{ width: `${Math.round(row.val * 100)}%` }}
                />
              </div>
              <span className="w-10 text-right font-mono-code font-semibold text-[var(--text)]">
                {(row.val * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
