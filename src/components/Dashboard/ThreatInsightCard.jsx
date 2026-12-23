import { Card } from '../Common/Card';
import { Badge } from '../Common/Badge';

export function ThreatInsightCard({ category }) {
  const variant = category.severity === 'high' ? 'scam' : 'suspicious';
  return (
    <Card hover className="p-4 flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-[var(--text)]">{category.name}</h4>
          <Badge variant={variant}>{category.share}% share</Badge>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
          {category.description}
        </p>
      </div>

      <div className="rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] px-3 py-2">
        <p className="text-[10px] uppercase tracking-wider font-semibold text-[var(--muted)]">
          Illustrative Trigger
        </p>
        <p className="mt-0.5 text-xs font-medium text-[var(--text)] font-telugu truncate">
          &ldquo;{category.samplePhrase}&rdquo;
        </p>
      </div>

      <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--border)]">
        <span className="text-[var(--muted)]">{category.count} demo cases</span>
        <span className="font-semibold text-[var(--accent)]">{category.trend} trend</span>
      </div>
    </Card>
  );
}
