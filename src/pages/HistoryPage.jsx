import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUpDown,
  Copy,
  Eye,
  History as HistoryIcon,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { ClassificationBadge } from '../components/Common/Badge';
import { EmptyState } from '../components/Common/EmptyState';
import { Modal } from '../components/Common/Modal';
import { LanguageBadge } from '../components/Analyzer/LanguageBadge';
import { HighlightedMessage, ThreatIndicators } from '../components/Analyzer/ThreatIndicators';

export function HistoryPage() {
  const { history, removeHistoryEntry, wipeHistory, restoreDemoHistory, showToast } = useApp();
  const location = useLocation();
  const highlightedId = location.state?.highlightId || null;

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [langFilter, setLangFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedItem, setSelectedItem] = useState(() =>
    highlightedId ? history.find((h) => h.id === highlightedId) || null : null,
  );
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const languageOptions = useMemo(() => {
    const langs = new Set(history.map((item) => item.detectedLanguage).filter(Boolean));
    return ['ALL', ...Array.from(langs)];
  }, [history]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history
      .filter((item) => {
        if (statusFilter !== 'ALL') {
          const norm = (item.classification || '').toUpperCase();
          if (statusFilter === 'SCAM' && norm !== 'SCAM' && norm !== 'HIGH RISK') return false;
          if (statusFilter === 'SUSPICIOUS' && norm !== 'SUSPICIOUS' && norm !== 'MEDIUM RISK') return false;
          if (statusFilter === 'SAFE' && norm !== 'SAFE' && norm !== 'LOW RISK') return false;
          if (statusFilter === 'UNCERTAIN' && norm !== 'UNCERTAIN') return false;
        }
        if (langFilter !== 'ALL' && item.detectedLanguage !== langFilter) return false;
        if (
          q &&
          !item.message.toLowerCase().includes(q) &&
          !item.detectedLanguage.toLowerCase().includes(q) &&
          !(item.category || '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') return new Date(a.timestamp) - new Date(b.timestamp);
        if (sortBy === 'risk-desc') return b.riskScore - a.riskScore;
        if (sortBy === 'risk-asc') return a.riskScore - b.riskScore;
        return new Date(b.timestamp) - new Date(a.timestamp);
      });
  }, [history, query, statusFilter, langFilter, sortBy]);

  const handleDelete = (id) => {
    removeHistoryEntry(id);
    if (selectedItem?.id === id) setSelectedItem(null);
    showToast({ title: 'Entry removed from history', variant: 'info' });
  };

  const handleClearAll = () => {
    wipeHistory();
    setConfirmClearOpen(false);
    showToast({ title: 'Detection history cleared', variant: 'info', force: true });
  };

  const handleRestoreDemo = () => {
    restoreDemoHistory();
    showToast({ title: 'Demo history restored', variant: 'success', force: true });
  };

  const handleCopyItem = async (item) => {
    try {
      await navigator.clipboard.writeText(
        `[${item.classification} · Risk ${item.riskScore}/100 · ${item.detectedLanguage}]\n${item.message}\nExplanation: ${item.explanation}`,
      );
      showToast({ title: 'Copied scan details', variant: 'success', force: true });
    } catch {
      showToast({ title: 'Unable to copy to clipboard', variant: 'warning', force: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Detection History
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            Search, filter, and inspect locally stored message analyses ({history.length} total).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={handleRestoreDemo}>
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Demo Data
          </Button>
          {history.length > 0 && (
            <Button variant="danger" size="sm" onClick={() => setConfirmClearOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </Button>
          )}
        </div>
      </div>

      {/* Filters & Search Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search message text, category, or language..."
              aria-label="Search detection history"
              className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by classification"
              className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] px-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
            >
              <option value="ALL">All Classifications</option>
              <option value="SCAM">Scam</option>
              <option value="SUSPICIOUS">Suspicious</option>
              <option value="UNCERTAIN">Uncertain</option>
              <option value="SAFE">Safe</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              aria-label="Filter by language"
              className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] px-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
            >
              {languageOptions.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === 'ALL' ? 'All Languages' : lang}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--muted)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort detection history"
              className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] pl-8 pr-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="risk-desc">Highest Risk</option>
              <option value="risk-asc">Lowest Risk</option>
            </select>
          </div>
        </div>
      </Card>

      {/* History List or Empty State */}
      {history.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No Saved Detection History"
          description="Your local browser history is currently empty. Analyze a new message or restore the sample demonstration entries."
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/analyzer">
                <Button variant="primary">Analyze a Message</Button>
              </Link>
              <Button variant="outline" onClick={handleRestoreDemo}>
                Restore Demo Samples
              </Button>
            </div>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No Matching Records"
          description="No history items match your current search query or filter criteria."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('');
                setStatusFilter('ALL');
                setLangFilter('ALL');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const barColor =
              item.riskScore >= 70
                ? 'bg-red-500'
                : item.riskScore >= 38
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';
            return (
              <Card key={item.id} hover className="p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <ClassificationBadge classification={item.classification} />
                      <span className="rounded-md bg-[var(--surface-secondary)] border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                        {item.detectedLanguage}
                      </span>
                      {item.category && (
                        <span className="text-xs text-[var(--muted)]">{item.category}</span>
                      )}
                      <span className="text-[11px] text-[var(--muted)] ml-auto lg:ml-0">
                        {new Date(item.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base font-medium text-[var(--text)] font-telugu line-clamp-2">
                      {item.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[var(--border)]">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-20 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${item.riskScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-[var(--text)]">
                        {item.riskScore}/100
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedItem(item)}
                      >
                        <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                        Details
                      </Button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Delete history item"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Inspection Modal */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title="Saved Analysis Report"
        subtitle={
          selectedItem
            ? `Recorded ${new Date(selectedItem.timestamp).toLocaleString()} · Local Prototype Storage`
            : ''
        }
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ClassificationBadge classification={selectedItem.classification} size="lg" />
                <span className="text-sm font-bold text-[var(--text)]">
                  Simulated Risk: {selectedItem.riskScore}/100
                </span>
              </div>
              <LanguageBadge language={selectedItem.detectedLanguage} />
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                Analyzed Text
              </p>
              <HighlightedMessage
                message={selectedItem.message}
                matchedSpans={selectedItem.matchedSpans}
              />
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                Suspicious Indicators
              </p>
              <ThreatIndicators indicators={selectedItem.indicators} />
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/50 p-3.5 text-sm text-[var(--text)]">
              <p className="text-xs font-semibold text-[var(--muted)] mb-1">Explanation</p>
              {selectedItem.explanation}
            </div>

            <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/8 p-3.5 text-sm text-[var(--text)]">
              <p className="text-xs font-semibold text-[var(--accent)] mb-1">Precaution</p>
              {selectedItem.recommendation}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button variant="secondary" size="sm" onClick={() => handleCopyItem(selectedItem)}>
                <Copy className="h-3.5 w-3.5" />
                Copy Details
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleDelete(selectedItem.id)}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Clear Confirmation Modal */}
      <Modal
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear All Local History?"
        subtitle="This removes all saved message analyses from browser localStorage."
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[var(--muted)]">
          You can restore the default demonstration samples anytime from this page or Settings.
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmClearOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleClearAll}>
            Clear History
          </Button>
        </div>
      </Modal>
    </div>
  );
}
