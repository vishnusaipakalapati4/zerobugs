import { useState } from 'react';
import {
  Bell,
  Database,
  Info,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Modal } from '../components/Common/Modal';

export function SettingsPage() {
  const {
    theme,
    setTheme,
    settings,
    updateSettings,
    history,
    wipeHistory,
    restoreDemoHistory,
    showToast,
  } = useApp();

  const [profileName, setProfileName] = useState(settings.profileName);
  const [profileRole, setProfileRole] = useState(settings.profileRole);
  const [profileEmail, setProfileEmail] = useState(settings.profileEmail);
  const [preferredSampleLanguage, setPreferredSampleLanguage] = useState(
    settings.preferredSampleLanguage,
  );
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileName.trim()) {
      showToast({
        title: 'Display name is required',
        variant: 'warning',
        force: true,
      });
      return;
    }
    updateSettings({
      profileName: profileName.trim(),
      profileRole: profileRole.trim() || 'Security Analyst',
      profileEmail: profileEmail.trim(),
      preferredSampleLanguage,
    });
    showToast({
      title: 'Profile & language preferences saved',
      variant: 'success',
      force: true,
    });
  };

  const handleToggleSetting = (key, label) => {
    const nextVal = !settings[key];
    updateSettings({ [key]: nextVal });
    showToast({
      title: `${label} ${nextVal ? 'enabled' : 'disabled'}`,
      variant: 'info',
      force: true,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">Settings</h1>
        <p className="text-sm text-[var(--muted)] mt-0.5">
          Customize workspace appearance, analyzer behavior, and local prototype data.
        </p>
      </div>

      {/* Profile & Language Preferences */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <User className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text)]">
            Profile &amp; Language Preferences
          </h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-strong)] px-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
                Role Title
              </label>
              <input
                type="text"
                value={profileRole}
                onChange={(e) => setProfileRole(e.target.value)}
                className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-strong)] px-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
                Demo Email
              </label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-strong)] px-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
                Preferred Input Script Focus
              </label>
              <select
                value={preferredSampleLanguage}
                onChange={(e) => setPreferredSampleLanguage(e.target.value)}
                className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-strong)] px-3 text-sm text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
              >
                <option value="All">All Supported Languages</option>
                <option value="Telugu">Telugu Script</option>
                <option value="Roman Telugu">Roman Telugu</option>
                <option value="Code-Mixed">Telugu-English Code-Mixed</option>
                <option value="English">English</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="md">
              <Save className="h-4 w-4" />
              Save Preferences
            </Button>
          </div>
        </form>
      </Card>

      {/* Theme Preferences */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-4">
          {theme === 'dark' ? (
            <Moon className="h-5 w-5 text-[var(--accent)]" />
          ) : (
            <Sun className="h-5 w-5 text-amber-500" />
          )}
          <h2 className="text-base font-bold text-[var(--text)]">Theme Preferences</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setTheme('dark');
              showToast({ title: 'Dark theme enabled', variant: 'info', force: true });
            }}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
              theme === 'dark'
                ? 'border-[var(--primary)] bg-[var(--primary)]/12'
                : 'border-[var(--border)] bg-[var(--surface-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">Dark Cyber (Default)</p>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Low-glare security operations palette
              </p>
            </div>
            <Moon className="h-5 w-5 text-[var(--accent)]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTheme('light');
              showToast({ title: 'Light theme enabled', variant: 'info', force: true });
            }}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
              theme === 'light'
                ? 'border-[var(--primary)] bg-[var(--primary)]/12'
                : 'border-[var(--border)] bg-[var(--surface-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">Clean Light</p>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                High-contrast daytime presentation mode
              </p>
            </div>
            <Sun className="h-5 w-5 text-amber-500" />
          </button>
        </div>
      </Card>

      {/* Notification & Analyzer Behavior */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Bell className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text)]">
            Notifications &amp; Analyzer Controls
          </h2>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {[
            {
              key: 'autoSaveScans',
              title: 'Auto-save analyzed messages to Detection History',
              desc: 'Automatically persist every completed scan into local browser storage.',
            },
            {
              key: 'showHighlightedTokens',
              title: 'Highlight matched scam phrases inline',
              desc: 'Color-code detected Telugu, Roman Telugu, and URL triggers inside the inspected message.',
            },
            {
              key: 'toastNotifications',
              title: 'Show toast notifications',
              desc: 'Display subtle status alerts when scans complete or actions occur.',
            },
          ].map((item) => {
            const enabled = Boolean(settings[item.key]);
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">{item.title}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => handleToggleSetting(item.key, item.title)}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
                    enabled
                      ? 'bg-[var(--primary)] border-[var(--primary)]'
                      : 'bg-[var(--surface-elevated)] border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0.5'
                    } mt-[1px]`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Local Demo History Storage */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-3">
          <Database className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text)]">Local Demo Data</h2>
        </div>
        <p className="text-xs text-[var(--muted)] mb-4">
          Currently storing <strong className="text-[var(--text)]">{history.length}</strong> message record(s) in your browser&apos;s <code className="font-mono-code">localStorage</code>.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              restoreDemoHistory();
              showToast({ title: 'Demo history restored', variant: 'success', force: true });
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Restore Default Samples
          </Button>
          <Button
            variant="danger"
            disabled={history.length === 0}
            onClick={() => setConfirmClearOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            Clear Local Demo History
          </Button>
        </div>
      </Card>

      {/* About & Disclaimer */}
      <Card className="p-5 bg-[var(--surface-secondary)]/45">
        <div className="flex items-start gap-3">
          <Info className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5" />
          <div className="text-xs text-[var(--muted)] leading-relaxed">
            <strong className="text-[var(--text)]">TeluguShield Prototype v0.9:</strong> Created as a frontend cybersecurity SaaS demonstration for Telugu, Roman Telugu, English, and code-mixed scam detection. Heuristic risk scores are simulated locally and are not produced by a live AI/ML model.
          </div>
        </div>
      </Card>

      <Modal
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear Local Demo History?"
        subtitle="All locally stored analysis records will be permanently removed."
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={() => setConfirmClearOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              wipeHistory();
              setConfirmClearOpen(false);
              showToast({ title: 'Local history cleared', variant: 'info', force: true });
            }}
          >
            Clear All
          </Button>
        </div>
      </Modal>
    </div>
  );
}
