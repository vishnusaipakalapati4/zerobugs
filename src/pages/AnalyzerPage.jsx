import { useCallback, useEffect, useState } from 'react';
import { Cpu, Info, RefreshCw, ServerCrash, Wifi, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzeMessage, checkApiHealth } from '../services/detectionService';
import { MessageInput } from '../components/Analyzer/MessageInput';
import { ScanningAnimation } from '../components/Analyzer/ScanningAnimation';
import { DetectionResult } from '../components/Analyzer/DetectionResult';
import { Card } from '../components/Common/Card';
import { Button } from '../components/Common/Button';

export function AnalyzerPage() {
  const { addHistoryEntry, history, settings, showToast } = useApp();
  const [message, setMessage] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [apiError, setApiError] = useState('');
  const [apiHealth, setApiHealth] = useState({ checked: false, ok: false, version: '' });

  const refreshHealth = useCallback(async () => {
    try {
      const health = await checkApiHealth();
      setApiHealth({
        checked: true,
        ok: Boolean(health.model_loaded && health.status === 'ok'),
        version: health.model_version || '1.0.0',
      });
      if (health.model_loaded) {
        setApiError('');
      }
    } catch {
      setApiHealth({ checked: true, ok: false, version: '' });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    checkApiHealth()
      .then((health) => {
        if (cancelled) return;
        setApiHealth({
          checked: true,
          ok: Boolean(health.model_loaded && health.status === 'ok'),
          version: health.model_version || '1.0.0',
        });
        if (health.model_loaded) {
          setApiError('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiHealth({ checked: true, ok: false, version: '' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isSaved = Boolean(result && history.some((item) => item.id === result.id));

  const handleAnalyze = async (overrideText) => {
    const targetText = typeof overrideText === 'string' ? overrideText : message;
    if (!targetText.trim()) {
      setError('Please enter or select a message before running ML analysis.');
      return;
    }

    setError('');
    setApiError('');
    setResult(null);
    setIsScanning(true);

    try {
      const analysis = await analyzeMessage(targetText);
      setResult(analysis);
      setApiHealth((prev) => ({ ...prev, checked: true, ok: true }));

      if (settings.autoSaveScans) {
        addHistoryEntry(analysis);
        showToast({
          title: `ML Prediction: ${analysis.classification}`,
          description: `${analysis.detectedLanguage} · ${analysis.processingTimeMs} ms · Saved to history.`,
          variant:
            analysis.classification === 'SCAM'
              ? 'danger'
              : analysis.classification === 'SUSPICIOUS'
                ? 'warning'
                : analysis.classification === 'SAFE'
                  ? 'success'
                  : 'info',
        });
      } else {
        showToast({
          title: `ML Prediction: ${analysis.classification}`,
          description: `Detected ${analysis.detectedLanguage} in ${analysis.processingTimeMs} ms.`,
          variant: 'info',
        });
      }
    } catch (err) {
      if (err.isBackendUnavailable) {
        setApiHealth({ checked: true, ok: false, version: '' });
        setApiError(err.message);
        showToast({
          title: 'ML API Unavailable',
          description: 'Could not reach the FastAPI prediction server on port 8000.',
          variant: 'danger',
          force: true,
        });
      } else {
        setError(err.message || 'Unable to analyze message.');
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectSample = (sample) => {
    setError('');
    setApiError('');
    setMessage(sample.text);
    setResult(null);
    showToast({
      title: `Loaded ${sample.label} sample`,
      description: 'Click "Analyze Message" to send it to the ML backend.',
      variant: 'info',
    });
  };

  const handlePasteClipboard = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText) {
        showToast({
          title: 'Clipboard is empty',
          description: 'Copy a suspicious message first or choose a sample above.',
          variant: 'warning',
        });
        return;
      }
      setMessage(clipText.slice(0, 1500));
      setError('');
      setApiError('');
      showToast({
        title: 'Message pasted from clipboard',
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Clipboard access blocked',
        description: 'Use Ctrl+V directly inside the message box.',
        variant: 'warning',
      });
    }
  };

  const handleClear = () => {
    setMessage('');
    setResult(null);
    setError('');
    setApiError('');
  };

  const handleSaveToHistory = () => {
    if (!result) return;
    addHistoryEntry(result);
    showToast({
      title: 'Saved to Detection History',
      description: 'You can review or filter this ML prediction in Detection History.',
      variant: 'success',
      force: true,
    });
  };

  const handleCopyResult = async () => {
    if (!result) return;
    const summary = [
      `TeluguShield ML Analysis (${result.modelName} v${result.modelVersion})`,
      `Prediction: ${result.classification}`,
      `Detected Language: ${result.detectedLanguage}`,
      `Scores: SAFE ${(result.scores?.SAFE * 100).toFixed(1)}%, SUSPICIOUS ${(result.scores?.SUSPICIOUS * 100).toFixed(1)}%, SCAM ${(result.scores?.SCAM * 100).toFixed(1)}%`,
      `Processing Time: ${result.processingTimeMs} ms`,
      `Message: "${result.message}"`,
      `Explanation: ${result.explanation}`,
      `Recommendation: ${result.recommendation}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      showToast({
        title: 'Result copied to clipboard',
        variant: 'success',
        force: true,
      });
    } catch {
      showToast({
        title: 'Copy failed',
        description: 'Clipboard permission was denied by the browser.',
        variant: 'warning',
        force: true,
      });
    }
  };

  const handleAnalyzeAnother = () => {
    setResult(null);
    setMessage('');
    setError('');
    setApiError('');
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Live ML API Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Message Analyzer
            </h1>
            <span className="rounded-full bg-[var(--primary)]/15 border border-[var(--primary)]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
              Live ML Inference
            </span>
          </div>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            Inspect Telugu, Roman Telugu, English, and code-mixed messages via FastAPI + Scikit-learn.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshHealth}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            apiHealth.ok
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
              : 'border-red-500/35 bg-red-500/10 text-red-400'
          }`}
          title="Click to check FastAPI ML backend status"
        >
          {apiHealth.ok ? (
            <>
              <Wifi className="h-3.5 w-3.5" />
              <span>ML API Connected {apiHealth.version ? `(v${apiHealth.version})` : ''}</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" />
              <span>{apiHealth.checked ? 'ML API Offline (:8000)' : 'Checking ML API...'}</span>
            </>
          )}
        </button>
      </div>

      {/* Input Panel */}
      <MessageInput
        value={message}
        onChange={(val) => {
          setMessage(val);
          if (error) setError('');
          if (apiError) setApiError('');
        }}
        onAnalyze={() => handleAnalyze()}
        onClear={handleClear}
        onSelectSample={handleSelectSample}
        onPasteClipboard={handlePasteClipboard}
        isScanning={isScanning}
        error={error}
      />

      {/* Backend Unavailable / API Error State (never falls back to mock predictions) */}
      {!isScanning && apiError && (
        <Card className="p-5 sm:p-6 border-red-500/45 bg-red-500/8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 border border-red-500/30 text-red-400">
                <ServerCrash className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[var(--text)]">
                  ML Backend Unavailable
                </h3>
                <p className="text-sm text-[var(--muted)]">{apiError}</p>
                <p className="text-xs text-[var(--muted)]">
                  Mock fallback is disabled so only genuine ML predictions are shown. Start the backend server:
                </p>
                <code className="block rounded-lg bg-[var(--surface)] border border-[var(--border)] px-3 py-2 text-xs font-mono-code text-[var(--accent)]">
                  ml-backend\.venv\Scripts\python.exe -m uvicorn app:app --app-dir ml-backend --port 8000
                </code>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleAnalyze()}
              className="shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Scanning State */}
      {isScanning && <ScanningAnimation />}

      {/* ML Result Screen */}
      {!isScanning && result && (
        <DetectionResult
          result={result}
          isSaved={isSaved}
          showHighlights={settings.showHighlightedTokens}
          onSaveToHistory={handleSaveToHistory}
          onCopyResult={handleCopyResult}
          onAnalyzeAnother={handleAnalyzeAnother}
        />
      )}

      {/* Guidance Card when idle */}
      {!isScanning && !result && !apiError && (
        <Card className="p-5 bg-[var(--surface)]/70">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--accent)]">
              <Cpu className="h-4 w-4" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[var(--text)]">
                ML Pipeline: Word + Character TF-IDF &amp; Logistic Regression
              </h3>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Submitted messages are normalized (preserving Telugu Unicode), analyzed for language script, vectorized into word and character n-grams, and classified by the trained Scikit-learn model served via FastAPI. Out-of-distribution inputs with insufficient evidence return <span className="font-semibold text-[var(--text)]">UNCERTAIN</span>.
              </p>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)] pt-1">
                <Info className="h-3.5 w-3.5 text-[var(--primary)]" />
                Only messages you explicitly submit are analyzed; no automatic SMS or WhatsApp monitoring is performed.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
