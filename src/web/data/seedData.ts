import type { ActivityType, CareerLogState } from '../types';

export const ACTIVITY_TYPE_META: Record<
  ActivityType,
  { label: string; pluralLabel: string }
> = {
  certificate: { label: 'Certificate', pluralLabel: 'Certificates' },
  project: { label: 'Project', pluralLabel: 'Projects' },
  course: { label: 'Course', pluralLabel: 'Courses' },
  job: { label: 'Job', pluralLabel: 'Jobs' },
  volunteering: { label: 'Volunteering', pluralLabel: 'Volunteering' },
  award: { label: 'Award', pluralLabel: 'Awards' },
  event: { label: 'Event', pluralLabel: 'Events' },
};

export function formatActivityDate(dateIso: string, dateLabel?: string): string {
  if (dateLabel && dateLabel.trim().length > 0) return dateLabel;
  if (!dateIso) return '';
  const parts = dateIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return dateIso;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function createSeedState(): CareerLogState {
  return {
    onboarded: true,
    profile: {
      fullName: 'Maya Lin',
      handle: '@mayalin_dev',
      email: 'maya.lin@university.edu',
      headline: 'B.S. Computer Science ’27',
      locationAndRoles: 'San Francisco, CA · Cloud & Backend Internships',
      writingSamples:
        'Wrapped up my summer internship at Northstar Labs—learned a ton about debugging distributed queues and writing clearer PRs.',
      uploadedCvName: null,
      consented: true,
    },
    activities: [
      {
        id: 'act-aws-cp',
        title: 'AWS Certified Cloud Practitioner',
        type: 'certificate',
        date: '2026-12-14',
        organization: 'Amazon Web Services',
        summary:
          'Earned AWS Certified Cloud Practitioner credential, demonstrating foundational knowledge of cloud architecture, IAM security, and cost optimization.',
        evidence: 'AWS_Certificate.pdf · Uploaded via Telegram',
        skills: ['Cloud Architecture', 'AWS IAM', 'Cloud Security'],
        platform: 'linkedin',
        createdAt: '2026-12-14T10:00:00.000Z',
      },
      {
        id: 'act-transit-tracker',
        title: 'Campus Transit Tracker',
        type: 'project',
        date: '2026-11-28',
        dateLabel: 'Nov 28, 2026 · 2nd Place',
        organization: 'SF State Hackathon',
        summary:
          'Built a real-time shuttle arrival web app using GTFS feeds and React, serving 340+ students during finals week.',
        evidence: 'github.com/mayalin/transit-tracker · Demo video',
        skills: ['React & TypeScript', 'REST APIs', 'Product Design'],
        platform: 'linkedin',
        createdAt: '2026-11-28T18:30:00.000Z',
      },
      {
        id: 'act-northstar-intern',
        title: 'Backend Engineering Intern',
        type: 'job',
        date: '2026-08-18',
        dateLabel: 'Summer 2026',
        organization: 'Northstar Labs',
        summary:
          'Reduced queue retry latency by 28% across Python worker services and wrote integration tests for billing webhooks.',
        evidence: 'Offer_Letter_Northstar.pdf',
        skills: ['Python', 'SQL', 'Distributed Systems'],
        platform: 'cv',
        createdAt: '2026-08-18T12:00:00.000Z',
      },
      {
        id: 'act-python-mentor',
        title: 'Intro to Python Workshop Mentor',
        type: 'volunteering',
        date: '2026-10-12',
        organization: 'CodeForAll SF',
        summary:
          'Guided 18 high school students through building their first command-line game in Python.',
        evidence: 'Mentor_Photo_Oct2026.jpg',
        skills: ['Python', 'Mentorship', 'Technical Communication'],
        platform: 'cv',
        createdAt: '2026-10-12T15:00:00.000Z',
      },
    ],
    drafts: [
      {
        id: 'draft-aws-cp',
        activityId: 'act-aws-cp',
        activityTitle: 'AWS Certified Cloud Practitioner',
        status: 'pending',
        platform: 'linkedin',
        createdAtLabel: '2h ago',
        updatedAt: '2026-12-14T10:15:00.000Z',
        activeFormat: 'short',
        copy: {
          short:
            'Passed the AWS Cloud Practitioner exam this week! Excited to keep building my cloud & backend skills as I look ahead to summer 2027 internships. #CloudComputing #AWS',
          story:
            'When I started studying cloud architecture a month ago, IAM policies felt like a maze. Breaking them down into small hands-on labs made everything click—and today I officially passed the AWS Cloud Practitioner exam. Grateful for the steady progress and excited to apply this to my next project.',
          achievement:
            'Milestone unlocked: AWS Certified Cloud Practitioner.\n\nFocused on core cloud architecture, IAM security fundamentals, and cost-aware design. Added to my CareerLog record and ready for upcoming software & cloud engineering roles.',
        },
      },
      {
        id: 'draft-transit-tracker',
        activityId: 'act-transit-tracker',
        activityTitle: 'Campus Transit Tracker',
        status: 'pending',
        platform: 'linkedin',
        createdAtLabel: 'Nov 28',
        updatedAt: '2026-11-28T19:00:00.000Z',
        activeFormat: 'short',
        copy: {
          short:
            'We took 2nd place at SF State Hackathon with Campus Transit Tracker—a real-time shuttle app used by 340+ students during finals week. #React #TypeScript #Hackathon',
          story:
            'Too many late-night waits at the campus shuttle stop during finals week inspired our weekend build. Using live GTFS feeds and React, we shipped Campus Transit Tracker in 36 hours—and watched over 340 students actually use it between exams. Proud of our team for taking 2nd place.',
          achievement:
            'Project milestone: Campus Transit Tracker (2nd Place, SF State Hackathon).\n\nBuilt a real-time shuttle arrival web app with React, TypeScript, and GTFS REST APIs serving 340+ students during finals week.',
        },
      },
    ],
    connections: {
      telegram: {
        connected: true,
        handle: '@mayalin_dev',
      },
      linkedin: {
        status: 'expired',
        name: 'Maya Lin',
      },
      x: {
        ready: true,
      },
    },
    preferences: {
      voice: 'Warm & concise (recommended)',
      includeHashtags: true,
      darkMode: false,
    },
    cvSections: {
      experience: true,
      projects: true,
      certificates: true,
      skills: true,
      volunteering: true,
    },
  };
}

export function buildDraftTemplates(
  title: string,
  organization: string,
  summary: string,
  skills: string[],
  includeHashtags: boolean
) {
  const orgPart = organization ? ` (${organization})` : '';
  const tags = includeHashtags && skills.length > 0
    ? ' ' + skills.slice(0, 2).map((s) => '#' + s.replace(/[^a-zA-Z0-9]/g, '')).filter((t) => t.length > 1).join(' ')
    : '';
  const shortBase = `Added a new milestone: ${title}${orgPart}. ${summary.split('.')[0]}.`;
  const short = (shortBase + tags).slice(0, 275);
  const story = `Just wrapped up ${title}${orgPart}. ${summary} Capturing this while it is fresh so I can build on what I learned in my next role or project.${tags}`;
  const achievement = `Milestone added: ${title}${orgPart}.\n\n${summary}\n\nSkills linked: ${skills.join(' · ') || 'General'}`;
  return { short, story, achievement };
}
