import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { ConfirmModal } from '../components/ConfirmModal';
import { useCareerLog } from '../hooks/useCareerLog';
import { downloadJsonExport } from '../utils/export';
import type { VoicePreference } from '../types';

export function SettingsPage() {
  const {
    state,
    updateConnections,
    updatePreferences,
    setDarkMode,
    resetAccount,
  } = useCareerLog();

  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const liStatus = state.connections.linkedin.status;
  const tgConnected = state.connections.telegram.connected;

  const handleReconnectLinkedIn = () => {
    updateConnections({
      linkedin: {
        status: 'connected',
        name: state.profile.fullName || 'Maya Lin',
      },
    });
  };

  const handleToggleTelegram = () => {
    updateConnections({
      telegram: {
        connected: !tgConnected,
        handle: state.connections.telegram.handle || state.profile.handle || '@mayalin_dev',
      },
    });
  };

  const handleExport = () => {
    const filename = downloadJsonExport(state);
    setExportStatus(`Exported ${filename}`);
  };

  return (
    <AppShell title="Settings" activeNav="settings">
      {/* Connected Accounts */}
      <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
        <h2 className="font-title text-title-md">Connections</h2>

        <div className="flex items-center justify-between gap-gutter-sm py-gutter-xs">
          <div>
            <p className="font-title text-title-md">Telegram</p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {state.connections.telegram.handle || '@mayalin_dev'} · @CareerLogBot
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleTelegram}
            className={`px-gutter-md py-1.5 min-h-[36px] rounded-md font-label text-label-sm whitespace-nowrap transition-colors ${
              tgConnected
                ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container hover:opacity-90'
                : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
            }`}
          >
            {tgConnected ? 'Connected' : 'Connect'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <div className="flex items-center gap-gutter-sm">
              <p className="font-title text-title-md">LinkedIn</p>
              <span
                className={`font-label text-label-sm ${
                  liStatus === 'connected'
                    ? 'text-light-success dark:text-dark-success'
                    : 'text-light-warning dark:text-dark-warning'
                }`}
              >
                {liStatus === 'connected'
                  ? 'Connected'
                  : liStatus === 'expired'
                  ? 'Session expired'
                  : 'Disconnected'}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Publishes only when you confirm
            </p>
          </div>

          <button
            type="button"
            disabled={liStatus === 'connected'}
            onClick={handleReconnectLinkedIn}
            className={`self-start sm:self-center px-gutter-md py-2 min-h-[40px] rounded-md font-label text-label-lg whitespace-nowrap transition-opacity ${
              liStatus === 'connected'
                ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-default'
                : 'bg-light-warning dark:bg-dark-warning text-light-on-warning dark:text-dark-on-warning hover:opacity-90'
            }`}
          >
            {liStatus === 'connected' ? 'Connected' : 'Reconnect LinkedIn'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <p className="font-title text-title-md">X (Twitter)</p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Opens pre-filled draft in X
            </p>
          </div>
          <span className="font-label text-label-sm text-light-success dark:text-dark-success">
            Ready
          </span>
        </div>
      </section>

      {/* Tone Preferences */}
      <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
        <h2 className="font-title text-title-md">Draft tone preferences</h2>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md">Default voice</span>
          <select
            value={state.preferences.voice}
            onChange={(e) =>
              updatePreferences({ voice: e.target.value as VoicePreference })
            }
            className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
          >
            <option value="Warm & concise (recommended)">
              Warm &amp; concise (recommended)
            </option>
            <option value="Reflective & story-driven">
              Reflective &amp; story-driven
            </option>
            <option value="Direct & achievement-focused">
              Direct &amp; achievement-focused
            </option>
          </select>
        </label>

        <label className="flex items-center justify-between gap-gutter-md cursor-pointer min-h-[36px]">
          <span className="font-body text-body-md">Include relevant hashtags in drafts</span>
          <input
            type="checkbox"
            checked={state.preferences.includeHashtags}
            onChange={(e) =>
              updatePreferences({ includeHashtags: e.target.checked })
            }
            className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-light-primary dark:accent-dark-primary shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-gutter-md cursor-pointer min-h-[36px]">
          <span className="font-body text-body-md">Dark mode</span>
          <input
            type="checkbox"
            checked={state.preferences.darkMode}
            onChange={(e) => setDarkMode(e.target.checked)}
            className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-light-primary dark:accent-dark-primary shrink-0"
          />
        </label>
      </section>

      {/* Export Data & Delete Account */}
      <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
        <h2 className="font-title text-title-md">Data &amp; privacy</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div>
            <p className="font-title text-title-md">Export your record</p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {exportStatus || 'Download all activities, skills, and drafts as JSON'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="self-start sm:self-center px-gutter-md py-2.5 min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
          >
            Export data
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <p className="font-title text-title-md text-light-error dark:text-dark-error">
              Delete account
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Permanently remove your CareerLog history and connections
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="self-start sm:self-center px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Delete account
          </button>
        </div>
      </section>

      <ConfirmModal
        open={deleteOpen}
        title="Delete your CareerLog account?"
        description="This permanently deletes your activities, skills, and saved drafts from this browser. We recommend exporting your data first."
        confirmLabel="Delete permanently"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => {
          setDeleteOpen(false);
          resetAccount();
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </AppShell>
  );
}
