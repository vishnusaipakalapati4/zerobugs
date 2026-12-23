import { motion } from 'framer-motion';
import {
  BookmarkCheck,
  BookmarkPlus,
  Clock,
  Copy,
  Cpu,
  Info,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '../Common/Card';
import { Button } from '../Common/Button';
import { ClassificationBadge } from '../Common/Badge';
import { LanguageBadge } from './LanguageBadge';
import { RiskIndicator } from './RiskIndicator';
import { HighlightedMessage, ThreatIndicators } from './ThreatIndicators';

export function DetectionResult({
  result,
  isSaved,
  showHighlights = true,
  onSaveToHistory,
  onCopyResult,
  onAnalyzeAnother,
}) {
  if (!result) return null;

  const norm = (result.classification || 'UNCERTAIN').toUpperCase();
  const bannerConfig =
    norm === 'HIGH RISK' || norm === 'SCAM'
      ? {
          title: 'SCAM DETECTED (ML PREDICTION)',
          border: 'border-red-500/40',
          bg: 'bg-red-500/8',
          icon: ShieldAlert,
          iconColor: 'text-red-400',
        }
      : norm === 'MEDIUM RISK' || norm === 'SUSPICIOUS'
        ? {
            title: 'SUSPICIOUS MESSAGE (ML PREDICTION)',
            border: 'border-amber-500/40',
            bg: 'bg-amber-500/8',
            icon: AlertTriangle,
            iconColor: 'text-amber-400',
          }
        : norm === 'UNCERTAIN'
          ? {
              title: 'UNCERTAIN — INSUFFICIENT EVIDENCE',
              border: 'border-slate-400/40',
              bg: 'bg-slate-500/8',
              icon: Info,
              iconColor: 'text-slate-300',
            }
          : {
              title: 'SAFE MESSAGE (ML PREDICTION)',
              border: 'border-emerald-500/40',
              bg: 'bg-emerald-500/8',
              icon: ShieldCheck,
              iconColor: 'text-emerald-400',
            };

  const StatusIcon = bannerConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <Card className={`p-5 sm:p-6 border ${bannerConfig.border}`}>
        {/* Top Result Header */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border ${bannerConfig.border} ${bannerConfig.bg} p-4 mb-6`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border)]">
              <StatusIcon className={`h-6 w-6 ${bannerConfig.iconColor}`} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--text)]">
                  {bannerConfig.title}
                </h3>
                <ClassificationBadge classification={result.classification} />
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)] mt-1">
                <span className="inline-flex items-center gap-1">
                  <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
                  {result.modelName || 'TF-IDF + Logistic Regression'} v{result.modelVersion || '1.0.0'}
                </span>
                {typeof result.processingTimeMs === 'number' && (
                  <span className="inline-flex items-center gap-1 font-mono-code">
                    <Clock className="h-3.5 w-3.5 text-[var(--primary)]" />
                    {result.processingTimeMs} ms
                  </span>
                )}
              </div>
            </div>
          </div>

          <LanguageBadge language={result.detectedLanguage} />
        </div>

        {/* Score + Analyzed Message Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]/50 p-4 flex items-center">
            <RiskIndicator
              score={result.riskScore}
              classification={result.classification}
              scores={result.scores}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]/50 p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Inspected Message {showHighlights && result.matchedSpans?.length > 0 ? '(Highlighted Signals)' : ''}
                </span>
                <span className="rounded-md bg-[var(--primary)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                  ML-Generated Prediction
                </span>
              </div>
              <HighlightedMessage
                message={result.message}
                matchedSpans={showHighlights ? result.matchedSpans : []}
              />
            </div>

            {result.topModelFeatures?.length > 0 && (
              <div className="pt-2.5 border-t border-[var(--border)]">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                  Top Learned Model Features
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.topModelFeatures.map((feat, idx) => (
                    <span
                      key={`${feat.feature}-${idx}`}
                      className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-telugu text-[var(--text)]"
                    >
                      {feat.feature}{' '}
                      <span className="font-mono-code text-[10px] text-[var(--accent)]">
                        +{feat.contribution.toFixed(2)}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Indicators + Explanation & Recommendation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-3">
              Model Attribution &amp; Supplemental Indicators ({result.indicators?.length || 0})
            </h4>
            <ThreatIndicators indicators={result.indicators} />
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]/50 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                Model Explanation
              </h4>
              <p className="text-sm leading-relaxed text-[var(--text)]">
                {result.explanation}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary)]/8 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-1.5">
                Recommended Precaution
              </h4>
              <p className="text-sm leading-relaxed text-[var(--text)]">
                {result.recommendation}
              </p>
            </div>
          </div>
        </div>

        {/* ML Disclaimer */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/40 px-3.5 py-2.5 text-xs text-[var(--muted)]">
          <Info className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5" />
          <span>
            <strong className="text-[var(--text)]">ML Model Notice:</strong>{' '}
            {result.scoreDisclaimer ||
              'Predictions are generated by a CPU-trained TF-IDF + Logistic Regression model on a starter dataset. Classifier scores are not guaranteed fraud probabilities.'}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline" onClick={onAnalyzeAnother}>
            <RotateCcw className="h-4 w-4" />
            Analyze Another Message
          </Button>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" onClick={onCopyResult}>
              <Copy className="h-4 w-4" />
              Copy Result
            </Button>
            <Button
              variant={isSaved ? 'secondary' : 'primary'}
              onClick={onSaveToHistory}
              disabled={isSaved}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-emerald-400" />
                  Saved to History
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  Save to History
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
