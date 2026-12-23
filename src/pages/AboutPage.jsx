import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Layers, Languages, ShieldCheck, AlertCircle } from 'lucide-react';
import { Card } from '../components/Common/Card';
import { Button } from '../components/Common/Button';

export function AboutPage() {
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
          About TeluguShield
        </h1>
        <p className="text-sm text-[var(--muted)] mt-0.5">
          Understand the message. Detect the scam. Stay protected.
        </p>
      </div>

      {/* Mission */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-[var(--accent)]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--text)]">
              Why Regional &amp; Code-Mixed Scam Detection Matters
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Fraudulent messages across WhatsApp, SMS, and Telegram frequently use Telugu script, phonetic Roman Telugu, or Telugu-English code-mixed sentences to bypass conventional English-first spam filters. TeluguShield demonstrates an explainable, user-friendly cybersecurity workflow designed specifically for South Asian multilingual messaging patterns.
            </p>
          </div>
        </div>
      </Card>

      {/* Two-Layer Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 border-[var(--primary)]/35">
          <div className="flex items-center gap-2.5 mb-3">
            <Layers className="h-5 w-5 text-[var(--accent)]" />
            <h3 className="text-base font-bold text-[var(--text)]">
              1. Frontend Layer (React + Vite)
            </h3>
          </div>
          <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">
            Built with React, Vite, Tailwind CSS, Recharts, and Framer Motion. Connects to the FastAPI inference API via <code className="font-mono-code text-xs text-[var(--text)]">detectionService.js</code>, displays model score breakdowns and feature attributions, and persists local history via <code className="font-mono-code text-xs text-[var(--text)]">localStorage</code>.
          </p>
          <ul className="space-y-2 text-xs text-[var(--text)]">
            <li>• Live API calls to <code className="font-mono-code text-[var(--accent)]">POST /api/predict</code></li>
            <li>• Explicit backend-unavailable error handling (no silent mock fallback)</li>
            <li>• Responsive dark/light cybersecurity dashboard</li>
          </ul>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <Cpu className="h-5 w-5 text-[var(--primary)]" />
            <h3 className="text-base font-bold text-[var(--text)]">
              2. ML Backend Layer (FastAPI + Scikit-learn)
            </h3>
          </div>
          <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">
            CPU-efficient Python service running Word + Character TF-IDF and Logistic Regression, preloaded at startup with Joblib for low-latency inference and ready for future XLM-RoBERTa / IndicBERT upgrades.
          </p>
          <ul className="space-y-2 text-xs text-[var(--muted)]">
            <li>• Active model: TF-IDF (Word + Char n-grams) + Logistic Regression</li>
            <li>• Uncertainty detection for out-of-distribution / low-evidence inputs</li>
            <li>• Future roadmap: Larger real-world corpora &amp; Indic transformers</li>
          </ul>
        </Card>
      </div>

      {/* Supported Languages */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Languages className="h-5 w-5 text-[var(--accent)]" />
          <h3 className="text-base font-bold text-[var(--text)]">
            Supported Input Forms
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { name: 'Telugu Script', sample: 'వెంటనే ఈ లింక్ క్లిక్ చేయండి' },
            { name: 'Roman Telugu', sample: 'Mee bank account block avuthundi' },
            { name: 'Code-Mixed', sample: 'మీకు free gift వచ్చింది. Claim cheyyandi' },
            { name: 'English', sample: 'Verify via official bank application' },
          ].map((lang) => (
            <div
              key={lang.name}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5"
            >
              <p className="font-semibold text-[var(--text)]">{lang.name}</p>
              <p className="mt-1.5 text-[var(--muted)] font-telugu">&ldquo;{lang.sample}&rdquo;</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Transparency / Scope Notice */}
      <Card className="p-5 border-amber-500/30 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Prototype Scope &amp; Limitations
            </h3>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              TeluguShield&apos;s ML classifier is trained on a 240-message starter dataset of manually authored synthetic examples across Telugu, Roman Telugu, English, and Mixed text. Classifier scores are uncalibrated outputs rather than validated fraud probabilities, and dashboard/threat-intel charts show illustrative demo figures. TeluguShield does not monitor WhatsApp, SMS, or Telegram automatically—only messages explicitly submitted by users are analyzed.
            </p>
          </div>
        </div>
      </Card>

      <div>
        <Link to="/analyzer">
          <Button variant="primary">
            Launch Message Analyzer
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
