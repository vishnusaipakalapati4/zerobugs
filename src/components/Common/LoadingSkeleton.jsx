export function LoadingSkeleton({ className = 'h-24 w-full' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] ${className}`}
    />
  );
}
