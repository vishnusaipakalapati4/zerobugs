import { Eye, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../Common/Card';
import { ClassificationBadge } from '../Common/Badge';

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    });
  } catch {
    return '—';
  }
}

export function RecentAnalyses({ items, onViewDetails }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--border)]">
        <div>
          <h3 className="text-base font-semibold text-[var(--text)]">
            Recent Analyses
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Local demo &amp; user-analyzed message history
          </p>
        </div>
        <Link
          to="/history"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--surface-secondary)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              <th className="py-3 px-5">Message Preview</th>
              <th className="py-3 px-4">Language</th>
              <th className="py-3 px-4">Classification</th>
              <th className="py-3 px-4">Risk Score</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] text-sm">
            {items.slice(0, 6).map((row) => {
              const barColor =
                row.riskScore >= 60
                  ? 'bg-red-500'
                  : row.riskScore >= 30
                    ? 'bg-amber-500'
                    : 'bg-emerald-500';
              return (
                <tr
                  key={row.id}
                  className="hover:bg-[var(--surface-secondary)]/45 transition-colors"
                >
                  <td className="py-3.5 px-5 max-w-xs">
                    <p className="truncate font-medium text-[var(--text)] font-telugu text-xs sm:text-sm">
                      {row.message}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[var(--muted)]">
                    {row.detectedLanguage}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <ClassificationBadge classification={row.classification} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${row.riskScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-[var(--text)]">
                        {row.riskScore}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[var(--muted)]">
                    {formatShortDate(row.timestamp)}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(row)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                      Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
