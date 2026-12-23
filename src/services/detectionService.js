/**
 * TeluguShield ML Prediction API Service
 * --------------------------------------
 * Connects the React frontend to the FastAPI TF-IDF + Logistic Regression backend.
 * Never falls back to mock predictions when the backend is unavailable.
 */

function getApiBaseUrl() {
  const configured =
    (typeof globalThis !== 'undefined' && globalThis.__TELUGUSHIELD_API_URL__) ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
    'http://localhost:8000';
  return String(configured).replace(/\/+$/, '');
}
const REQUEST_TIMEOUT_MS = 10000;

export class BackendUnavailableError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BackendUnavailableError';
    this.isBackendUnavailable = true;
  }
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new BackendUnavailableError(
        `Request to ML API (${getApiBaseUrl()}) timed out. Ensure FastAPI is running on port 8000.`,
      );
    }
    throw new BackendUnavailableError(
      `Cannot connect to ML API at ${getApiBaseUrl()}. Start the FastAPI backend and retry.`,
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function checkApiHealth() {
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/api/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new BackendUnavailableError(`Health check failed with HTTP ${res.status}.`);
  }
  return res.json();
}

export async function fetchModelInfo() {
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/api/model-info`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Unable to fetch model info (HTTP ${res.status}).`);
  }
  return res.json();
}

function mapPredictionToResult(rawText, data) {
  const scores = data.scores || { SAFE: 0, SUSPICIOUS: 0, SCAM: 0 };
  const scamScore = Number(scores.SCAM || 0);
  const suspScore = Number(scores.SUSPICIOUS || 0);

  // Visual summary index (0-100) derived strictly from classifier score distribution
  const riskScore = Math.max(
    1,
    Math.min(99, Math.round(scamScore * 100 + suspScore * 45)),
  );

  const featureIndicators = (data.top_model_features || []).map((feat) => ({
    label: `Learned ${feat.type === 'word' ? 'token' : 'subword'} "${feat.feature}" (+${feat.contribution.toFixed(2)})`,
    severity:
      data.label === 'SCAM'
        ? 'high'
        : data.label === 'SUSPICIOUS' || data.label === 'UNCERTAIN'
          ? 'medium'
          : 'safe',
    category: 'ML Feature',
  }));

  const ruleIndicators = (data.rule_indicators || []).map((ind) => ({
    label: `${ind.label} ("${ind.matched_text}")`,
    severity: 'medium',
    category: 'Supplemental Rule',
  }));

  const indicators = [...featureIndicators, ...ruleIndicators];
  if (indicators.length === 0) {
    indicators.push({
      label: 'Model relied on overall character/word distribution',
      severity: data.label === 'SAFE' ? 'safe' : 'medium',
      category: 'ML Attribution',
    });
  }

  const matchedSpans = [];
  for (const ind of data.rule_indicators || []) {
    if (ind.matched_text) {
      matchedSpans.push({
        text: ind.matched_text,
        category: ind.label,
        severity: data.label === 'SAFE' ? 'safe' : 'high',
      });
    }
  }
  for (const feat of data.top_model_features || []) {
    if (feat.type === 'word' && feat.feature && feat.feature.length >= 2) {
      if (!matchedSpans.some((s) => s.text.toLowerCase() === feat.feature.toLowerCase())) {
        matchedSpans.push({
          text: feat.feature,
          category: 'ML Feature',
          severity:
            data.label === 'SCAM'
              ? 'high'
              : data.label === 'SUSPICIOUS'
                ? 'medium'
                : 'safe',
        });
      }
    }
  }

  const category =
    data.label === 'SCAM'
      ? 'ML Predicted Scam'
      : data.label === 'SUSPICIOUS'
        ? 'ML Predicted Suspicious'
        : data.label === 'UNCERTAIN'
          ? 'Uncertain / Out-of-Distribution'
          : 'ML Predicted Safe';

  return {
    id: `ml-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    message: rawText.trim(),
    detectedLanguage: data.language || 'Unknown',
    languageDetails: data.language_detection || {},
    classification: data.label,
    modelPrediction: data.model_prediction,
    riskLevel: data.risk_level,
    riskScore,
    scores,
    category,
    indicators,
    topModelFeatures: data.top_model_features || [],
    ruleIndicators: data.rule_indicators || [],
    matchedSpans,
    explanation: data.explanation,
    recommendation: data.recommendation,
    processingTimeMs: data.processing_time_ms,
    modelName: data.model || 'TF-IDF + Logistic Regression',
    modelVersion: data.model_version || '1.0.0',
    isPrediction: Boolean(data.is_prediction),
    isUncertain: Boolean(data.is_uncertain),
    scoreDisclaimer: data.score_disclaimer,
    timestamp: new Date().toISOString(),
  };
}

export async function analyzeMessage(rawText) {
  const text = (rawText || '').trim();
  if (!text) {
    throw new Error('Please enter a message to analyze.');
  }
  if (text.length > 2000) {
    throw new Error('Message exceeds the 2000-character API limit.');
  }

  const response = await fetchWithTimeout(`${getApiBaseUrl()}/api/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ message: text }),
  });

  if (response.status === 503) {
    const body = await response.json().catch(() => ({}));
    throw new BackendUnavailableError(
      body.detail || 'ML backend model is not loaded. Run train.py and restart FastAPI.',
    );
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    const detail = Array.isArray(errBody.detail)
      ? errBody.detail.map((d) => d.msg).join(', ')
      : errBody.detail;
    throw new Error(detail || `Prediction request failed (HTTP ${response.status}).`);
  }

  const data = await response.json();
  return mapPredictionToResult(text, data);
}
