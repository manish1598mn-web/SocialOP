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

  if (isFullscreenView) {
    return (
      <div className="app-shell">
        <SocialOrbitBackground />
        <ToastContainer />
        {children}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <SocialOrbitBackground />
      <ToastContainer />
      <Header />
      
      <div className="app-layout-wrapper">
        <Sidebar />
        
        <main className="main-column">
          <div className="main-content">
            {children}
            <Footer />
          </div>
        </main>
      </div>

      <BottomNav />
      <InstallPromptBanner />
    </div>
  );
};
