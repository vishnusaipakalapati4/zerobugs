import { ClipboardPaste, Eraser, ScanSearch, Sparkles } from 'lucide-react';
import { Button } from '../Common/Button';
import { Card } from '../Common/Card';
import { SAMPLE_MESSAGES } from '../../data/mockMessages';

export function MessageInput({
  value,
  onChange,
  onAnalyze,
  onClear,
  onSelectSample,
  onPasteClipboard,
  isScanning,
  error,
}) {
  const charCount = value.length;
  const maxChars = 1500;

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isScanning) {
      e.preventDefault();
      onAnalyze();
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Analyze a Suspicious Message
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Paste any SMS, WhatsApp, or social media message to check for potential scam indicators.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] px-3 py-1 text-[11px] font-medium text-[var(--muted)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
          Telugu · Roman Telugu · Code-Mixed · English
        </span>
      </div>

      {/* Functional Sample Message Chips */}
      <div className="mb-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
          Try Sample Messages
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_MESSAGES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isScanning}
              onClick={() => onSelectSample(sample)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors disabled:opacity-50"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>{sample.label}</span>
              <span className="text-[10px] text-[var(--muted)]">({sample.channel})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, maxChars))}
          onKeyDown={handleKeyDown}
          disabled={isScanning}
          rows={6}
          placeholder="Paste a Telugu, Roman Telugu, code-mixed, or English message here...&#10;Example: మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి."
          aria-label="Message content to analyze"
          className={`w-full rounded-2xl border bg-[var(--surface-secondary)]/75 p-4 text-sm sm:text-base text-[var(--text)] placeholder:text-[var(--muted)]/70 font-telugu resize-y min-h-[150px] transition-colors focus:outline-none ${
            error
              ? 'border-red-500/70 focus:border-red-500'
              : 'border-[var(--border-strong)] focus:border-[var(--primary)]'
          }`}
        />

        {error && (
          <p className="mt-2 text-xs font-medium text-red-400" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
          <span>
            {charCount} / {maxChars} characters
          </span>
          <span className="hidden sm:inline text-[var(--border-strong)]">•</span>
          <span className="hidden sm:inline">Press Ctrl + Enter to analyze</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="ghost"
            size="md"
            onClick={onPasteClipboard}
            disabled={isScanning}
          >
            <ClipboardPaste className="h-4 w-4" />
            Paste
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={onClear}
            disabled={isScanning || !value}
          >
            <Eraser className="h-4 w-4" />
            Clear
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={onAnalyze}
            disabled={isScanning}
          >
            <ScanSearch className="h-4 w-4" />
            {isScanning ? 'Scanning Message...' : 'Analyze Message'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
