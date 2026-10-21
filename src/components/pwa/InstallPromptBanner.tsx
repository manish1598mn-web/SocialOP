import React, { useState, useEffect } from 'react';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { Button } from '../common/Button';
import { Download, X as CloseIcon, Smartphone, Share2, PlusSquare } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';

const DISMISS_KEY = 'socialop_pwa_dismissed_v1';

export const InstallPromptBanner: React.FC = () => {
  const { isInstallable, isInstalled, installApp } = usePwaInstall();
  const { showToast } = useToast();
  const [isDismissed, setIsDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Detect iOS Safari
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as Window & { MSStream?: unknown }).MSStream;

  useEffect(() => {
    let dismissed: string | null = null;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) || localStorage.getItem('chally_pwa_dismissed_v1');
    } catch {
      dismissed = null;
    }
    if (!dismissed && !isInstalled) {
      // Show after 3 seconds of browsing
      const timer = setTimeout(() => {
        setIsDismissed(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isInstalled]);

  if (isInstalled || isDismissed) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await installApp();
      if (ok) {
        showToast('🎉 SocialOP installed successfully!', 'success');
        setIsDismissed(true);
      }
    } else if (isIos) {
      setShowIosGuide(true);
    } else {
      showToast('To install, tap your browser menu (⋮) and select "Install App" or "Add to Home screen"', 'info');
      setIsDismissed(true);
    }
  };

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, 'true');
    } catch {}
    setIsDismissed(true);
  };

  return (
    <>
      <aside
        aria-label="Install SocialOP application"
        className="anim-slide-in"
        style={{
          position: 'fixed',
          bottom: 'calc(var(--bottom-nav-height) + 16px)',
          left: '16px',
          right: '16px',
          maxWidth: '480px',
          margin: '0 auto',
          padding: '14px 18px',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, #1C1033 0%, #351A68 100%)',
          color: 'white',
          boxShadow: '0 12px 32px rgba(28, 16, 51, 0.45)',
          border: '1.5px solid rgba(255, 255, 255, 0.15)',
          zIndex: 'var(--z-modal)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(109, 61, 245, 0.4)'
            }}
          >
            <Smartphone size={22} color="white" />
          </div>

          <div>
            <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>Install SocialOP App</span>
              <span style={{ fontSize: '9px', backgroundColor: 'rgba(255, 121, 176, 0.3)', color: '#FF79B0', padding: '2px 6px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                PWA
              </span>
            </div>
            <p style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.3, margin: '2px 0 0' }}>
              1-tap orbit access & offline support on your home screen!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Button
            variant="accent-pink"
            size="sm"
            onClick={handleInstallClick}
            icon={<Download size={14} />}
            style={{ fontSize: '11px', padding: '6px 12px', whiteSpace: 'nowrap' }}
          >
            Install
          </Button>

          <button
            onClick={handleDismiss}
            className="btn-icon btn-ghost"
            style={{ color: 'rgba(255, 255, 255, 0.6)', width: '28px', height: '28px', borderRadius: '50%' }}
            title="Dismiss"
          >
            <CloseIcon size={16} />
          </button>
        </div>
      </aside>

      {/* iOS Installation Guide Modal */}
      <Modal
        isOpen={showIosGuide}
        onClose={() => setShowIosGuide(false)}
        labelledBy="ios-install-guide-modal-title"
        contentStyle={{ maxWidth: '400px', textAlign: 'center', padding: 'var(--space-6)' }}
      >
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-bg)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-4)'
              }}
            >
              <Smartphone size={28} />
            </div>

            <h3 id="ios-install-guide-modal-title" className="text-h3" style={{ marginBottom: 'var(--space-2)' }}>Install on iPhone / iPad</h3>
            <p className="text-body-sm" style={{ marginBottom: 'var(--space-5)' }}>
              Follow these 2 quick steps in Safari to add SocialOP to your home screen:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', textAlign: 'left', marginBottom: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', background: 'var(--color-bg)', borderRadius: 'var(--radius-lg)' }}>
                <Share2 size={20} color="var(--color-primary)" />
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>1. Tap the <strong>Share</strong> button at the bottom of Safari.</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', background: 'var(--color-bg)', borderRadius: 'var(--radius-lg)' }}>
                <PlusSquare size={20} color="var(--color-primary)" />
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>2. Scroll down and tap <strong>"Add to Home Screen"</strong>.</span>
              </div>
            </div>

            <Button variant="primary" fullWidth onClick={() => setShowIosGuide(false)}>
              Got it!
            </Button>
      </Modal>
    </>
  );
};
