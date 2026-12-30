import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Activity,
  CareerLogState,
  Connections,
  CvSections,
  Draft,
  DraftFormat,
  PendingExtraction,
  PlatformChoice,
  Preferences,
  Profile,
  RouteId,
} from '../types';
import { buildDraftTemplates, createSeedState } from '../data/seedData';

const STORAGE_KEY = 'careerlog_state_v1';
const VALID_ROUTES: RouteId[] = [
  'landing',
  'onboarding',
  'home',
  'activities',
  'skills',
  'confirm',
  'drafts',
  'cv',
  'settings',
];

function parseRouteFromHash(): RouteId {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (VALID_ROUTES.includes(hash as RouteId)) {
    return hash as RouteId;
  }
  return 'landing';
}

function loadInitialState(): CareerLogState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<CareerLogState>;
    const seed = createSeedState();
    return {
      onboarded: typeof parsed.onboarded === 'boolean' ? parsed.onboarded : seed.onboarded,
      profile: { ...seed.profile, ...(parsed.profile ?? {}) },
      activities: Array.isArray(parsed.activities) ? parsed.activities : seed.activities,
      drafts: Array.isArray(parsed.drafts) ? parsed.drafts : seed.drafts,
      connections: {
        telegram: { ...seed.connections.telegram, ...(parsed.connections?.telegram ?? {}) },
        linkedin: { ...seed.connections.linkedin, ...(parsed.connections?.linkedin ?? {}) },
        x: { ...seed.connections.x, ...(parsed.connections?.x ?? {}) },
      },
      preferences: { ...seed.preferences, ...(parsed.preferences ?? {}) },
      cvSections: { ...seed.cvSections, ...(parsed.cvSections ?? {}) },
    };
  } catch {
    return createSeedState();
  }
}

function makeDefaultExtraction(seed?: Partial<PendingExtraction>): PendingExtraction {
  const today = new Date().toISOString().slice(0, 10);
  return {
    editingActivityId: null,
    sourceLabel: 'Manual entry',
    title: '',
    type: 'certificate',
    date: today,
    organization: '',
    summary: '',
    suggestedSkills: [],
    platform: 'linkedin',
    drafts: { short: '', story: '', achievement: '' },
    evidence: 'Added directly in CareerLog',
    ...seed,
  };
}

interface CareerLogContextValue {
  state: CareerLogState;
  route: RouteId;
  navigate: (nextRoute: RouteId) => void;
  toggleDarkMode: () => void;
  setDarkMode: (value: boolean) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateConnections: (patch: Partial<Connections>) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  updateCvSections: (patch: Partial<CvSections>) => void;
  completeOnboarding: () => void;
  resetAccount: () => void;

  pendingExtraction: PendingExtraction;
  setPendingExtraction: React.Dispatch<React.SetStateAction<PendingExtraction>>;
  startManualExtraction: (note?: string, fileName?: string) => void;
  startEditActivity: (activity: Activity) => void;
  saveActivityFromExtraction: (extraction: PendingExtraction) => {
    activity: Activity;
    draftId: string | null;
  };
  deleteActivity: (activityId: string) => void;

  selectedActivityId: string | null;
  setSelectedActivityId: (id: string | null) => void;

  selectedDraftId: string | null;
  setSelectedDraftId: (id: string | null) => void;
  ensureDraftForActivity: (activity: Activity) => string;
  updateDraftCopy: (draftId: string, format: DraftFormat, text: string) => void;
  setDraftFormat: (draftId: string, format: DraftFormat) => void;
  publishDraft: (draftId: string) => void;

  allSkills: Array<{ name: string; activities: Activity[] }>;
}

const CareerLogContext = createContext<CareerLogContextValue | null>(null);

