import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Filter,
  Paperclip,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ActivityIcon } from '../components/ActivityIcon';
import { useCareerLog } from '../hooks/useCareerLog';
import { ACTIVITY_TYPE_META, formatActivityDate } from '../data/seedData';
import type { Activity, ActivityType } from '../types';

const FILTER_OPTIONS: Array<{ value: 'all' | ActivityType; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'certificate', label: 'Certificates' },
  { value: 'project', label: 'Projects' },
  { value: 'course', label: 'Courses' },
  { value: 'job', label: 'Jobs' },
  { value: 'volunteering', label: 'Volunteering' },
  { value: 'award', label: 'Awards' },
];

export function ActivitiesPage() {
  const {
    state,
    navigate,
    selectedActivityId,
    setSelectedActivityId,
    startEditActivity,
    ensureDraftForActivity,
    deleteActivity,
    startManualExtraction,
  } = useCareerLog();

  const [filter, setFilter] = useState<'all' | ActivityType>('all');

  const filteredActivities = state.activities.filter(
    (item) => filter === 'all' || item.type === filter
  );

  const selectedActivity: Activity | null =
    state.activities.find((a) => a.id === selectedActivityId) ?? null;

  useEffect(() => {
    if (!selectedActivity) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedActivityId(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedActivity, setSelectedActivityId]);

  return (
    <AppShell
      title="Activities"
      activeNav="activities"
      headerRight={
        <button
          type="button"
          onClick={() => navigate('skills')}
          className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 min-h-[36px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
        >
          <Tag className="w-4 h-4" aria-hidden="true" />
          <span>View skills</span>
        </button>
      }
    >
      {/* Interactive Type Filter Controls */}
      <div
        className="flex items-center gap-gutter-sm overflow-x-auto pb-1"
        role="group"
        aria-label="Filter activities by type"
      >
        {FILTER_OPTIONS.map((option) => {
          const active = filter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(option.value)}
              className={`inline-flex items-center px-gutter-md py-1.5 min-h-[36px] rounded-full font-label text-label-md shrink-0 whitespace-nowrap transition-colors ${
                active
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Timeline List */}
      {filteredActivities.length > 0 ? (
        <div className="flex flex-col gap-gutter-sm">
          {filteredActivities.map((activity) => (
            <button
              key={activity.id}
              type="button"
              onClick={() => setSelectedActivityId(activity.id)}
              className="text-left flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
                    <ActivityIcon type={activity.type} className="w-[18px] h-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md truncate">{activity.title}</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                      {ACTIVITY_TYPE_META[activity.type].label}
                      {activity.organization ? ` · ${activity.organization}` : ''}
                      {' · '}
                      {formatActivityDate(activity.date, activity.dateLabel)}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 mt-1"
                  aria-hidden="true"
                />
              </div>

              {activity.skills.length > 0 && (
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activity.skills.join(' · ')}
                </p>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="p-gutter-xl rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center text-center gap-gutter-sm">
          <Filter className="w-7 h-7 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
          <h3 className="font-title text-title-md">No activities in this category yet</h3>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
            Send a message to @CareerLogBot or add an update from Home.
          </p>
          <div className="flex items-center gap-gutter-sm pt-1">
            {filter !== 'all' && (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="px-gutter-md py-2 min-h-[40px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg whitespace-nowrap"
              >
                Show all
              </button>
            )}
            <button
              type="button"
              onClick={() => startManualExtraction()}
              className="px-gutter-md py-2 min-h-[40px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg whitespace-nowrap"
            >
              Add update
            </button>
          </div>
        </div>
      )}

      {/* Activity Detail Modal / Sheet */}
      {selectedActivity && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-title"
          onClick={() => setSelectedActivityId(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-light-inverse-surface/50 dark:bg-dark-surface-dim/75"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg p-gutter-lg rounded-t-xl sm:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="min-w-0">
                <h2 id="detail-title" className="font-title text-title-lg">
                  {selectedActivity.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {ACTIVITY_TYPE_META[selectedActivity.type].label}
                  {selectedActivity.organization ? ` · ${selectedActivity.organization}` : ''}
                  {' · '}
                  {formatActivityDate(selectedActivity.date, selectedActivity.dateLabel)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivityId(null)}
                aria-label="Close detail"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {selectedActivity.summary && (
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {selectedActivity.summary}
              </p>
            )}

            {selectedActivity.evidence && (
              <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center gap-gutter-sm">
                <Paperclip className="w-[18px] h-[18px] text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                <span className="font-body text-body-sm truncate">{selectedActivity.evidence}</span>
              </div>
            )}

            {selectedActivity.skills.length > 0 && (
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Linked skills
                </span>
                <p className="font-label text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container">
                  {selectedActivity.skills.join(' · ')}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => deleteActivity(selectedActivity.id)}
                className="inline-flex items-center gap-1.5 px-gutter-sm py-2 min-h-[40px] rounded-md text-light-error dark:text-dark-error font-label text-label-md hover:bg-light-error-container/50 dark:hover:bg-dark-error-container/30 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Remove</span>
              </button>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedActivity;
                    setSelectedActivityId(null);
                    startEditActivity(target);
                  }}
                  className="px-gutter-md py-2.5 min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedActivity;
                    setSelectedActivityId(null);
                    ensureDraftForActivity(target);
                    navigate('drafts');
                  }}
                  className="px-gutter-lg py-2.5 min-h-[44px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Create draft
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
