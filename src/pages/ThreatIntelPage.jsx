import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Info, Link2, ShieldAlert, Tag } from 'lucide-react';
import {
  FREQUENT_KEYWORDS,
  LANGUAGE_DISTRIBUTION,
  SUSPICIOUS_URL_PATTERNS,
  THREAT_CATEGORIES,
} from '../data/dashboardData';
import { Card } from '../components/Common/Card';
import { Badge } from '../components/Common/Badge';

export function ThreatIntelPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
          Threat Intelligence
        </h1>
        <p className="text-sm text-[var(--muted)] mt-0.5">
          Regional scam taxonomies, multilingual trigger phrases, and phishing URL patterns.
        </p>
      </div>

      {/* Illustrative Data Banner */}
      <div className="flex items-start sm:items-center gap-2.5 rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary)]/8 px-4 py-3 text-xs text-[var(--muted)]">
        <Info className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5 sm:mt-0" />
        <span>
          <strong className="text-[var(--text)]">Illustrative Prototype Dataset:</strong> Statistics and frequencies below represent curated sample patterns designed to demonstrate regional threat modeling, not live external threat feeds.
        </span>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scam Category Bar Chart */}
        <Card className="lg:col-span-7 p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[var(--text)]">
              Scam Category Volume (Illustrative)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Distribution of simulated regional scam vectors
            </p>
          </div>
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={THREAT_CATEGORIES}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={132}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: 'var(--text)',
                  }}
                />
                <Bar dataKey="count" name="Sample Cases" radius={[0, 8, 8, 0]} fill="#6366F1" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Language-Wise Distribution */}
        <Card className="lg:col-span-5 p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">
              Language-Wise Distribution
            </h2>
            <p className="text-xs text-[var(--muted)] mb-4">
              Code-mixed and Roman Telugu account for over 65% of regional lures
            </p>

            <div className="h-44 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={LANGUAGE_DISTRIBUTION} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
                  <XAxis
                    dataKey="language"
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => v.split(' ')[0]}
                  />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: 'var(--text)',
                    }}
                  />
                  <Bar dataKey="count" name="Messages" radius={[8, 8, 0, 0]}>
                    {LANGUAGE_DISTRIBUTION.map((entry) => (
                      <Cell key={entry.language} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
            {LANGUAGE_DISTRIBUTION.map((item) => (
              <div key={item.language} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium text-[var(--text)]">{item.language}</span>
                </div>
                <span className="font-semibold text-[var(--muted)]">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Frequently Detected Keywords */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Tag className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="text-base font-semibold text-[var(--text)]">
            Frequently Observed Scam Phrases
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FREQUENT_KEYWORDS.map((kw) => (
            <div
              key={kw.phrase}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/65 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-medium text-[var(--accent)]">{kw.script}</span>
                  <Badge variant={kw.riskWeight === 'High' ? 'scam' : 'suspicious'}>
                    {kw.riskWeight}
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-[var(--text)] font-telugu">
                  &ldquo;{kw.phrase}&rdquo;
                </p>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--muted)] pt-2 border-t border-[var(--border)]">
                <span>{kw.category}</span>
                <span className="font-semibold text-[var(--text)]">{kw.hits} hits</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Suspicious URL Patterns Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[var(--border)]">
          <Link2 className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">
              Suspicious URL &amp; Domain Patterns
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Common link structures flagged by the URL heuristic module
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-secondary)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <th className="py-3 px-5">Pattern</th>
                <th className="py-3 px-4">Illustrative Examples</th>
                <th className="py-3 px-4">Primary Target</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-5 text-right">Sample Hits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {SUSPICIOUS_URL_PATTERNS.map((row) => (
                <tr key={row.pattern} className="hover:bg-[var(--surface-secondary)]/40">
                  <td className="py-3.5 px-5 font-mono-code text-xs font-semibold text-[var(--text)]">
                    {row.pattern}
                  </td>
                  <td className="py-3.5 px-4 font-mono-code text-xs text-[var(--muted)]">
                    {row.examples}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[var(--text)]">{row.target}</td>
                  <td className="py-3.5 px-4">
                    <Badge
                      variant={
                        row.riskLevel === 'Critical' || row.riskLevel === 'High'
                          ? 'scam'
                          : 'suspicious'
                      }
                    >
                      <ShieldAlert className="h-3 w-3" />
                      {row.riskLevel}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-5 text-right text-xs font-semibold text-[var(--text)]">
                    {row.occurrences}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