export function CareerLogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CareerLogState>(() => loadInitialState());
  const [route, setRoute] = useState<RouteId>(() => parseRouteFromHash());
  const [pendingExtraction, setPendingExtraction] = useState<PendingExtraction>(() =>
    makeDefaultExtraction({
      sourceLabel: 'AWS_Certificate.pdf',
      title: 'AWS Certified Cloud Practitioner',
      type: 'certificate',
      date: '2026-12-14',
      organization: 'Amazon Web Services',
      summary:
        'Earned AWS Certified Cloud Practitioner credential, demonstrating foundational knowledge of cloud architecture, IAM security, and cost optimization.',
      suggestedSkills: [
        { name: 'Cloud Architecture', selected: true },
        { name: 'AWS IAM', selected: true },
        { name: 'Cloud Security', selected: true },
        { name: 'Billing & Pricing', selected: false },
      ],
      evidence: 'AWS_Certificate.pdf · Uploaded via web',
      drafts: {
        short:
          'Passed the AWS Cloud Practitioner exam this week! Excited to keep building my cloud & backend skills as I look ahead to summer 2027 internships. #CloudComputing #AWS',
        story:
          'When I started studying cloud architecture a month ago, IAM policies felt like a maze. Breaking them down into small hands-on labs made everything click—and today I officially passed the AWS Cloud Practitioner exam.',
        achievement:
          'Milestone unlocked: AWS Certified Cloud Practitioner.\n\nFocused on core cloud architecture, IAM security fundamentals, and cost-aware design.',
      },
    })
  );
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(() => {
    const firstPending = loadInitialState().drafts.find((d) => d.status === 'pending');
    return firstPending?.id ?? null;
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.preferences.darkMode);
  }, [state.preferences.darkMode]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Listen to browser hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((nextRoute: RouteId) => {
    setRoute(nextRoute);
    const targetHash = nextRoute === 'landing' ? '#/' : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        darkMode: !prev.preferences.darkMode,
      },
    }));
  }, []);

  const setDarkMode = useCallback((value: boolean) => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        darkMode: value,
      },
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const updateConnections = useCallback((patch: Partial<Connections>) => {
    setState((prev) => ({
      ...prev,
      connections: {
        telegram: patch.telegram ? { ...prev.connections.telegram, ...patch.telegram } : prev.connections.telegram,
        linkedin: patch.linkedin ? { ...prev.connections.linkedin, ...patch.linkedin } : prev.connections.linkedin,
        x: patch.x ? { ...prev.connections.x, ...patch.x } : prev.connections.x,
      },
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const updateCvSections = useCallback((patch: Partial<CvSections>) => {
    setState((prev) => ({
      ...prev,
      cvSections: { ...prev.cvSections, ...patch },
    }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      profile: { ...prev.profile, consented: true },
    }));
    navigate('home');
  }, [navigate]);

  const resetAccount = useCallback(() => {
    const emptyState: CareerLogState = {
      ...createSeedState(),
      onboarded: false,
      activities: [],
      drafts: [],
      profile: {
        fullName: '',
        handle: '',
        email: '',
        headline: '',
        locationAndRoles: '',
        writingSamples: '',
        uploadedCvName: null,
        consented: false,
      },
      connections: {
        telegram: { connected: false, handle: '' },
        linkedin: { status: 'disconnected', name: '' },
        x: { ready: true },
      },
    };
    setState(emptyState);
    setSelectedActivityId(null);
    setSelectedDraftId(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(emptyState));
    } catch {
      // Ignore
    }
    navigate('landing');
  }, [navigate]);

  const startManualExtraction = useCallback(
    (note?: string, fileName?: string) => {
      const cleanNote = (note ?? '').trim();
      const firstSentence = cleanNote.split(/[.!\n]/)[0]?.trim() ?? '';
      setPendingExtraction(
        makeDefaultExtraction({
          sourceLabel: fileName ? `Uploaded ${fileName}` : 'Manual entry',
          title: firstSentence.slice(0, 60),
          summary: cleanNote,
          evidence: fileName ? `${fileName} · Uploaded via web` : 'Added via Home composer',
        })
      );
      navigate('confirm');
    },
    [navigate]
  );

  const startEditActivity = useCallback(
    (activity: Activity) => {
      setPendingExtraction({
        editingActivityId: activity.id,
        sourceLabel: activity.evidence || 'Existing record',
        title: activity.title,
        type: activity.type,
        date: activity.date,
        organization: activity.organization,
        summary: activity.summary,
        suggestedSkills: activity.skills.map((name) => ({ name, selected: true })),
        platform: activity.platform,
        evidence: activity.evidence,
        drafts: buildDraftTemplates(
          activity.title,
          activity.organization,
          activity.summary,
          activity.skills,
          state.preferences.includeHashtags
        ),
      });
      navigate('confirm');
    },
    [navigate, state.preferences.includeHashtags]
  );

  const saveActivityFromExtraction = useCallback(
    (extraction: PendingExtraction) => {
      const selectedSkills = extraction.suggestedSkills
        .filter((s) => s.selected && s.name.trim().length > 0)
        .map((s) => s.name.trim());
      const nowIso = new Date().toISOString();
      const activityId = extraction.editingActivityId || `act-${Date.now()}`;

      const nextActivity: Activity = {
        id: activityId,
        title: extraction.title.trim() || 'Untitled Activity',
        type: extraction.type,
        date: extraction.date || nowIso.slice(0, 10),
        organization: extraction.organization.trim(),
        summary: extraction.summary.trim(),
        evidence: extraction.evidence.trim() || extraction.sourceLabel || 'Added via web',
        skills: selectedSkills,
        platform: extraction.platform,
        createdAt: nowIso,
      };

      const shouldCreateDraft = extraction.platform !== 'cv';
      const fallbackTemplates = buildDraftTemplates(
        nextActivity.title,
        nextActivity.organization,
        nextActivity.summary,
        selectedSkills,
        state.preferences.includeHashtags
      );
      const draftCopy: Record<DraftFormat, string> = {
        short: extraction.drafts.short?.trim() || fallbackTemplates.short,
        story: extraction.drafts.story?.trim() || fallbackTemplates.story,
        achievement: extraction.drafts.achievement?.trim() || fallbackTemplates.achievement,
      };

      let resultingDraftId: string | null = null;

      setState((prev) => {
        const exists = prev.activities.some((a) => a.id === activityId);
        const updatedActivities = exists
          ? prev.activities.map((a) =>
              a.id === activityId ? { ...nextActivity, dateLabel: undefined, createdAt: a.createdAt } : a
            )
          : [nextActivity, ...prev.activities];

        let updatedDrafts = prev.drafts;
        if (shouldCreateDraft) {
          const existingDraft = prev.drafts.find((d) => d.activityId === activityId);
          if (existingDraft) {
            resultingDraftId = existingDraft.id;
            updatedDrafts = prev.drafts.map((d) =>
              d.id === existingDraft.id
                ? {
                    ...d,
                    activityTitle: nextActivity.title,
                    platform: extraction.platform,
                    updatedAt: nowIso,
                  }
                : d
            );
          } else {
            const newDraftId = `draft-${Date.now()}`;
            resultingDraftId = newDraftId;
            const newDraft: Draft = {
              id: newDraftId,
              activityId,
              activityTitle: nextActivity.title,
              status: 'pending',
              platform: extraction.platform as PlatformChoice,
              createdAtLabel: 'Just now',
              updatedAt: nowIso,
              activeFormat: 'short',
              copy: draftCopy,
            };
            updatedDrafts = [newDraft, ...prev.drafts];
          }
        }

        return {
          ...prev,
          activities: updatedActivities,
          drafts: updatedDrafts,
        };
      });

      if (resultingDraftId) {
        setSelectedDraftId(resultingDraftId);
      }

      return { activity: nextActivity, draftId: resultingDraftId };
    },
    [state.preferences.includeHashtags]
  );

  const deleteActivity = useCallback((activityId: string) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== activityId),
      drafts: prev.drafts.filter((d) => d.activityId !== activityId),
    }));
    setSelectedActivityId((prev) => (prev === activityId ? null : prev));
  }, []);

  const ensureDraftForActivity = useCallback(
    (activity: Activity) => {
      const existing = state.drafts.find((d) => d.activityId === activity.id);
      if (existing) {
        setSelectedDraftId(existing.id);
        return existing.id;
      }
      const newId = `draft-${Date.now()}`;
      const newDraft: Draft = {
        id: newId,
        activityId: activity.id,
        activityTitle: activity.title,
        status: 'pending',
        platform: activity.platform === 'cv' ? 'linkedin' : activity.platform,
        createdAtLabel: 'Just now',
        updatedAt: new Date().toISOString(),
        activeFormat: 'short',
        copy: buildDraftTemplates(
          activity.title,
          activity.organization,
          activity.summary,
          activity.skills,
          state.preferences.includeHashtags
        ),
      };
      setState((prev) => ({
        ...prev,
        drafts: [newDraft, ...prev.drafts],
      }));
      setSelectedDraftId(newId);
      return newId;
    },
    [state.drafts, state.preferences.includeHashtags]
  );

  const updateDraftCopy = useCallback((draftId: string, format: DraftFormat, text: string) => {
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) =>
        d.id === draftId
          ? {
              ...d,
              updatedAt: new Date().toISOString(),
              copy: { ...d.copy, [format]: text },
            }
          : d
      ),
    }));
  }, []);

  const setDraftFormat = useCallback((draftId: string, format: DraftFormat) => {
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) => (d.id === draftId ? { ...d, activeFormat: format } : d)),
    }));
  }, []);

  const publishDraft = useCallback((draftId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) =>
        d.id === draftId ? { ...d, status: 'published', publishedAt: nowIso, updatedAt: nowIso } : d
      ),
    }));
  }, []);

  const allSkills = useMemo(() => {
    const map = new Map<string, { name: string; activities: Activity[] }>();
    for (const activity of state.activities) {
      for (const skill of activity.skills) {
        const key = skill.trim().toLowerCase();
        if (!key) continue;
        const entry = map.get(key);
        if (entry) {
          if (!entry.activities.some((a) => a.id === activity.id)) {
            entry.activities.push(activity);
          }
        } else {
          map.set(key, { name: skill.trim(), activities: [activity] });
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => b.activities.length - a.activities.length || a.name.localeCompare(b.name)
    );
  }, [state.activities]);

  const value: CareerLogContextValue = {
    state,
    route,
    navigate,
    toggleDarkMode,
    setDarkMode,
    updateProfile,
    updateConnections,
    updatePreferences,
    updateCvSections,
    completeOnboarding,
    resetAccount,
    pendingExtraction,
    setPendingExtraction,
    startManualExtraction,
    startEditActivity,
    saveActivityFromExtraction,
    deleteActivity,
    selectedActivityId,
    setSelectedActivityId,
    selectedDraftId,
    setSelectedDraftId,
    ensureDraftForActivity,
    updateDraftCopy,
    setDraftFormat,
    publishDraft,
    allSkills,
  };

  return <CareerLogContext.Provider value={value}>{children}</CareerLogContext.Provider>;
}

export function useCareerLog() {
  const ctx = useContext(CareerLogContext);
  if (!ctx) throw new Error('useCareerLog must be used inside CareerLogProvider');
  return ctx;
}
