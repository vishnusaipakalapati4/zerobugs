import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Globe2,
  History,
  Languages,
  Link2,
  Moon,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from '../components/Common/Logo';
import { Button } from '../components/Common/Button';
import { Card } from '../components/Common/Card';
import { ClassificationBadge } from '../components/Common/Badge';

const LANGUAGE_CARDS = [
  {
    title: 'Telugu Script',
    tag: 'Unicode · తెలుగు',
    example: 'మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి.',
    status: 'SCAM',
    note: 'Detects Telugu urgency, prize lures, and link-click directives.',
  },
  {
    title: 'Roman Telugu',
    tag: 'Transliterated Latin',
    example: 'Mee bank account block avuthundi. Immediate ga KYC update cheyyandi.',
    status: 'SCAM',
    note: 'Recognizes colloquial transliterated Telugu scam phrasing.',
  },
  {
    title: 'Telugu-English Code-Mixed',
    tag: 'Hybrid Script',
    example: 'Congratulations! మీకు free gift వచ్చింది. Claim cheyyadaniki link click cheyyandi.',
    status: 'SCAM',
    note: 'Handles seamless mid-sentence switching across scripts.',
  },
  {
    title: 'English',
    tag: 'Standard Notices',
    example: 'Your account requires verification. Please verify through the official bank application.',
    status: 'SAFE',
    note: 'Distinguishes official app guidance from credential harvesting.',
  },
];

const FEATURES = [
  {
    icon: Languages,
    title: 'Multilingual Detection',
    description:
      'Built specifically for Telugu Unicode, Roman Telugu transliterations, English, and real-world code-mixed chats.',
  },
  {
    icon: ShieldAlert,
    title: 'Scam Pattern Identification',
    description:
      'Flags multi-signal social engineering tactics including artificial urgency, KYC threats, OTP asks, and fake rewards.',
  },
  {
    icon: Link2,
    title: 'Suspicious URL Recognition',
    description:
      'Spots shortened redirects, lookalike banking domains, and high-risk top-level domains embedded in messages.',
  },
  {
    icon: ScanLine,
    title: 'Risk Classification',
    description:
      'Categorizes analyzed messages cleanly into Safe, Suspicious, or Scam along with an interpretable 0–100 risk score.',
  },
  {
    icon: History,
    title: 'Detection History',
    description:
      'Search, filter by classification or language, inspect past breakdowns, and persist local scans across sessions.',
  },
  {
    icon: FileSearch,
    title: 'Explainable Results',
    description:
      'Highlights exact phrases that triggered an alert and explains recommended precautions in plain language.',
  },
];

