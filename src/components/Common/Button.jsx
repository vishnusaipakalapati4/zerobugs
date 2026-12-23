export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]';

  const variants = {
    primary:
      'bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] shadow-sm shadow-indigo-500/20',
    secondary:
      'bg-[var(--surface-secondary)] text-[var(--text)] border border-[var(--border-strong)] hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)]',
    outline:
      'bg-transparent text-[var(--text)] border border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]',
    ghost:
      'bg-transparent text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-secondary)]',
    danger:
      'bg-red-500/15 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white',
  };

  const sizes = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-5 text-sm font-semibold',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
