import { INITIAL_DEMO_HISTORY } from '../data/mockMessages';

const HISTORY_KEY = 'telugushield_history_v3';
const INIT_FLAG_KEY = 'telugushield_history_initialized_v3';
const SETTINGS_KEY = 'telugushield_settings_v1';

export const DEFAULT_SETTINGS = {
  profileName: 'Ananya Reddy',
  profileRole: 'Security Analyst (Prototype)',
  profileEmail: 'ananya.reddy@telugushield.demo',
  preferredSampleLanguage: 'All',
  autoSaveScans: true,
  toastNotifications: true,
  showHighlightedTokens: true,
};

function ensureInitialized() {
  try {
    const initialized = localStorage.getItem(INIT_FLAG_KEY);
    if (!initialized) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(INITIAL_DEMO_HISTORY));
      localStorage.setItem(INIT_FLAG_KEY, 'true');
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export function getHistory() {
  ensureInitialized();
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToHistory(entry) {
  const current = getHistory();
  // Avoid exact duplicate consecutive saves of the same scan id
  const exists = current.some((item) => item.id === entry.id);
  const updated = exists ? current : [entry, ...current];
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    localStorage.setItem(INIT_FLAG_KEY, 'true');
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function deleteHistoryItem(id) {
  const updated = getHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function clearHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
    localStorage.setItem(INIT_FLAG_KEY, 'true');
  } catch {
    // ignore
  }
  return [];
}

export function resetDemoHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(INITIAL_DEMO_HISTORY));
    localStorage.setItem(INIT_FLAG_KEY, 'true');
  } catch {
    // ignore
  }
  return INITIAL_DEMO_HISTORY;
}

export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(nextSettings) {
  const merged = { ...getSettings(), ...nextSettings };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
  } catch {
    // ignore
  }
  return merged;
}
