import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Search, Sun, CheckCheck, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../Common/Logo';
import { ClassificationBadge } from '../Common/Badge';

export function Topbar({ onOpenMobileNav }) {
  const { theme, toggleTheme, history, settings, notifications, markAllNotificationsRead } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => n.unread).length;

  const searchResults = searchQuery.trim()
    ? history
        .filter(
          (item) =>
            item.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.detectedLanguage.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.classification.toLowerCase().includes(searchQuery.toLowerCase()),
        )
        .slice(0, 5)
    : [];

  useEffect(() => {
    function handleOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const initials = (settings.profileName || 'User')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="inline-flex lg:hidden items-center justify-center rounded-xl p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="lg:hidden">
          <Logo compact />
        </Link>

        {/* Global Search */}
        <div ref={searchRef} className="relative hidden sm:block w-72 md:w-96">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search analyzed messages, languages..."
            aria-label="Search analyzed messages"
            className="h-9 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
          />

          {searchOpen && searchQuery.trim() && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] shadow-2xl overflow-hidden z-40">
              <div className="px-3 py-2 border-b border-[var(--border)] flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  History Matches ({searchResults.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate('/history');
                  }}
                  className="text-xs text-[var(--primary)] hover:underline inline-flex items-center gap-1"
                >
                  Open History <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              {searchResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-xs text-[var(--muted)]">
                  No saved scans match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate('/history', { state: { highlightId: item.id } });
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[var(--surface-secondary)] transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[var(--text)] truncate font-telugu">
                          {item.message}
                        </p>
                        <p className="text-[11px] text-[var(--muted)] mt-0.5">
                          {item.detectedLanguage} · Risk {item.riskScore}/100
                        </p>
                      </div>
                      <ClassificationBadge classification={item.classification} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/analyzer"
          className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)]/14 border border-[var(--primary)]/30 px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
        >
          Quick Analyze
        </Link>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Toggle notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--accent)]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] shadow-2xl overflow-hidden z-40">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                <span className="text-xs font-semibold text-[var(--text)]">
                  System Notices ({unreadCount} unread)
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--primary)] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark read
                </button>
              </div>
              <div className="divide-y divide-[var(--border)] max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 text-xs ${n.unread ? 'bg-[var(--primary)]/5' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text)]">{n.title}</span>
                      <span className="text-[10px] text-[var(--muted)] shrink-0">{n.time}</span>
                    </div>
                    <p className="mt-1 text-[var(--muted)] leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
        </button>

        {/* User Avatar */}
        <Link
          to="/settings"
          title={`${settings.profileName} — Settings`}
          className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] pl-1.5 pr-2.5 py-1 hover:border-[var(--primary)]/40 transition-colors"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--primary)] text-xs font-bold text-white">
            {initials || 'TS'}
          </div>
          <div className="hidden xl:block text-left leading-tight">
            <p className="text-xs font-semibold text-[var(--text)] truncate max-w-[110px]">
              {settings.profileName}
            </p>
            <p className="text-[10px] text-[var(--muted)]">Analyst</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