export function LandingPage() {
  const { theme, toggleTheme } = useApp();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--muted)]">
            <a href="#problem" className="hover:text-[var(--text)] transition-colors">
              The Problem
            </a>
            <a href="#how-it-works" className="hover:text-[var(--text)] transition-colors">
              How It Works
            </a>
            <a href="#languages" className="hover:text-[var(--text)] transition-colors">
              Languages
            </a>
            <a href="#features" className="hover:text-[var(--text)] transition-colors">
              Features
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-500" />
              )}
            </button>
            <Link to="/dashboard" className="hidden sm:inline-flex">
              <Button variant="outline" size="sm">
                Dashboard
              </Button>
            </Link>
            <Link to="/analyzer">
              <Button variant="primary" size="sm">
                Analyze Message
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-cyber-grid border-b border-[var(--border)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[var(--primary)]/10 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-22 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/35 bg-[var(--primary)]/10 px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)]">
                <Sparkles className="h-3.5 w-3.5" />
                AI + NLP Cybersecurity Prototype · Telugu &amp; Code-Mixed Text
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-[var(--text)]">
                Every Message Isn&apos;t What It Seems.
              </h1>

              <p className="text-base sm:text-lg text-[var(--muted)] leading-relaxed max-w-xl">
                Detect scam messages in Telugu, English, and code-mixed languages with intelligent message analysis. Understand the message. Detect the scam. Stay protected.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to="/analyzer">
                  <Button variant="primary" size="lg" className="h-12 px-6 text-base">
                    Analyze a Message
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="secondary" size="lg" className="h-12 px-6 text-base">
                    Explore Dashboard
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-[var(--border)]">
                {[
                  'Telugu Unicode + Roman',
                  'Explainable Risk Signals',
                  'Modular NLP-Ready UI',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs font-medium text-[var(--muted)]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Animated Cybersecurity Preview Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6 shadow-2xl">
                {/* Window Chrome */}
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-mono-code text-[var(--muted)]">
                      telugushield-analyzer.demo
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-500/12 border border-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                    Prototype Preview
                  </span>
                </div>

                {/* Floating Sample 1 */}
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="rounded-2xl border border-red-500/35 bg-[var(--surface-secondary)] p-4 mb-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-[var(--accent)]">
                      Detected: Telugu Script
                    </span>
                    <ClassificationBadge classification="SCAM" />
                  </div>
                  <p className="text-sm font-medium text-[var(--text)] font-telugu">
                    &ldquo;మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి.&rdquo;
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <div className="flex-1 h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                      <div className="h-full w-[88%] rounded-full bg-red-500" />
                    </div>
                    <span className="text-xs font-bold text-red-400">Risk 88/100</span>
                  </div>
                </motion.div>

                {/* Floating Sample 2 */}
                <motion.div
                  animate={{ y: [0, 4, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  className="rounded-2xl border border-amber-500/35 bg-[var(--surface-secondary)] p-4 mb-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-[var(--accent)]">
                      Detected: Roman Telugu
                    </span>
                    <ClassificationBadge classification="SCAM" />
                  </div>
                  <p className="text-sm font-medium text-[var(--text)]">
                    &ldquo;Mee bank account block avuthundi. Immediate ga KYC update cheyyandi.&rdquo;
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-red-500/15 px-2 py-0.5 text-[11px] text-red-400">
                      Account-block fear
                    </span>
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-400">
                      Immediate ga urgency
                    </span>
                    <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] text-indigo-400">
                      KYC prompt
                    </span>
                  </div>
                </motion.div>

                {/* Detection Engine Footer Status */}
                <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2 text-[var(--text)] font-medium">
                    <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                    <span>Explainable Multi-Signal Detection</span>
                  </div>
                  <Link to="/analyzer" className="font-semibold text-[var(--primary)] hover:underline">
                    Test Live →
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section A: The Problem */}
      <section id="problem" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            The Problem
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
            English-Centric Filters Miss Regional &amp; Code-Mixed Scams
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted)] leading-relaxed">
            Fraudsters on WhatsApp, SMS, and Telegram increasingly target Telugu-speaking users with messages written in Telugu script, transliterated Roman Telugu, or mixed English-Telugu phrases. Conventional keyword filters built only for English fail to interpret cultural context and cross-script manipulation.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Script Blind Spots',
              desc: 'Traditional spam filters overlook Unicode Telugu threats like "ఖాతా బ్లాక్ అవుతుంది" or "వెంటనే క్లిక్ చేయండి".',
            },
            {
              title: 'Transliteration Evasion',
              desc: 'Scammers write Telugu phonetically in English letters ("Mee KYC update cheyyandi") to bypass standard dictionaries.',
            },
            {
              title: 'Opaque Warnings',
              desc: 'Users need clear explanations of why a message is risky—not a black-box block without context or safety guidance.',
            },
          ].map((item) => (
            <Card key={item.title} className="p-6">
              <h3 className="text-base font-semibold text-[var(--text)]">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Section B: How TeluguShield Works */}
      <section
        id="how-it-works"
        className="border-y border-[var(--border)] bg-[var(--surface)]/60 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              How TeluguShield Works
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              Three Steps to Clarity
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Paste Your Message',
                desc: 'Copy any suspicious SMS, WhatsApp forward, or Telegram message in Telugu, Roman Telugu, English, or mixed text.',
              },
              {
                step: '02',
                title: 'Analyze Language & Patterns',
                desc: 'TeluguShield identifies the script/code-mix profile and inspects urgency cues, credential requests, reward lures, and URLs.',
              },
              {
                step: '03',
                title: 'Receive an Explainable Result',
                desc: 'Get a Safe, Suspicious, or Scam verdict with highlighted trigger phrases, risk score, and actionable precautions.',
              },
            ].map((item) => (
              <Card key={item.step} hover className="p-6 relative">
                <span className="font-mono-code text-xs font-bold text-[var(--primary)] bg-[var(--primary)]/12 border border-[var(--primary)]/25 px-2.5 py-1 rounded-lg">
                  STEP {item.step}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[var(--text)]">{item.title}</h3>
                <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Supported Languages */}
      <section id="languages" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Supported Languages
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              Built for Real-World Code-Mixed Messaging
            </h2>
          </div>
          <Link to="/analyzer">
            <Button variant="outline" size="sm">
              Try these in Analyzer <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {LANGUAGE_CARDS.map((card) => (
            <Card key={card.title} hover className="p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">{card.title}</h3>
                    <span className="text-xs text-[var(--muted)]">{card.tag}</span>
                  </div>
                  <ClassificationBadge classification={card.status} />
                </div>
                <div className="rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] p-3.5">
                  <p className="text-sm text-[var(--text)] font-telugu leading-relaxed">
                    &ldquo;{card.example}&rdquo;
                  </p>
                </div>
              </div>
              <p className="text-xs text-[var(--muted)]">{card.note}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Section D: Key Features */}
      <section
        id="features"
        className="border-t border-[var(--border)] bg-[var(--surface)]/50 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Key Capabilities
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              Designed Like a Modern Security Operations Console
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} hover className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/14 border border-[var(--primary)]/25 text-[var(--accent)] mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text)]">{feat.title}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">
                    {feat.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section E: Final CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <Card className="p-8 sm:p-12 border-[var(--primary)]/35 bg-gradient-to-br from-[var(--surface)] via-[var(--surface)] to-[var(--primary)]/10 text-center">
          <Globe2 className="h-9 w-9 text-[var(--accent)] mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Test a Telugu or Code-Mixed Message Right Now
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base text-[var(--muted)]">
            Paste any sample message into the interactive analyzer to inspect language detection, highlighted scam triggers, and simulated risk scoring.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link to="/analyzer">
              <Button variant="primary" size="lg">
                Open Message Analyzer
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/threats">
              <Button variant="outline" size="lg">
                View Threat Intelligence
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <Logo />
            <p className="mt-2 text-xs text-[var(--muted)] max-w-md">
              Prototype Disclaimer: TeluguShield is a frontend cybersecurity prototype using simulated heuristic detection and illustrative demo analytics. It does not monitor SMS or WhatsApp automatically.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium text-[var(--muted)]">
            <Link to="/dashboard" className="hover:text-[var(--text)]">
              Dashboard
            </Link>
            <Link to="/analyzer" className="hover:text-[var(--text)]">
              Analyzer
            </Link>
            <Link to="/history" className="hover:text-[var(--text)]">
              History
            </Link>
            <Link to="/threats" className="hover:text-[var(--text)]">
              Threat Intel
            </Link>
            <Link to="/about" className="hover:text-[var(--text)]">
              About
            </Link>
            <Link to="/settings" className="hover:text-[var(--text)]">
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
