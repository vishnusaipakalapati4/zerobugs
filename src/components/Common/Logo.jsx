import { ShieldCheck } from 'lucide-react';

export function Logo({ compact = false, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/15 border border-[var(--primary)]/40 text-[var(--primary)] shadow-sm">
        <ShieldCheck className="h-5 w-5 text-[var(--accent)]" strokeWidth={2.2} />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="text-base font-bold tracking-tight text-[var(--text)]">
              Telugu<span className="text-[var(--primary)]">Shield</span>
            </span>
            <span className="rounded-md bg-[var(--primary)]/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--primary)] border border-[var(--primary)]/25">
              Beta
            </span>
          </div>
          <span className="text-[11px] text-[var(--muted)] mt-0.5">
            Multilingual Scam Defense
          </span>
        </div>
      )}
    </div>
  );
}
