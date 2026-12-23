import { NavLink, Link } from 'react-router-dom';
import { ArrowUpRight, Cpu } from 'lucide-react';
import { Logo } from '../Common/Logo';
import { NAV_ITEMS } from './navItems';

export function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border)] bg-[var(--surface)] z-30">
      <div className="flex h-16 items-center px-5 border-b border-[var(--border)]">
        <Link to="/" className="focus-visible:outline-none">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1" aria-label="Sidebar Navigation">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[var(--primary)]/14 text-[var(--text)] border border-[var(--primary)]/30 shadow-xs'
                    : 'text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 transition-colors ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="rounded-md bg-[var(--accent)]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--border)] space-y-3">
        <div className="rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
            <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
            ML Backend Active
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
            TF-IDF + Logistic Regression served via FastAPI. Ready for future XLM-R / IndicBERT upgrade.
          </p>
        </div>

        <Link
          to="/"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] transition-colors"
        >
          <span>Product Landing Page</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </aside>
  );
}
