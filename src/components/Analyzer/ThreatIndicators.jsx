import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Badge } from '../Common/Badge';

export function HighlightedMessage({ message, matchedSpans = [] }) {
  if (!matchedSpans || matchedSpans.length === 0) {
    return (
      <p className="text-sm sm:text-base leading-relaxed text-[var(--text)] font-telugu whitespace-pre-wrap">
        {message}
      </p>
    );
  }

  // Build non-overlapping segments from matched spans
  const lowerMsg = message.toLowerCase();
  const ranges = [];

  for (const span of matchedSpans) {
    if (!span.text) continue;
    const needle = span.text.toLowerCase();
    let startIdx = 0;
    while (startIdx < lowerMsg.length) {
      const found = lowerMsg.indexOf(needle, startIdx);
      if (found === -1) break;
      const end = found + needle.length;
      const overlaps = ranges.some((r) => !(end <= r.start || found >= r.end));
      if (!overlaps) {
        ranges.push({
          start: found,
          end,
          severity: span.severity,
          category: span.category,
        });
      }
      startIdx = end;
    }
  }

  ranges.sort((a, b) => a.start - b.start);

  const parts = [];
  let cursor = 0;
  ranges.forEach((range, idx) => {
    if (range.start > cursor) {
      parts.push(<span key={`t-${idx}`}>{message.slice(cursor, range.start)}</span>);
    }
    const highlightCls =
      range.severity === 'safe'
        ? 'bg-emerald-500/18 text-emerald-400 border-b border-emerald-500/60'
        : range.severity === 'high'
          ? 'bg-red-500/20 text-red-400 border-b border-red-500/70'
          : 'bg-amber-500/20 text-amber-400 border-b border-amber-500/70';

    parts.push(
      <mark
        key={`m-${idx}`}
        title={range.category}
        className={`rounded px-1 py-0.5 font-semibold ${highlightCls}`}
      >
        {message.slice(range.start, range.end)}
      </mark>,
    );
    cursor = range.end;
  });

  if (cursor < message.length) {
    parts.push(<span key="tail">{message.slice(cursor)}</span>);
  }

  return (
    <p className="text-sm sm:text-base leading-relaxed text-[var(--text)] font-telugu whitespace-pre-wrap">
      {parts}
    </p>
  );
}

export function ThreatIndicators({ indicators = [] }) {
  return (
    <div className="space-y-2.5">
      {indicators.map((item, index) => {
        const isSafe = item.severity === 'safe';
        const isHigh = item.severity === 'high';
        const Icon = isSafe ? CheckCircle2 : isHigh ? ShieldAlert : AlertTriangle;
        const iconColor = isSafe
          ? 'text-emerald-400'
          : isHigh
            ? 'text-red-400'
            : 'text-amber-400';

        const badgeVariant = isSafe ? 'safe' : isHigh ? 'scam' : 'suspicious';

        return (
          <div
            key={`${item.label}-${index}`}
            className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/65 px-3.5 py-2.5"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} />
              <span className="text-xs sm:text-sm text-[var(--text)] leading-snug">
                {item.label}
              </span>
            </div>
            <Badge variant={badgeVariant} className="shrink-0">
              {item.category}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}
