export function Badge({ children, variant = 'neutral', className = '' }) {
  const styles = {
    safe: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/25',
    suspicious: 'bg-amber-500/12 text-amber-500 border-amber-500/25',
    scam: 'bg-red-500/12 text-red-500 border-red-500/25',
    uncertain: 'bg-slate-500/15 text-slate-300 border-slate-400/30',
    primary: 'bg-indigo-500/12 text-indigo-400 border-indigo-500/25',
    accent: 'bg-cyan-500/12 text-cyan-400 border-cyan-500/25',
    neutral: 'bg-[var(--surface-secondary)] text-[var(--muted)] border-[var(--border)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${
        styles[variant] || styles.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function ClassificationBadge({ classification, size = 'sm' }) {
  const normalized = (classification || 'UNCERTAIN').toUpperCase();

  let variant = 'uncertain';
  let dotColor = 'bg-slate-400';

  if (normalized === 'HIGH RISK' || normalized === 'SCAM') {
    variant = 'scam';
    dotColor = 'bg-red-500';
  } else if (normalized === 'MEDIUM RISK' || normalized === 'SUSPICIOUS') {
    variant = 'suspicious';
    dotColor = 'bg-amber-500';
  } else if (normalized === 'LOW RISK' || normalized === 'SAFE') {
    variant = 'safe';
    dotColor = 'bg-emerald-500';
  }

  return (
    <Badge
      variant={variant}
      className={size === 'lg' ? 'px-3.5 py-1 text-sm' : ''}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {normalized}
    </Badge>
  );
}
