import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileEdit,
  Lock,
  Send,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ConfirmModal } from '../components/ConfirmModal';
import { useCareerLog } from '../hooks/useCareerLog';
import { getInitials } from '../data/seedData';
import type { DraftFormat } from '../types';

const TABS: Array<{ id: DraftFormat; label: string }> = [
  { id: 'short', label: 'Short' },
  { id: 'story', label: 'Story' },
  { id: 'achievement', label: 'Achievement' },
];

export function DraftReviewPage() {
  const {
    state,
    navigate,
    selectedDraftId,
    setSelectedDraftId,
    updateDraftCopy,
    setDraftFormat,
    publishDraft,
  } = useCareerLog();

  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeDraft =
    state.drafts.find((d) => d.id === selectedDraftId) ?? state.drafts[0] ?? null;

  const displayName = state.profile.fullName.trim() || 'Maya Lin';
  const displayHeadline = state.profile.headline.trim() || 'B.S. Computer Science ’27';
  const initials = getInitials(displayName);

  const handleConfirmPublish = () => {
    if (!activeDraft) return;
    publishDraft(activeDraft.id);
    setPublishModalOpen(false);
    setToastMessage('Published to LinkedIn with your approval.');
  };

  const handleCopy = async () => {
    if (!activeDraft) return;
    const text = activeDraft.copy[activeDraft.activeFormat] || '';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setToastMessage('Could not copy automatically. Please select and copy the text.');
    }
  };

  if (!activeDraft) {
    return (
      <AppShell title="Draft review" activeNav="drafts">
        <div className="p-gutter-xl rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center text-center gap-gutter-sm">
          <FileEdit className="w-7 h-7 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
          <h2 className="font-title text-title-md">No drafts waiting yet</h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
            Add an update on Home or open an existing activity to generate post drafts for LinkedIn and X.
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="mt-1 px-gutter-md py-2 min-h-[40px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg whitespace-nowrap"
          >
            Go to Home
          </button>
        </div>
      </AppShell>
    );
  }

  const currentFormat = activeDraft.activeFormat;
  const currentText = activeDraft.copy[currentFormat] ?? '';
  const isOverXLimit = currentText.length > 280;
  const xIntentUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(currentText.slice(0, 280))}`;

  return (
    <AppShell title="Draft review" activeNav="drafts">
      {/* Success Toast */}
      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-lg bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container"
        >
          <div className="flex items-center gap-gutter-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-lg">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss"
            className="p-1 rounded-full hover:opacity-75 transition-opacity"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Multi-draft switcher when more than 1 draft exists */}
      {state.drafts.length > 1 && (
        <div
          className="flex items-center gap-gutter-sm overflow-x-auto pb-1"
          role="group"
          aria-label="Select draft"
        >
          {state.drafts.map((draft) => {
            const active = draft.id === activeDraft.id;
            return (
              <button
                key={draft.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedDraftId(draft.id);
                  setToastMessage(null);
                }}
                className={`inline-flex items-center gap-1.5 px-gutter-md py-1.5 min-h-[36px] rounded-full font-label text-label-md shrink-0 whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                }`}
              >
                <span className="truncate max-w-[180px]">{draft.activityTitle}</span>
                {draft.status === 'published' && (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Activity Context */}
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="min-w-0">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Drafting from activity
          </p>
          <h2 className="font-title text-title-md truncate">{activeDraft.activityTitle}</h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 font-label text-label-sm shrink-0 whitespace-nowrap ${
            activeDraft.status === 'published'
              ? 'text-light-success dark:text-dark-success'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {activeDraft.status === 'published' ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Published</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Private draft</span>
            </>
          )}
        </span>
      </div>

      {/* Tabs: Short / Story / Achievement */}
      <div className="flex flex-col gap-gutter-md">
        <div
          role="tablist"
          aria-label="Draft format"
          className="grid grid-cols-3 p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
        >
          {TABS.map((tab) => {
            const active = currentFormat === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setDraftFormat(activeDraft.id, tab.id)}
                className={`py-2 px-gutter-xs sm:px-gutter-sm rounded-sm font-label text-label-md sm:text-label-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-xs'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Editor + Character Count */}
        <div className="flex flex-col gap-gutter-xs p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center justify-between gap-gutter-sm">
            <label
              htmlFor="draft-editor"
              className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Edit post copy
            </label>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary dark:text-dark-primary hover:opacity-80 transition-opacity whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <textarea
            id="draft-editor"
            rows={5}
            value={currentText}
            onChange={(e) => updateDraftCopy(activeDraft.id, currentFormat, e.target.value)}
            className="w-full p-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-gutter-xs pt-1">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Auto-saved
            </span>
            <span
              className={`font-label text-label-sm tabular-nums ${
                isOverXLimit
                  ? 'text-light-warning dark:text-dark-warning'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {currentText.length} / 3,000 chars (X: {currentText.length}/280)
            </span>
          </div>
        </div>
      </div>

      {/* Live Post Preview */}
      <section className="flex flex-col gap-gutter-sm">
        <h3 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Post preview
        </h3>
        <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg shrink-0">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="font-title text-title-md truncate">{displayName}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {displayHeadline} · {activeDraft.status === 'published' ? 'Published' : 'Just now'}
              </p>
            </div>
          </div>
          <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-pre-line break-words">
            {currentText}
          </p>
        </article>
      </section>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => setPublishModalOpen(true)}
          className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[48px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <Send className="w-5 h-5" aria-hidden="true" />
          <span>
            {activeDraft.status === 'published' ? 'Republish to LinkedIn' : 'Publish to LinkedIn'}
          </span>
        </button>

        <a
          href={xIntentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[48px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-5 h-5" aria-hidden="true" />
          <span>Open draft in X</span>
        </a>
      </div>

      <ConfirmModal
        open={publishModalOpen}
        title="Publish to LinkedIn?"
        description="This will mark your edited draft as approved and publish it to your LinkedIn profile. Nothing is posted until you confirm below."
        confirmLabel="Confirm & Publish"
        cancelLabel="Keep editing"
        onConfirm={handleConfirmPublish}
        onCancel={() => setPublishModalOpen(false)}
      />
    </AppShell>
  );
}
