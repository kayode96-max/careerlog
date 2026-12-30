import { useState } from 'react';
import { FileDown, FileText, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useCareerLog } from '../hooks/useCareerLog';
import { formatActivityDate } from '../data/seedData';
import { downloadWordCv } from '../utils/export';
import type { CvSections } from '../types';

const SECTION_TOGGLES: Array<{ key: keyof CvSections; label: string }> = [
  { key: 'experience', label: 'Experience' },
  { key: 'projects', label: 'Projects' },
  { key: 'certificates', label: 'Certificates' },
  { key: 'skills', label: 'Skills' },
  { key: 'volunteering', label: 'Volunteering' },
];

export function CVPage() {
  const { state, allSkills, updateCvSections } = useCareerLog();
  const [toast, setToast] = useState<string | null>(null);

  const jobs = state.activities.filter((a) => a.type === 'job');
  const projects = state.activities.filter((a) => a.type === 'project' || a.type === 'award');
  const certs = state.activities.filter((a) => a.type === 'certificate' || a.type === 'course');
  const volunteering = state.activities.filter((a) => a.type === 'volunteering' || a.type === 'event');
  const skillNames = allSkills.map((s) => s.name);

  const cityPart =
    state.profile.locationAndRoles.split('·')[0]?.trim() || state.profile.locationAndRoles;
  const headerLine = [cityPart, state.profile.email, state.profile.headline]
    .filter(Boolean)
    .join(' · ');

  const handleDownloadPdf = () => {
    setToast('Opening print view — choose "Save as PDF" to export.');
    setTimeout(() => window.print(), 150);
  };

  const handleDownloadWord = () => {
    const filename = downloadWordCv(
      state.profile,
      state.activities,
      skillNames,
      state.cvSections
    );
    setToast(`Downloaded ${filename}.`);
  };

  return (
    <AppShell title="CV" activeNav="cv">
      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="no-print flex items-center justify-between gap-gutter-sm p-gutter-md rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container"
        >
          <span className="font-label text-label-lg">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
            className="p-1 rounded-full hover:opacity-75 transition-opacity"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Download Buttons */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[48px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <FileDown className="w-5 h-5" aria-hidden="true" />
          <span>Download PDF</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadWord}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[48px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
        >
          <FileText className="w-5 h-5" aria-hidden="true" />
          <span>Download Word</span>
        </button>
      </div>

      {/* Choose Sections */}
      <section className="no-print flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
        <h2 className="font-title text-title-md">Sections to include</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
          {SECTION_TOGGLES.map((sec) => (
            <label key={sec.key} className="flex items-center gap-gutter-sm cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={state.cvSections[sec.key]}
                onChange={(e) => updateCvSections({ [sec.key]: e.target.checked })}
                className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-light-primary dark:accent-dark-primary shrink-0"
              />
              <span className="font-body text-body-md">{sec.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Live CV Preview */}
      <section
        aria-label="Live CV preview"
        className="print-sheet flex flex-col gap-gutter-md p-gutter-lg sm:p-gutter-xl rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-headline text-headline-md">
            {state.profile.fullName.trim() || 'Maya Lin'}
          </h2>
          {headerLine && (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {headerLine}
            </p>
          )}
        </div>

        {state.cvSections.experience && jobs.length > 0 && (
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-light-primary dark:text-dark-primary font-semibold">
              Experience
            </h3>
            {jobs.map((job) => (
              <div key={job.id} className="flex flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <p className="font-title text-title-md">
                    {job.title}
                    {job.organization ? ` · ${job.organization}` : ''}
                  </p>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {formatActivityDate(job.date, job.dateLabel)}
                  </span>
                </div>
                {job.summary && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {job.summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {state.cvSections.projects && projects.length > 0 && (
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-light-primary dark:text-dark-primary font-semibold">
              Projects
            </h3>
            {projects.map((proj) => (
              <div key={proj.id} className="flex flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <p className="font-title text-title-md">{proj.title}</p>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {formatActivityDate(proj.date, proj.dateLabel)}
                  </span>
                </div>
                {proj.summary && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {proj.summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {state.cvSections.certificates && certs.length > 0 && (
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-label text-label-md text-light-primary dark:text-dark-primary font-semibold">
              Certificates
            </h3>
            {certs.map((cert) => (
              <div key={cert.id} className="flex items-baseline justify-between gap-gutter-sm">
                <p className="font-body text-body-md">
                  {cert.title}
                  {cert.organization ? ` — ${cert.organization}` : ''}
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                  {formatActivityDate(cert.date, cert.dateLabel)}
                </span>
              </div>
            ))}
          </div>
        )}

        {state.cvSections.skills && skillNames.length > 0 && (
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-label text-label-md text-light-primary dark:text-dark-primary font-semibold">
              Skills
            </h3>
            <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
              {skillNames.join(' · ')}
            </p>
          </div>
        )}

        {state.cvSections.volunteering && volunteering.length > 0 && (
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-label text-label-md text-light-primary dark:text-dark-primary font-semibold">
              Volunteering
            </h3>
            {volunteering.map((item) => (
              <div key={item.id} className="flex items-baseline justify-between gap-gutter-sm">
                <p className="font-body text-body-md">
                  {item.title}
                  {item.organization ? ` — ${item.organization}` : ''}
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                  {formatActivityDate(item.date, item.dateLabel)}
                </span>
              </div>
            ))}
          </div>
        )}

        {state.activities.length === 0 && (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No activities added yet. Add updates from Home to populate your CV automatically.
          </p>
        )}
      </section>
    </AppShell>
  );
}
