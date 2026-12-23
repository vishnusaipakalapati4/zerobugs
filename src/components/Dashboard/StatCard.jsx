import { Card } from '../Common/Card';

export function StatCard({ title, value, subtitle, icon: Icon, tone = 'primary', trend }) {
  const tones = {
    primary: 'bg-indigo-500/12 text-indigo-400 border-indigo-500/25',
    safe: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
    suspicious: 'bg-amber-500/12 text-amber-400 border-amber-500/25',
    scam: 'bg-red-500/12 text-red-400 border-red-500/25',
  };

  return (
    <Card hover className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              tones[tone] || tones.primary
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="text-[var(--muted)]">{subtitle}</span>
        {trend && (
          <span className="font-semibold text-[var(--accent)]">{trend}</span>
        )}
      </div>
    </Card>
  );
}
