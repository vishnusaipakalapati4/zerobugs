import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_BASELINE_STATS, THREAT_CATEGORIES } from '../data/dashboardData';
import { StatCard } from '../components/Dashboard/StatCard';
import { ActivityChart } from '../components/Dashboard/ActivityChart';
import { DistributionChart } from '../components/Dashboard/DistributionChart';
import { RecentAnalyses } from '../components/Dashboard/RecentAnalyses';
import { ThreatInsightCard } from '../components/Dashboard/ThreatInsightCard';
import { Button } from '../components/Common/Button';
import { Modal } from '../components/Common/Modal';
import { ClassificationBadge } from '../components/Common/Badge';
import { LanguageBadge } from '../components/Analyzer/LanguageBadge';
import { HighlightedMessage, ThreatIndicators } from '../components/Analyzer/ThreatIndicators';

export function DashboardPage() {
  const { history } = useApp();
  const [selectedItem, setSelectedItem] = useState(null);

  // Combine demo baseline counts with user's live local scans (labeled clearly as prototype data)
  const localSafe = history.filter((h) => ['LOW RISK', 'SAFE'].includes(h.classification)).length;
  const localSuspicious = history.filter((h) =>
    ['MEDIUM RISK', 'SUSPICIOUS', 'UNCERTAIN'].includes(h.classification),
  ).length;
  const localScam = history.filter((h) => ['HIGH RISK', 'SCAM'].includes(h.classification)).length;

  const totalCount = DEMO_BASELINE_STATS.total + history.length;
  const safeCount = DEMO_BASELINE_STATS.safe + localSafe;
  const suspiciousCount = DEMO_BASELINE_STATS.suspicious + localSuspicious;
  const scamCount = DEMO_BASELINE_STATS.scam + localScam;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Security Overview
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            Multilingual scam detection telemetry and recent message inspections.
          </p>
        </div>

        <Link to="/analyzer">
          <Button variant="primary">
            Analyze New Message
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Prototype Banner */}
      <div className="flex items-start sm:items-center gap-2.5 rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary)]/8 px-4 py-3 text-xs text-[var(--muted)]">
        <Info className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5 sm:mt-0" />
        <span>
          <strong className="text-[var(--text)]">Prototype / Demo Analytics:</strong> Baseline dashboard charts and volume metrics use illustrative sample data combined with your local browser scan history.
        </span>
      </div>

      {/* A. Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Messages Analyzed"
          value={totalCount.toLocaleString()}
          subtitle={`${history.length} saved locally`}
          icon={Activity}
          tone="primary"
          trend="Demo Baseline"
        />
        <StatCard
          title="Safe Messages"
          value={safeCount.toLocaleString()}
          subtitle={`${Math.round((safeCount / totalCount) * 100)}% of total`}
          icon={CheckCircle2}
          tone="safe"
        />
        <StatCard
          title="Suspicious Messages"
          value={suspiciousCount.toLocaleString()}
          subtitle={`${Math.round((suspiciousCount / totalCount) * 100)}% of total`}
          icon={AlertTriangle}
          tone="suspicious"
        />
        <StatCard
          title="Scam Messages"
          value={scamCount.toLocaleString()}
          subtitle={`${Math.round((scamCount / totalCount) * 100)}% of total`}
          icon={ShieldAlert}
          tone="scam"
        />
      </div>

      {/* B & C. Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <ActivityChart />
        </div>
        <div className="lg:col-span-4">
          <DistributionChart
            safeCount={safeCount}
            suspiciousCount={suspiciousCount}
            scamCount={scamCount}
          />
        </div>
      </div>

      {/* D. Recent Analyses */}
      <RecentAnalyses items={history} onViewDetails={setSelectedItem} />

      {/* E. Threat Insights */}
      <div>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--text)]">Threat Insights</h2>
            <p className="text-xs text-[var(--muted)]">
              Common scam categories targeted by TeluguShield (illustrative prototype distribution)
            </p>
          </div>
          <Link
            to="/threats"
            className="text-xs font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1"
          >
            Full Threat Intel <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THREAT_CATEGORIES.map((category) => (
            <ThreatInsightCard key={category.id} category={category} />
          ))}
        </div>
      </div>

      {/* Details Modal */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title="Message Inspection Details"
        subtitle={
          selectedItem
            ? `Analyzed ${new Date(selectedItem.timestamp).toLocaleString()} · Simulated Prototype Output`
            : ''
        }
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClassificationBadge classification={selectedItem.classification} size="lg" />
                <span className="text-sm font-bold text-[var(--text)]">
                  Risk {selectedItem.riskScore}/100
                </span>
              </div>
              <LanguageBadge language={selectedItem.detectedLanguage} />
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                Message Content
              </p>
              <HighlightedMessage
                message={selectedItem.message}
                matchedSpans={selectedItem.matchedSpans}
              />
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                Detected Indicators
              </p>
              <ThreatIndicators indicators={selectedItem.indicators} />
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/50 p-3.5 text-sm text-[var(--text)]">
              <p className="text-xs font-semibold text-[var(--muted)] mb-1">Explanation</p>
              {selectedItem.explanation}
            </div>

            <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/8 p-3.5 text-sm text-[var(--text)]">
              <p className="text-xs font-semibold text-[var(--accent)] mb-1">Recommendation</p>
              {selectedItem.recommendation}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
