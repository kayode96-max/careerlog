import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Contrast,
  FileText,
  Loader2,
  Send,
  Upload,
} from 'lucide-react';
import { useCareerLog } from '../hooks/useCareerLog';
import { fileToBase64 } from '../utils/export';

export function OnboardingPage() {
  const {
    state,
    navigate,
    toggleDarkMode,
    updateProfile,
    updateConnections,
    completeOnboarding,
  } = useCareerLog();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [parsingCv, setParsingCv] = useState(false);
  const [cvNotice, setCvNotice] = useState<string | null>(null);

  const tgConnected = state.connections.telegram.connected;
  const liConnected = state.connections.linkedin.status === 'connected';

  const handleToggleTelegram = () => {
    updateConnections({
      telegram: {
        connected: !tgConnected,
        handle: state.connections.telegram.handle || state.profile.handle || '@mayalin_dev',
      },
    });
  };

  const handleToggleLinkedIn = () => {
    updateConnections({
      linkedin: {
        status: liConnected ? 'disconnected' : 'connected',
        name: state.profile.fullName || 'Maya Lin',
      },
    });
  };

  const handleCvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    updateProfile({ uploadedCvName: file.name });
    setCvNotice(null);

    const canParse =
      file.type === 'application/pdf' ||
      file.type.startsWith('image/') ||
      file.type.startsWith('text/');

    if (!canParse) {
      setCvNotice(`Saved ${file.name}.`);
      return;
    }

    setParsingCv(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/parse-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileMimeType: file.type,
          fileBase64: base64,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setCvNotice(data.error || `Attached ${file.name}. You can edit your profile fields above.`);
        return;
      }
      const parsed = await res.json();
      const patch: Record<string, string> = {};
      if (parsed.fullName) patch.fullName = parsed.fullName;
      if (parsed.headline) patch.headline = parsed.headline;
      if (parsed.locationAndRoles) patch.locationAndRoles = parsed.locationAndRoles;
      if (Object.keys(patch).length > 0) {
        updateProfile(patch);
        setCvNotice(`Imported profile basics from ${file.name}.`);
      } else {
        setCvNotice(`Attached ${file.name}.`);
      }
    } catch {
      setCvNotice(`Attached ${file.name}.`);
    } finally {
      setParsingCv(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Minimal Onboarding Header */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        <div className="max-w-2xl mx-auto px-gutter-md h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-lg">Back</span>
          </button>
          <span className="font-title text-title-md whitespace-nowrap">Set up CareerLog</span>
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle light or dark mode"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <Contrast className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-gutter-md py-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Welcome to your career record
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Connect your accounts and share a few basics so your CV and drafts sound like you.
          </p>
        </div>

        {/* Step 1: Connect Accounts */}
        <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title text-title-md">1. Connect accounts</h2>

          {/* Telegram */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <div className="flex items-start gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
                <Send className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-title text-title-md">Telegram bot</p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Send achievements anytime to @CareerLogBot
                </p>
                {tgConnected && (
                  <p className="font-label text-label-sm text-light-success dark:text-dark-success mt-1">
                    Connected as {state.connections.telegram.handle || '@mayalin_dev'}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleTelegram}
              className={`px-gutter-md py-2 min-h-[40px] rounded-md font-label text-label-lg shrink-0 whitespace-nowrap transition-colors ${
                tgConnected
                  ? 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                  : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90'
              }`}
            >
              {tgConnected ? 'Connected' : 'Connect Telegram'}
            </button>
          </div>

          {/* LinkedIn */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <div className="flex items-start gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container shrink-0">
                <Briefcase className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-title text-title-md">LinkedIn</p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Publishes only when you click Publish
                </p>
                {liConnected && (
                  <p className="font-label text-label-sm text-light-success dark:text-dark-success mt-1">
                    Connected as {state.profile.fullName || 'Maya Lin'}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleLinkedIn}
              className={`px-gutter-md py-2 min-h-[40px] rounded-md font-label text-label-lg shrink-0 whitespace-nowrap transition-colors ${
                liConnected
                  ? 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                  : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90'
              }`}
            >
              {liConnected ? 'Connected' : 'Connect LinkedIn'}
            </button>
          </div>
        </section>

        {/* Step 2: Profile Basics */}
        <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title text-title-md">2. Profile basics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md">Full name</span>
              <input
                type="text"
                value={state.profile.fullName}
                onChange={(e) => updateProfile({ fullName: e.target.value })}
                placeholder="Maya Lin"
                className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md">Headline / Role</span>
              <input
                type="text"
                value={state.profile.headline}
                onChange={(e) => updateProfile({ headline: e.target.value })}
                placeholder="B.S. Computer Science ’27"
                className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">City &amp; target roles</span>
            <input
              type="text"
              value={state.profile.locationAndRoles}
              onChange={(e) => updateProfile({ locationAndRoles: e.target.value })}
              placeholder="San Francisco, CA · Cloud & Backend Internships"
              className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
          </label>
        </section>

        {/* Step 3: Optional Old CV & Writing Samples */}
        <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title text-title-md">3. Import existing CV &amp; voice (optional)</h2>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">Upload old CV (PDF, image, or text)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,image/*,.doc,.docx"
              onChange={handleCvFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={parsingCv}
              className="flex flex-col items-center justify-center gap-gutter-xs p-gutter-lg rounded-md border border-dashed border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors disabled:opacity-60"
            >
              {parsingCv ? (
                <Loader2 className="w-6 h-6 text-light-primary dark:text-dark-primary animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-6 h-6 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              )}
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                {parsingCv ? 'Reading CV...' : 'Tap to choose a file'}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                We’ll pull your past headline and location automatically
              </span>
            </button>

            {state.profile.uploadedCvName && (
              <div className="flex items-center gap-gutter-xs mt-1 text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md">
                <FileText className="w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span>{state.profile.uploadedCvName}</span>
              </div>
            )}
            {cvNotice && (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {cvNotice}
              </p>
            )}
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">Paste 1–2 writing samples</span>
            <textarea
              rows={3}
              value={state.profile.writingSamples}
              onChange={(e) => updateProfile({ writingSamples: e.target.value })}
              placeholder="Paste a past LinkedIn post or short bio so drafts match your natural voice..."
              className="w-full p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
          </label>
        </section>

        {/* Consent & Finish */}
        <section className="flex flex-col gap-gutter-md pb-gutter-xl">
          <label className="flex items-start gap-gutter-sm p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer">
            <input
              type="checkbox"
              checked={state.profile.consented}
              onChange={(e) => updateProfile({ consented: e.target.checked })}
              className="mt-0.5 w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-light-primary dark:accent-dark-primary shrink-0"
            />
            <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
              I agree to CareerLog storing my career record. I understand nothing will ever be published to LinkedIn or X without my explicit approval.
            </span>
          </label>

          <button
            type="button"
            disabled={!state.profile.consented}
            onClick={completeOnboarding}
            className="inline-flex items-center justify-center gap-gutter-sm w-full px-gutter-lg py-3.5 min-h-[48px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <span>Continue to Home</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </section>
      </main>
    </div>
  );
}
