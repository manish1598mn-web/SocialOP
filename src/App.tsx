import React, { useEffect, Suspense, lazy } from 'react';
import { ToastProvider } from './context/ToastContext';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';

// HomeView is the default landing/cold-start view, so it stays eagerly bundled
// to avoid a Suspense flash on first paint. Every other view is code-split into
// its own chunk and loaded on demand (Phase 10).
import { HomeView } from './views/HomeView';
const DiscoveryFeedView = lazy(() => import('./views/DiscoveryFeedView').then(m => ({ default: m.DiscoveryFeedView })));
const ActiveChallengeView = lazy(() => import('./views/ActiveChallengeView').then(m => ({ default: m.ActiveChallengeView })));
const VerificationView = lazy(() => import('./views/VerificationView').then(m => ({ default: m.VerificationView })));
const CompletionView = lazy(() => import('./views/CompletionView').then(m => ({ default: m.CompletionView })));
const CreateChallengeView = lazy(() => import('./views/CreateChallengeView').then(m => ({ default: m.CreateChallengeView })));
const MyChallengesView = lazy(() => import('./views/MyChallengesView').then(m => ({ default: m.MyChallengesView })));
const CreatorDashboardView = lazy(() => import('./views/CreatorDashboardView').then(m => ({ default: m.CreatorDashboardView })));
const ChallengeDetailView = lazy(() => import('./views/ChallengeDetailView').then(m => ({ default: m.ChallengeDetailView })));
const ShowcaseView = lazy(() => import('./views/ShowcaseView').then(m => ({ default: m.ShowcaseView })));
const ActivityView = lazy(() => import('./views/ActivityView').then(m => ({ default: m.ActivityView })));
const LeaderboardView = lazy(() => import('./views/LeaderboardView').then(m => ({ default: m.LeaderboardView })));
const ProfileView = lazy(() => import('./views/ProfileView').then(m => ({ default: m.ProfileView })));
const AuthView = lazy(() => import('./views/AuthView').then(m => ({ default: m.AuthView })));
const OnboardingView = lazy(() => import('./views/OnboardingView').then(m => ({ default: m.OnboardingView })));
const SettingsView = lazy(() => import('./views/SettingsView').then(m => ({ default: m.SettingsView })));
const ResetPasswordView = lazy(() => import('./views/ResetPasswordView').then(m => ({ default: m.ResetPasswordView })));

import { challengeService } from './services/challengeService';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageLoadingState } from './components/common/PageLoadingState';
import { analyticsService } from './services/analyticsService';
import { parseLocation } from './utils/router';
import { scheduleIdlePreload } from './utils/viewPreload';

const MainViewRouter: React.FC = () => {
  const { currentView, selectedChallengeId, navigateTo } = useApp();

  // Warm up critical navigation chunks during browser idle time
  useEffect(() => {
    scheduleIdlePreload();
  }, []);

  // Track page views in telemetry
  useEffect(() => {
    analyticsService.trackEvent('page_view', { 
      view: currentView, 
      challengeId: selectedChallengeId || undefined 
    });
  }, [currentView, selectedChallengeId]);

  // Dynamic page title updates for deep links and view navigation
  useEffect(() => {
    if (currentView === 'challenge-detail' && selectedChallengeId) {
      const ch = challengeService.getChallengeById(selectedChallengeId);
      if (ch) {
        document.title = `${ch.title} | SocialOP`;
        return;
      }
    }

    const titleMap: Record<string, string> = {
      home: 'SocialOP — Next-Gen Social Challenge Network',
      discovery: 'Explore Missions | SocialOP',
      trending: 'Trending Missions | SocialOP',
      active: 'Active Mission | SocialOP',
      verify: 'Submit Proof | SocialOP',
      completion: 'Mission Complete | SocialOP',
      create: 'Create Challenge Mission | SocialOP',
      'my-challenges': 'My Challenges | SocialOP',
      'creator-dashboard': 'Creator Studio | SocialOP',
      'challenge-detail': 'Mission Details | SocialOP',
      showcase: 'Community Showcase | SocialOP',
      activity: 'Activity Feed | SocialOP',
      leaderboard: 'Orbit Leaderboard | SocialOP',
      profile: 'Orbiter Profile | SocialOP',
      settings: 'Settings | SocialOP',
      auth: 'Sign In / Register | SocialOP',
      onboarding: 'Welcome to SocialOP',
      'reset-password': 'Set a New Password | SocialOP'
    };

    document.title = titleMap[currentView] || 'SocialOP — Next-Gen Social Challenge Network';
  }, [currentView, selectedChallengeId]);

  // Sync the current view from the URL: on first load (shared/deep links) and on
  // Back/Forward (popstate) and legacy hash links. Marked fromPopState so
  // navigateTo doesn't push a duplicate history entry (C10).
  useEffect(() => {
    const applyUrl = () => {
      const route = parseLocation(window.location.pathname, window.location.search, window.location.hash);
      if (route) {
        navigateTo(route.view, route.challengeId, { fromPopState: true });
      }
    };

    applyUrl();
    window.addEventListener('hashchange', applyUrl);
    window.addEventListener('popstate', applyUrl);
    return () => {
      window.removeEventListener('hashchange', applyUrl);
      window.removeEventListener('popstate', applyUrl);
    };
  }, [navigateTo]);

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView />;
      case 'discovery':
      case 'trending':
        return <DiscoveryFeedView />;
      case 'active':
        return <ActiveChallengeView />;
      case 'verify':
        return <VerificationView />;
      case 'completion':
        return <CompletionView />;
      case 'create':
        return <CreateChallengeView />;
      case 'my-challenges':
        return <MyChallengesView />;
      case 'creator-dashboard':
        return <CreatorDashboardView />;
      case 'challenge-detail':
        return <ChallengeDetailView />;
      case 'showcase':
        return <ShowcaseView />;
      case 'activity':
        return <ActivityView />;
      case 'leaderboard':
        return <LeaderboardView />;
      case 'profile':
        return <ProfileView />;
      case 'settings':
        return <SettingsView />;
      case 'auth':
        return <AuthView />;
      case 'onboarding':
        return <OnboardingView />;
      case 'reset-password':
        return <ResetPasswordView />;
      default:
        return <HomeView />;
    }
  };

  // Suspense boundary catches the lazily-loaded view chunks while they download.
  return <Suspense fallback={<PageLoadingState />}>{renderView()}</Suspense>;
};

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppProvider>
          <AppShell>
            <MainViewRouter />
          </AppShell>
        </AppProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
