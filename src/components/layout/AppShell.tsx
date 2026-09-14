import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { RightPanel } from './RightPanel';
import { BottomNav } from './BottomNav';
import { Footer } from './Footer';
import { ToastContainer } from './ToastContainer';
import { InstallPromptBanner } from '../pwa/InstallPromptBanner';
import { useApp } from '../../context/AppContext';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { currentView } = useApp();
  
  // Auth & onboarding screens are full-bleed — no shell chrome
  const isFullscreenView = currentView === 'auth' || currentView === 'onboarding';

  if (isFullscreenView) {
    return (
      <div className="app-shell">
        <ToastContainer />
        {children}
      </div>
    );
  }

  return (
    <div className="app-shell">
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
        
        <RightPanel />
      </div>

      <BottomNav />
      <InstallPromptBanner />
    </div>
  );
};
