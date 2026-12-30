import React from 'react';
import {
  BookOpenText,
  Contrast,
  FileEdit,
  FileText,
  Home,
  Settings,
  SlidersHorizontal,
  Timer,
} from 'lucide-react';
import { useCareerLog } from '../hooks/useCareerLog';
import { getInitials } from '../data/seedData';
import type { RouteId } from '../types';

interface AppShellProps {
  title: string;
  activeNav: 'home' | 'activities' | 'drafts' | 'cv' | 'settings';
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: 'home' | 'activities' | 'drafts' | 'cv' | 'settings';
  route: RouteId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', route: 'home', label: 'Home', icon: Home },
  { id: 'activities', route: 'activities', label: 'Activities', icon: Timer },
  { id: 'drafts', route: 'drafts', label: 'Drafts', icon: FileEdit },
  { id: 'cv', route: 'cv', label: 'CV', icon: FileText },
  { id: 'settings', route: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({ title, activeNav, headerLeft, headerRight, children }: AppShellProps) {
  const { state, navigate, toggleDarkMode } = useCareerLog();
  const displayName = state.profile.fullName.trim() || 'Maya Lin';
  const displayHandle = state.profile.handle.trim() || '@mayalin_dev';
  const initials = getInitials(displayName);
  const pendingDraftCount = state.drafts.filter((d) => d.status === 'pending').length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden md:flex md:flex-col md:w-60 md:shrink-0 min-h-screen sticky top-0 h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md justify-between">
        <div className="flex flex-col gap-gutter-lg">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-gutter-sm px-gutter-sm py-1 text-left rounded-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shrink-0">
              <BookOpenText className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg whitespace-nowrap">CareerLog</span>
          </button>

          <nav aria-label="Primary" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm">
                    <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'drafts' && pendingDraftCount > 0 && (
                    <span className="text-label-sm tabular-nums opacity-80">{pendingDraftCount}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => navigate('settings')}
          className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors text-left"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md shrink-0">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-label text-label-lg truncate">{displayName}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {displayHandle}
            </p>
          </div>
          <SlidersHorizontal className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
        </button>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="max-w-3xl mx-auto px-gutter-md h-16 flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              {headerLeft}
              <h1 className="font-headline text-title-lg truncate whitespace-nowrap">{title}</h1>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              {headerRight}
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle light or dark mode"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
              >
                <Contrast className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main className="print-container flex-1 max-w-3xl w-full mx-auto px-gutter-md py-gutter-lg pb-24 md:pb-gutter-xl flex flex-col gap-gutter-lg">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.25 : 1.75} />
                <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
