import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenText,
  ChevronRight,
  Inbox,
  Link2Off,
  Loader2,
  Paperclip,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ActivityIcon } from '../components/ActivityIcon';
import { useCareerLog } from '../hooks/useCareerLog';
import { ACTIVITY_TYPE_META, formatActivityDate } from '../data/seedData';
import { fileToBase64 } from '../utils/export';
import type { ActivityType } from '../types';

export function HomePage() {
  const {
    state,
    navigate,
    setPendingExtraction,
    startManualExtraction,
    setSelectedActivityId,
    setSelectedDraftId,
  } = useCareerLog();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [note, setNote] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  const pendingDrafts = state.drafts.filter((d) => d.status === 'pending');
  const firstPendingDraft = pendingDrafts[0] ?? null;
  const recentActivities = state.activities.slice(0, 3);
  const showReconnectBanner = state.connections.linkedin.status !== 'connected';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFile(file);
    setExtractError(null);
  };

  const handleExtract = async () => {
    if (!note.trim() && !attachedFile) {
      setExtractError('Add a quick note or attach a file before extracting details.');
      return;
    }

    setExtractError(null);
    setExtracting(true);
    try {
      let fileBase64 = '';
      let fileMimeType = '';
      let fileName = '';

      if (attachedFile) {
        fileName = attachedFile.name;
        fileMimeType = attachedFile.type || 'application/octet-stream';
        fileBase64 = await fileToBase64(attachedFile);
      }

      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: note,
          fileName,
          fileMimeType,
          fileBase64,
          voice: state.preferences.voice,
          includeHashtags: state.preferences.includeHashtags,
          writingSample: state.profile.writingSamples,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setExtractError(
          data.error || 'Could not extract details right now. Try again or enter the details manually.'
        );
        return;
      }

      const suggestedSkills = Array.isArray(data.skills)
        ? data.skills.map((name: string) => ({ name, selected: true }))
        : [];

      setPendingExtraction({
        editingActivityId: null,
        sourceLabel: fileName ? `Extracted from ${fileName}` : 'Extracted from your note',
        title: data.title || '',
        type: (data.type as ActivityType) || 'project',
        date: data.date || new Date().toISOString().slice(0, 10),
        organization: data.organization || '',
        summary: data.summary || note.trim(),
        suggestedSkills,
        platform: 'linkedin',
        evidence: fileName ? `${fileName} · Uploaded via web` : 'Added via Home composer',
        drafts: {
          short: data.drafts?.short || '',
          story: data.drafts?.story || '',
          achievement: data.drafts?.achievement || '',
        },
      });
      setNote('');
      setAttachedFile(null);
      navigate('confirm');
    } catch {
      setExtractError('Could not reach the extraction service. Please try again or enter the details manually.');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <AppShell
      title="Home"
      activeNav="home"
      headerLeft={
        <span className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shrink-0">
          <BookOpenText className="w-[18px] h-[18px]" aria-hidden="true" />
        </span>
      }
      headerRight={
        state.connections.telegram.connected ? (
          <span className="inline-flex items-center gap-1.5 text-light-success dark:text-dark-success font-label text-label-sm whitespace-nowrap">
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bot active</span>
          </span>
        ) : null
      }
    >
      {/* Reconnect LinkedIn Banner */}
      {showReconnectBanner && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm p-gutter-md rounded-lg bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container"
        >
          <div className="flex items-start gap-gutter-sm">
            <Link2Off className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-label text-label-lg">Reconnect LinkedIn</p>
              <p className="font-body text-body-sm">
                {state.connections.linkedin.status === 'expired'
                  ? 'Your LinkedIn session expired. Reconnect to publish approved drafts directly.'
                  : 'Connect LinkedIn to publish approved drafts directly from CareerLog.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="self-start sm:self-center px-gutter-md py-2 rounded-md bg-light-warning dark:bg-dark-warning text-light-on-warning dark:text-dark-on-warning font-label text-label-md shrink-0 whitespace-nowrap hover:opacity-90 transition-opacity"
          >
            Reconnect
          </button>
        </div>
      )}

      {/* Add Update Box */}
      <section
        aria-labelledby="add-update-heading"
        className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="add-update-heading" className="font-title text-title-md">
            Add update
          </h2>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Saved privately first
          </span>
        </div>

        <textarea
          rows={3}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (extractError) setExtractError(null);
          }}
          placeholder="Share a certificate, course, event, project, or milestone..."
          className="w-full p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md,image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {attachedFile && (
          <div className="inline-flex items-center gap-gutter-xs self-start text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md">
            <Paperclip className="w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <span className="truncate max-w-[240px]">{attachedFile.name}</span>
            <button
              type="button"
              onClick={() => setAttachedFile(null)}
              aria-label="Remove attached file"
              className="p-0.5 rounded-full hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
            >
              <Upload className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Attach file</span>
            </button>
            <button
              type="button"
              onClick={() => startManualExtraction(note, attachedFile?.name)}
              className="px-gutter-sm py-2.5 min-h-[44px] font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
            >
              Enter manually
            </button>
          </div>

          <button
            type="button"
            disabled={extracting}
            onClick={handleExtract}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 min-h-[44px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity disabled:opacity-60 whitespace-nowrap"
          >
            {extracting ? (
              <>
                <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
                <span>Reading...</span>
              </>
            ) : (
              <>
                <span>Extract details</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </section>

      {/* Real Extraction Loading State */}
      {extracting && (
        <div
          aria-busy="true"
          className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-md"
        >
          <Loader2 className="w-6 h-6 text-light-primary dark:text-dark-primary animate-spin shrink-0" aria-hidden="true" />
          <div>
            <p className="font-title text-title-md">Reading your update...</p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Extracting title, date, and skills from your note or attachment.
            </p>
          </div>
        </div>
      )}

      {/* Real Extraction Error State */}
      {extractError && !extracting && (
        <div
          role="alert"
          className="p-gutter-lg rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start gap-gutter-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-title text-title-md">Couldn’t extract details</p>
              <p className="font-body text-body-sm">{extractError}</p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-xs shrink-0">
            <button
              type="button"
              onClick={() => startManualExtraction(note, attachedFile?.name)}
              className="px-gutter-md py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface font-label text-label-md whitespace-nowrap"
            >
              Enter manually
            </button>
            <button
              type="button"
              onClick={() => setExtractError(null)}
              className="px-gutter-sm py-2 rounded-md font-label text-label-md hover:opacity-80 whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Populated / Empty Content */}
      {state.activities.length === 0 && pendingDrafts.length === 0 ? (
        <div className="p-gutter-xl rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center text-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary">
            <Inbox className="w-6 h-6" aria-hidden="true" />
          </span>
          <h3 className="font-title text-title-md">Your career record is ready</h3>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
            Send a certificate, course, or quick note to @CareerLogBot on Telegram, or add your first update above.
          </p>
          <button
            type="button"
            onClick={() => startManualExtraction()}
            className="mt-1 px-gutter-md py-2 min-h-[40px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg whitespace-nowrap"
          >
            Add first activity
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-lg">
          {/* Pending Drafts */}
          {firstPendingDraft && (
            <section className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md tabular-nums">
                  Pending drafts ({pendingDrafts.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDraftId(firstPendingDraft.id);
                    navigate('drafts');
                  }}
                  className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                >
                  View all
                </button>
              </div>

              <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="min-w-0">
                    <p className="font-label text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container mb-0.5">
                      Needs your review
                    </p>
                    <h3 className="font-title text-title-md truncate">
                      {firstPendingDraft.activityTitle}
                    </h3>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {firstPendingDraft.createdAtLabel}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  3 draft formats ready (Short, Story, Achievement) for LinkedIn &amp; X.
                </p>
                <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Won’t post until approved
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDraftId(firstPendingDraft.id);
                      navigate('drafts');
                    }}
                    className="shrink-0 px-gutter-md py-2 min-h-[40px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Review draft
                  </button>
                </div>
              </article>
            </section>
          )}

          {/* Recent Activities */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md">Recent activities</h2>
              <div className="flex items-center gap-gutter-md">
                <button
                  type="button"
                  onClick={() => navigate('skills')}
                  className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                >
                  Skills map
                </button>
                <button
                  type="button"
                  onClick={() => navigate('activities')}
                  className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                >
                  Timeline
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {recentActivities.map((activity) => (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => {
                    setSelectedActivityId(activity.id);
                    navigate('activities');
                  }}
                  className="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors text-left"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary shrink-0">
                      <ActivityIcon type={activity.type} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-title-md truncate">{activity.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                        {ACTIVITY_TYPE_META[activity.type].label} · {formatActivityDate(activity.date, activity.dateLabel)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
