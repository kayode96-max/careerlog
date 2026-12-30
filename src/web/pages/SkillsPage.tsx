import { ArrowLeft, ChevronRight, Tag } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useCareerLog } from '../hooks/useCareerLog';
import { ACTIVITY_TYPE_META } from '../data/seedData';

export function SkillsPage() {
  const { allSkills, navigate, setSelectedActivityId } = useCareerLog();

  return (
    <AppShell
      title="Skills"
      activeNav="activities"
      headerLeft={
        <button
          type="button"
          onClick={() => navigate('activities')}
          aria-label="Back to Activities"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
      }
    >
      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Each skill on your CV is backed by concrete activities in your record.
      </p>

      {allSkills.length > 0 ? (
        <div className="flex flex-col gap-gutter-md">
          {allSkills.map((skill) => (
            <article
              key={skill.name}
              className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md">{skill.name}</h2>
                <span className="font-label text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums shrink-0">
                  {skill.activities.length} {skill.activities.length === 1 ? 'activity' : 'activities'}
                </span>
              </div>
              <ul className="flex flex-col gap-gutter-xs">
                {skill.activities.map((activity) => (
                  <li key={activity.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedActivityId(activity.id);
                        navigate('activities');
                      }}
                      className="w-full flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors text-left"
                    >
                      <span className="font-body text-body-md truncate">
                        {activity.title}
                        {activity.organization ? ` · ${activity.organization}` : ''}
                      </span>
                      <span className="flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                        <span>{ACTIVITY_TYPE_META[activity.type].label}</span>
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      ) : (
        <div className="p-gutter-xl rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center text-center gap-gutter-sm">
          <Tag className="w-7 h-7 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
          <h2 className="font-title text-title-md">No skills linked yet</h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
            When you add and confirm activities, their linked skills will appear here automatically.
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="mt-1 px-gutter-md py-2 min-h-[40px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg whitespace-nowrap"
          >
            Go to Home
          </button>
        </div>
      )}
    </AppShell>
  );
}
