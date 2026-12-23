import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearHistory as clearStoredHistory,
  deleteHistoryItem,
  getHistory,
  getSettings,
  resetDemoHistory,
  saveSettings,
  saveToHistory,
} from '../services/historyService';

const THEME_KEY = 'telugushield_theme_v1';

const AppContext = createContext(null);

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Prototype Detection Engine Active',
    message: 'Heuristic analyzer supports Telugu script, Roman Telugu, English, and code-mixed inputs.',
    time: 'Just now',
    unread: true,
    type: 'info',
  },
  {
    id: 'notif-2',
    title: 'Sample Threat Trend Updated',
    message: 'Banking KYC & UPI cashback patterns added to illustrative Threat Intelligence.',
    time: '2h ago',
    unread: true,
    type: 'warning',
  },
  {
    id: 'notif-3',
    title: 'Local History Persistence',
    message: 'Saved scans are stored locally in your browser via localStorage.',
    time: '1d ago',
    unread: false,
    type: 'success',
  },
];

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [history, setHistory] = useState(() => getHistory());
  const [settings, setSettings] = useState(() => getSettings());
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description = '', variant = 'info', force = false }) => {
      if (!force && !settings.toastNotifications) return;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [settings.toastNotifications],
  );

  const addHistoryEntry = useCallback((entry) => {
    const updated = saveToHistory(entry);
    setHistory(updated);
    return updated;
  }, []);

  const removeHistoryEntry = useCallback((id) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
    return updated;
  }, []);

  const wipeHistory = useCallback(() => {
    const updated = clearStoredHistory();
    setHistory(updated);
    return updated;
  }, []);

  const restoreDemoHistory = useCallback(() => {
    const updated = resetDemoHistory();
    setHistory(updated);
    return updated;
  }, []);

  const updateSettings = useCallback((patch) => {
    const next = saveSettings(patch);
    setSettings(next);
    return next;
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        history,
        addHistoryEntry,
        removeHistoryEntry,
        wipeHistory,
        restoreDemoHistory,
        settings,
        updateSettings,
        toasts,
        showToast,
        dismissToast,
        notifications,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
