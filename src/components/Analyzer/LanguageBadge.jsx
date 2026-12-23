import { Languages } from 'lucide-react';

export function LanguageBadge({ language }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
      <Languages className="h-3.5 w-3.5" />
      {language || 'Unknown'}
    </span>
  );
}
