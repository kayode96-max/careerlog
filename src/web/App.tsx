/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CareerLogProvider, useCareerLog } from './hooks/useCareerLog';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { HomePage } from './pages/HomePage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { SkillsPage } from './pages/SkillsPage';
import { ConfirmActivityPage } from './pages/ConfirmActivityPage';
import { DraftReviewPage } from './pages/DraftReviewPage';
import { CVPage } from './pages/CVPage';
import { SettingsPage } from './pages/SettingsPage';

function CareerLogRouter() {
  const { route } = useCareerLog();

  switch (route) {
    case 'onboarding':
      return <OnboardingPage />;
    case 'home':
      return <HomePage />;
    case 'activities':
      return <ActivitiesPage />;
    case 'skills':
      return <SkillsPage />;
    case 'confirm':
      return <ConfirmActivityPage />;
    case 'drafts':
      return <DraftReviewPage />;
    case 'cv':
      return <CVPage />;
    case 'settings':
      return <SettingsPage />;
    case 'landing':
    default:
      return <LandingPage />;
  }
}

export default function App() {
  return (
    <CareerLogProvider>
      <CareerLogRouter />
    </CareerLogProvider>
  );
}
