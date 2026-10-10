import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { Footer } from './Footer';
import { ToastContainer } from './ToastContainer';
import { InstallPromptBanner } from '../pwa/InstallPromptBanner';
import { SocialOrbitBackground } from './SocialOrbitBackground';
import { useApp } from '../../context/AppContext';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { currentView } = useApp();
  
  // Auth, onboarding and password-recovery screens are full-bleed — no shell chrome
  const isFullscreenView =
    currentView === 'auth' || currentView === 'onboarding' || currentView === 'reset-password';

  return (
    <div className={`app-shell ${isFullscreenView ? 'app-shell--fullscreen' : ''}`}>
      <SocialOrbitBackground />
      <ToastContainer />
      {!isFullscreenView && <Header />}
      
      <div className={isFullscreenView ? 'fullscreen-wrapper' : 'app-layout-wrapper'}>
        {!isFullscreenView && <Sidebar />}
        
        <main className={isFullscreenView ? 'fullscreen-main' : 'main-column'}>
          <div className={isFullscreenView ? 'fullscreen-content' : 'main-content'}>
            {children}
            {!isFullscreenView && <Footer />}
          </div>
        </main>
      </div>

      {!isFullscreenView && <BottomNav />}
      {!isFullscreenView && <InstallPromptBanner />}
    </div>
  );
};
