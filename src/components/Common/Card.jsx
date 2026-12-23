export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm ${
        hover ? 'transition-all duration-200 hover:border-[var(--primary)]/40 hover:-translate-y-0.5' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
