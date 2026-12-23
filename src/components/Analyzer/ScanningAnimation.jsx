import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, Cpu } from 'lucide-react';
import { Card } from '../Common/Card';

const SCAN_STEPS = [
  'Normalizing Telugu Unicode & Roman Telugu text...',
  'Running heuristic script & language identification...',
  'Extracting Word & Character TF-IDF n-gram features...',
  'Running Logistic Regression inference on FastAPI...',
];

export function ScanningAnimation() {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(22);

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setActiveStep((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 180);

    const progTimer = setInterval(() => {
      setProgress((prev) => (prev < 94 ? prev + 8 : prev));
    }, 70);

    return () => {
      clearInterval(stepTimer);
      clearInterval(progTimer);
    };
  }, []);

  return (
    <Card className="p-6 sm:p-8 border-[var(--primary)]/35 overflow-hidden relative">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary)]/15 border border-[var(--primary)]/35">
            <Cpu className="h-6 w-6 text-[var(--accent)] animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text)]">
              Running ML Model Prediction...
            </h3>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Querying FastAPI TF-IDF + Logistic Regression endpoint
            </p>
          </div>
        </div>
        <span className="font-mono-code text-sm font-semibold text-[var(--accent)]">
          {progress}%
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden mb-6">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]"
          initial={{ width: '12%' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.18 }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SCAN_STEPS.map((label, idx) => {
          const isDone = idx < activeStep;
          const isCurrent = idx === activeStep;
          return (
            <div
              key={label}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs transition-colors ${
                isDone
                  ? 'border-emerald-500/30 bg-emerald-500/8 text-[var(--text)]'
                  : isCurrent
                    ? 'border-[var(--primary)]/40 bg-[var(--primary)]/10 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--surface-secondary)]/50 text-[var(--muted)]'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : isCurrent ? (
                <Loader2 className="h-4 w-4 shrink-0 text-[var(--accent)] animate-spin" />
              ) : (
                <span className="h-4 w-4 shrink-0 rounded-full border border-[var(--border-strong)]" />
              )}
              <span className="font-medium">{label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
