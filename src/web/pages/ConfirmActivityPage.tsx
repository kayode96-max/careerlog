import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Contrast,
  FileText,
  Plus,
} from 'lucide-react';
import { useCareerLog } from '../hooks/useCareerLog';
import type { ActivityType, PlatformChoice } from '../types';

const ACTIVITY_TYPES: Array<{ value: ActivityType; label: string }> = [
  { value: 'certificate', label: 'Certificate' },
  { value: 'course', label: 'Course' },
  { value: 'event', label: 'Event' },
  { value: 'project', label: 'Project' },
  { value: 'job', label: 'Job' },
  { value: 'award', label: 'Award' },
  { value: 'volunteering', label: 'Volunteering' },
];

const PLATFORM_OPTIONS: Array<{ value: PlatformChoice; title: string; subtitle: string }> = [
  { value: 'linkedin', title: 'LinkedIn', subtitle: 'CV + post draft' },
  { value: 'x', title: 'X', subtitle: 'CV + short draft' },
  { value: 'cv', title: 'CV only', subtitle: 'No social draft' },
];

export function ConfirmActivityPage() {
  const {
    navigate,
    toggleDarkMode,
    pendingExtraction,
    setPendingExtraction,
    saveActivityFromExtraction,
  } = useCareerLog();

  const [newSkill, setNewSkill] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditing = Boolean(pendingExtraction.editingActivityId);

  const toggleSkill = (index: number) => {
    setPendingExtraction((prev) => ({
      ...prev,
      suggestedSkills: prev.suggestedSkills.map((skill, idx) =>
        idx === index ? { ...skill, selected: !skill.selected } : skill
      ),
    }));
  };

  const addCustomSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    setPendingExtraction((prev) => {
      const existingIdx = prev.suggestedSkills.findIndex(
        (s) => s.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (existingIdx >= 0) {
        return {
          ...prev,
          suggestedSkills: prev.suggestedSkills.map((s, idx) =>
            idx === existingIdx ? { ...s, selected: true } : s
          ),
        };
      }
      return {
        ...prev,
        suggestedSkills: [...prev.suggestedSkills, { name: trimmed, selected: true }],
      };
    });
    setNewSkill('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingExtraction.title.trim()) {
      setValidationError('Please enter a title for this activity.');
      return;
    }
    setValidationError(null);
    const { draftId } = saveActivityFromExtraction(pendingExtraction);
    if (pendingExtraction.platform === 'cv' || !draftId) {
      navigate('activities');
    } else {
      navigate('drafts');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Focused Task Flow Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-2xl mx-auto px-gutter-md h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate(isEditing ? 'activities' : 'home')}
            className="inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-lg">{isEditing ? 'Activities' : 'Home'}</span>
          </button>
          <h1 className="font-title text-title-md whitespace-nowrap">
            {isEditing ? 'Edit activity' : 'Confirm activity'}
          </h1>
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

      <form
        onSubmit={handleSave}
        className="flex-1 max-w-2xl w-full mx-auto px-gutter-md py-gutter-lg flex flex-col gap-gutter-lg"
      >
        {/* Source Evidence Bar */}
        <div className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <FileText className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm truncate">{pendingExtraction.sourceLabel}</span>
          </div>
          <span className="font-label text-label-sm text-light-success dark:text-dark-success shrink-0">
            Ready
          </span>
        </div>

        {/* Editable Extracted Fields */}
        <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title text-title-md">Activity details</h2>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">Title</span>
            <input
              type="text"
              required
              value={pendingExtraction.title}
              onChange={(e) => {
                setPendingExtraction((prev) => ({ ...prev, title: e.target.value }));
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g. AWS Certified Cloud Practitioner"
              className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
            {validationError && (
              <span className="font-body text-body-sm text-light-error dark:text-dark-error">
                {validationError}
              </span>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md">Type</span>
              <select
                value={pendingExtraction.type}
                onChange={(e) =>
                  setPendingExtraction((prev) => ({
                    ...prev,
                    type: e.target.value as ActivityType,
                  }))
                }
                className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md">Date</span>
              <input
                type="date"
                value={pendingExtraction.date}
                onChange={(e) =>
                  setPendingExtraction((prev) => ({ ...prev, date: e.target.value }))
                }
                className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">Organization / Issuer</span>
            <input
              type="text"
              value={pendingExtraction.organization}
              onChange={(e) =>
                setPendingExtraction((prev) => ({ ...prev, organization: e.target.value }))
              }
              placeholder="e.g. Amazon Web Services"
              className="w-full px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">CV summary bullet</span>
            <textarea
              rows={3}
              value={pendingExtraction.summary}
              onChange={(e) =>
                setPendingExtraction((prev) => ({ ...prev, summary: e.target.value }))
              }
              placeholder="One clear sentence describing what you achieved..."
              className="w-full p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
          </label>
        </section>

        {/* Interactive Skill Toggle Buttons */}
        <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <h2 className="font-title text-title-md">Skills to link</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tap to include or exclude from your Skills record.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {pendingExtraction.suggestedSkills.map((skill, index) => (
              <button
                key={`${skill.name}-${index}`}
                type="button"
                aria-pressed={skill.selected}
                onClick={() => toggleSkill(index)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 min-h-[36px] rounded-full font-label text-label-md transition-colors whitespace-nowrap ${
                  skill.selected
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                }`}
              >
                {skill.selected ? (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{skill.name}</span>
              </button>
            ))}

            <div className="flex items-center gap-gutter-xs w-full sm:w-auto mt-1 sm:mt-0">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSkill();
                  }
                }}
                placeholder="Add skill..."
                className="px-gutter-md py-1.5 min-h-[36px] w-40 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary outline-none"
              />
              <button
                type="button"
                onClick={addCustomSkill}
                className="inline-flex items-center gap-1 px-gutter-md py-1.5 min-h-[36px] rounded-full border border-dashed border-light-outline dark:border-dark-outline text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </section>

        {/* Platform Choice */}
        <section className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <h2 className="font-title text-title-md">Where should we prepare this?</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Drafts are saved privately for you to review—nothing posts automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            {PLATFORM_OPTIONS.map((opt) => {
              const checked = pendingExtraction.platform === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-center gap-gutter-sm p-gutter-md rounded-md border cursor-pointer transition-colors ${
                    checked
                      ? 'border-light-primary dark:border-dark-primary bg-light-primary-container/30 dark:bg-dark-primary-container/30'
                      : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                  }`}
                >
                  <input
                    type="radio"
                    name="platform"
                    value={opt.value}
                    checked={checked}
                    onChange={() =>
                      setPendingExtraction((prev) => ({ ...prev, platform: opt.value }))
                    }
                    className="accent-light-primary dark:accent-dark-primary shrink-0"
                  />
                  <div>
                    <p className="font-label text-label-lg">{opt.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {opt.subtitle}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Save CTA */}
        <div className="pb-gutter-xl">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-sm w-full px-gutter-lg py-3.5 min-h-[48px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <span>
              {pendingExtraction.platform === 'cv' ? 'Save to CV only' : 'Save & review draft'}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
