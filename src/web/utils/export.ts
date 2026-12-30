import type { Activity, CareerLogState, CvSections, Profile } from '../types';
import { formatActivityDate } from '../data/seedData';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sanitizeFilenameBase(fullName: string): string {
  const cleaned = fullName.trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return cleaned || 'CareerLog';
}

export function downloadJsonExport(state: CareerLogState): string {
  const filename = `${sanitizeFilenameBase(state.profile.fullName)}_CareerLog_Export.json`;
  const payload = {
    exportedAt: new Date().toISOString(),
    profile: state.profile,
    activities: state.activities,
    drafts: state.drafts,
    preferences: state.preferences,
    cvSections: state.cvSections,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, filename);
  return filename;
}

export function downloadWordCv(
  profile: Profile,
  activities: Activity[],
  skills: string[],
  sections: CvSections
): string {
  const filename = `${sanitizeFilenameBase(profile.fullName)}_CV.doc`;

  const jobs = activities.filter((a) => a.type === 'job');
  const projects = activities.filter((a) => a.type === 'project' || a.type === 'award');
  const certs = activities.filter((a) => a.type === 'certificate' || a.type === 'course');
  const volunteering = activities.filter((a) => a.type === 'volunteering' || a.type === 'event');

  const cityPart = profile.locationAndRoles.split('·')[0]?.trim() || profile.locationAndRoles;
  const headerMeta = [cityPart, profile.email, profile.headline].filter(Boolean).join(' · ');

  const sectionHtml = (title: string, body: string) =>
    body
      ? `<h2 style="font-size:11pt;letter-spacing:0.08em;text-transform:uppercase;color:#1D6A63;margin:18pt 0 6pt;border-bottom:1px solid #C3C7C6;padding-bottom:2pt;">${escapeHtml(title)}</h2>${body}`
      : '';

  const experienceBody = sections.experience
    ? jobs
        .map(
          (a) =>
            `<p style="margin:6pt 0 2pt;"><strong>${escapeHtml(a.title)}${a.organization ? ' · ' + escapeHtml(a.organization) : ''}</strong> <span style="float:right;color:#56615F;font-size:10pt;">${escapeHtml(formatActivityDate(a.date, a.dateLabel))}</span></p><p style="margin:0 0 6pt;color:#2A3433;font-size:10pt;">${escapeHtml(a.summary)}</p>`
        )
        .join('')
    : '';

  const projectsBody = sections.projects
    ? projects
        .map(
          (a) =>
            `<p style="margin:6pt 0 2pt;"><strong>${escapeHtml(a.title)}</strong> <span style="float:right;color:#56615F;font-size:10pt;">${escapeHtml(formatActivityDate(a.date, a.dateLabel))}</span></p><p style="margin:0 0 6pt;color:#2A3433;font-size:10pt;">${escapeHtml(a.summary)}</p>`
        )
        .join('')
    : '';

  const certsBody = sections.certificates
    ? certs
        .map(
          (a) =>
            `<p style="margin:4pt 0;">${escapeHtml(a.title)}${a.organization ? ' — ' + escapeHtml(a.organization) : ''} <span style="float:right;color:#56615F;font-size:10pt;">${escapeHtml(formatActivityDate(a.date, a.dateLabel))}</span></p>`
        )
        .join('')
    : '';

  const skillsBody =
    sections.skills && skills.length > 0
      ? `<p style="margin:4pt 0;font-size:10pt;">${escapeHtml(skills.join(' · '))}</p>`
      : '';

  const volunteeringBody = sections.volunteering
    ? volunteering
        .map(
          (a) =>
            `<p style="margin:4pt 0;">${escapeHtml(a.title)}${a.organization ? ' — ' + escapeHtml(a.organization) : ''} <span style="float:right;color:#56615F;font-size:10pt;">${escapeHtml(formatActivityDate(a.date, a.dateLabel))}</span></p>`
        )
        .join('')
    : '';

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${escapeHtml(profile.fullName)} — CV</title></head>
<body style="font-family:Arial,sans-serif;color:#2A3433;max-width:720px;margin:24px auto;line-height:1.45;">
  <h1 style="font-size:20pt;margin:0 0 4pt;color:#181D1C;">${escapeHtml(profile.fullName)}</h1>
  <p style="margin:0 0 12pt;color:#56615F;font-size:10pt;">${escapeHtml(headerMeta)}</p>
  ${sectionHtml('Experience', experienceBody)}
  ${sectionHtml('Projects', projectsBody)}
  ${sectionHtml('Certificates', certsBody)}
  ${sectionHtml('Skills', skillsBody)}
  ${sectionHtml('Volunteering', volunteeringBody)}
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  triggerDownload(blob, filename);
  return filename;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}
