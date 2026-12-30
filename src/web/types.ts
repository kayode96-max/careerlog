export type RouteId =
  | 'landing'
  | 'onboarding'
  | 'home'
  | 'activities'
  | 'skills'
  | 'confirm'
  | 'drafts'
  | 'cv'
  | 'settings';

export type ActivityType =
  | 'certificate'
  | 'course'
  | 'event'
  | 'project'
  | 'job'
  | 'award'
  | 'volunteering';

export type DraftFormat = 'short' | 'story' | 'achievement';

export type PlatformChoice = 'linkedin' | 'x' | 'cv';

export type VoicePreference =
  | 'Warm & concise (recommended)'
  | 'Reflective & story-driven'
  | 'Direct & achievement-focused';

export interface Profile {
  fullName: string;
  handle: string;
  email: string;
  headline: string;
  locationAndRoles: string;
  writingSamples: string;
  uploadedCvName: string | null;
  consented: boolean;
}

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  date: string; // YYYY-MM-DD
  dateLabel?: string; // Optional display override like "Summer 2026"
  organization: string;
  summary: string;
  evidence: string;
  skills: string[];
  platform: PlatformChoice;
  createdAt: string;
}

export interface Draft {
  id: string;
  activityId: string;
  activityTitle: string;
  status: 'pending' | 'published';
  platform: PlatformChoice;
  createdAtLabel: string;
  updatedAt: string;
  publishedAt?: string;
  activeFormat: DraftFormat;
  copy: Record<DraftFormat, string>;
}

export interface Connections {
  telegram: {
    connected: boolean;
    handle: string;
  };
  linkedin: {
    status: 'connected' | 'expired' | 'disconnected';
    name: string;
  };
  x: {
    ready: boolean;
  };
}

export interface Preferences {
  voice: VoicePreference;
  includeHashtags: boolean;
  darkMode: boolean;
}

export interface CvSections {
  experience: boolean;
  projects: boolean;
  certificates: boolean;
  skills: boolean;
  volunteering: boolean;
}

export interface PendingExtraction {
  editingActivityId: string | null;
  sourceLabel: string;
  title: string;
  type: ActivityType;
  date: string;
  organization: string;
  summary: string;
  suggestedSkills: { name: string; selected: boolean }[];
  platform: PlatformChoice;
  drafts: Record<DraftFormat, string>;
  evidence: string;
}

export interface CareerLogState {
  profile: Profile;
  activities: Activity[];
  drafts: Draft[];
  connections: Connections;
  preferences: Preferences;
  cvSections: CvSections;
  onboarded: boolean;
}
