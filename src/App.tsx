import React, { useEffect } from 'react';
import { ToastProvider } from './context/ToastContext';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';

import { HomeView } from './views/HomeView';
import { DiscoveryFeedView } from './views/DiscoveryFeedView';
import { ActiveChallengeView } from './views/ActiveChallengeView';
import { VerificationView } from './views/VerificationView';
import { CompletionView } from './views/CompletionView';
import { CreateChallengeView } from './views/CreateChallengeView';
import { MyChallengesView } from './views/MyChallengesView';
import { CreatorDashboardView } from './views/CreatorDashboardView';
import { ChallengeDetailView } from './views/ChallengeDetailView';
import { ShowcaseView } from './views/ShowcaseView';
import { ActivityView } from './views/ActivityView';
import { LeaderboardView } from './views/LeaderboardView';
import { ProfileView } from './views/ProfileView';
import { AuthView } from './views/AuthView';
import { OnboardingView } from './views/OnboardingView';
import { SettingsView } from './views/SettingsView';
import { challengeService } from './services/challengeService';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { analyticsService } from './services/analyticsService';

const MainViewRouter: React.FC = () => {
  const { currentView, selectedChallengeId, navigateTo } = useApp();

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
      onboarding: 'Welcome to SocialOP'
    };

    document.title = titleMap[currentView] || 'SocialOP — Next-Gen Social Challenge Network';
  }, [currentView, selectedChallengeId]);

  // Listen to hash and query changes for deep linking (e.g. #challenge=ch_01 or ?challenge=ch_01)
  useEffect(() => {
    const handleUrlState = () => {
      const hash = window.location.hash;
      const search = window.location.search;
      const params = new URLSearchParams(search);

      // Check query parameter ?challenge=...
      const challengeQuery = params.get('challenge');
      if (challengeQuery) {
        navigateTo('challenge-detail', challengeQuery);
        return;
      }

      // Check hash #challenge=...
      if (hash.startsWith('#challenge=')) {
        const challengeId = hash.replace('#challenge=', '');
        navigateTo('challenge-detail', challengeId);
        return;
      }
    };

    handleUrlState();
    window.addEventListener('hashchange', handleUrlState);
    window.addEventListener('popstate', handleUrlState);
    return () => {
      window.removeEventListener('hashchange', handleUrlState);
      window.removeEventListener('popstate', handleUrlState);
    };
  }, [navigateTo]);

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
    default:
      return <HomeView />;
  }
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
