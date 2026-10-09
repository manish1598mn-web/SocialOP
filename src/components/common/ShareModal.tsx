import React, { useState } from 'react';
import { X as CloseIcon, Copy, Check, Share2, MessageCircle, QrCode } from 'lucide-react';
import type { Challenge } from '../../types';
import { Button } from './Button';
import { SharePreviewCard } from './SharePreviewCard';
import { QRCodeDisplay } from './QRCodeDisplay';
import { shareService } from '../../services/shareService';
import { useToast } from '../../context/ToastContext';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';

interface ShareModalProps {
  challenge: Challenge;
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'social' | 'qr';
}

export const ShareModal: React.FC<ShareModalProps> = ({ challenge, isOpen, onClose, initialTab = 'social' }) => {
  const { showToast } = useToast();
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState<'social' | 'qr'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('x');

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }

  const isCreator = Boolean(
    user && (challenge.creatorHandle === user.username || challenge.creatorHandle === `@${user.username}`)
  );

  const shareUrl = shareService.getCanonicalUrl(challenge.id);
  const shareCount = shareService.getShareCount(challenge.id);
  const platformConfigs = shareService.getPlatformConfigs(challenge, isCreator);
  const activeConfig = platformConfigs.find(p => p.platform === selectedPlatform) || platformConfigs[0];
  const currentShareText = activeConfig.formatText(challenge, isCreator);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    shareService.trackShare(challenge.id, 'copy_link');
    showToast('Challenge link copied to clipboard! 📋', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(`${currentShareText}\n${shareUrl}`);
    setCopiedText(true);
    shareService.trackShare(challenge.id, 'copy_caption');
    showToast('Post caption copied with link! ✨', 'success');
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handlePlatformClick = (platformId: string) => {
    setSelectedPlatform(platformId);
    shareService.trackShare(challenge.id, platformId);

    const config = platformConfigs.find(p => p.platform === platformId);
    if (!config) return;

    const text = config.formatText(challenge, isCreator);

    if (platformId === 'x') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
    } else if (platformId === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    } else if (platformId === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
    } else if (platformId === 'instagram') {
      // Instagram web doesn't support prefilled stories via web API; copy caption and notify
      navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      showToast('Caption copied! Open Instagram to paste in your Story or Post 📸', 'info', { duration: 3500 });
      window.open('https://www.instagram.com/', '_blank');
    } else if (platformId === 'snapchat') {
      // Snapchat mobile scheme or web
      navigator.clipboard.writeText(shareUrl);
      showToast('Link copied! Open Snapchat to attach to your Snap 👻', 'info', { duration: 3500 });
      window.open('https://www.snapchat.com/', '_blank');
    } else if (platformId === 'tiktok') {
      navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      showToast('Caption copied! Open TikTok to share with your video 🎥', 'info', { duration: 3500 });
      window.open('https://www.tiktok.com/', '_blank');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SocialOP Challenge',
          text: currentShareText,
          url: shareUrl
        });
        shareService.trackShare(challenge.id, 'native_share');
        showToast('Shared successfully! 🚀', 'success');
      } catch {
        // User cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="share-modal-title"
      contentStyle={{
        maxWidth: '520px',
        padding: '24px',
        borderRadius: 'var(--radius-2xl)',
        maxHeight: '90vh',
        overflowY: 'auto',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-lg), 0 0 40px rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(24px)'
      }}
    >
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.4rem' }}>🚀</span>
              <h3 id="share-modal-title" className="text-h2" style={{ margin: 0, fontSize: '1.3rem', color: 'var(--text-primary)' }}>
                {isCreator ? 'Share Your Challenge' : 'Share Challenge'}
              </h3>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: 'var(--accent-gold)', fontWeight: 800 }}>🔥 Shared {shareCount} times</span>
              <span>• Challenge your friends to beat it</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-icon btn-ghost"
            style={{ borderRadius: '50%', width: '36px', height: '36px' }}
            aria-label="Close"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Tab Toggle: Social vs QR Code */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '4px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
            marginBottom: '16px'
          }}
        >
          <button
            onClick={() => setActiveTab('social')}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              border: activeTab === 'social' ? '1px solid var(--accent-purple)' : 'none',
              background: activeTab === 'social' ? 'rgba(109, 61, 245, 0.18)' : 'transparent',
              color: activeTab === 'social' ? 'var(--accent-purple)' : 'var(--text-secondary)',
              fontWeight: activeTab === 'social' ? 800 : 600,
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: activeTab === 'social' ? '0 0 12px rgba(109, 61, 245, 0.25)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <Share2 size={15} />
            <span>Social Platforms</span>
          </button>

          <button
            onClick={() => setActiveTab('qr')}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              border: activeTab === 'qr' ? '1px solid var(--accent-purple)' : 'none',
              background: activeTab === 'qr' ? 'rgba(109, 61, 245, 0.18)' : 'transparent',
              color: activeTab === 'qr' ? 'var(--accent-purple)' : 'var(--text-secondary)',
              fontWeight: activeTab === 'qr' ? 800 : 600,
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: activeTab === 'qr' ? '0 0 12px rgba(109, 61, 245, 0.25)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <QrCode size={15} />
            <span>Scan QR Code</span>
          </button>
        </div>

        {/* TAB 1: SOCIAL PLATFORMS */}
        {activeTab === 'social' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Visual Open Graph Preview Card */}
            <SharePreviewCard challenge={challenge} />

            {/* Platform Buttons Grid */}
            <div>
              <div className="text-caption" style={{ marginBottom: '8px', fontWeight: 800 }}>
                SELECT PLATFORM TO SHARE
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px'
                }}
              >
                {/* 1. WhatsApp */}
                <button
                  onClick={() => handlePlatformClick('whatsapp')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius-lg)',
                    background: selectedPlatform === 'whatsapp' ? 'rgba(37, 211, 102, 0.15)' : 'var(--color-bg)',
                    border: selectedPlatform === 'whatsapp' ? '1.5px solid #25D366' : '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: '#25D366',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)'
                    }}
                  >
                    <MessageCircle size={18} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    WhatsApp
                  </span>
                </button>

                {/* 2. X / Twitter */}
                <button
                  onClick={() => handlePlatformClick('x')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius-lg)',
                    background: selectedPlatform === 'x' ? 'rgba(0, 0, 0, 0.1)' : 'var(--color-bg)',
                    border: selectedPlatform === 'x' ? '1.5px solid #000000' : '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: '#000000',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '14px',
                      fontWeight: 900,
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)'
                    }}
                  >
                    𝕏
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    X (Twitter)
                  </span>
                </button>

                {/* 3. Instagram */}
                <button
                  onClick={() => handlePlatformClick('instagram')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius-lg)',
                    background: selectedPlatform === 'instagram' ? 'rgba(225, 48, 108, 0.15)' : 'var(--color-bg)',
                    border: selectedPlatform === 'instagram' ? '1.5px solid #E1306C' : '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: 'linear-gradient(45deg, #F58529, #DD2A7B, #8134AF)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(221, 42, 123, 0.3)'
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                    </svg>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    Instagram
                  </span>
                </button>

                {/* 4. Snapchat */}
                <button
                  onClick={() => handlePlatformClick('snapchat')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius-lg)',
                    background: selectedPlatform === 'snapchat' ? 'rgba(255, 252, 0, 0.25)' : 'var(--color-bg)',
                    border: selectedPlatform === 'snapchat' ? '1.5px solid #FFFC00' : '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: '#FFFC00',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#000000',
                      boxShadow: '0 4px 12px rgba(255, 252, 0, 0.4)'
                    }}
                  >
                    <span style={{ fontSize: '18px' }}>👻</span>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    Snapchat
                  </span>
                </button>

                {/* 5. Facebook */}
                <button
                  onClick={() => handlePlatformClick('facebook')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius-lg)',
                    background: selectedPlatform === 'facebook' ? 'rgba(24, 119, 242, 0.15)' : 'var(--color-bg)',
                    border: selectedPlatform === 'facebook' ? '1.5px solid #1877F2' : '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: '#1877F2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '18px',
                      fontWeight: 900,
                      boxShadow: '0 4px 12px rgba(24, 119, 242, 0.3)'
                    }}
                  >
                    f
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    Facebook
                  </span>
                </button>

                {/* 6. TikTok / Device Share */}
                <button
                  onClick={handleNativeShare}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--color-primary), var(--color-pink))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(109, 61, 245, 0.3)'
                    }}
                  >
                    <Share2 size={17} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    More Apps
                  </span>
                </button>
              </div>
            </div>

            {/* Pre-Generated Platform Caption Preview */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-caption" style={{ fontWeight: 800, color: 'var(--text-tertiary)' }}>
                  OPTIMIZED POST CAPTION ({activeConfig.name})
                </span>
                <button
                  onClick={handleCopyText}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--accent-purple)',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {copiedText ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedText ? 'Copied' : 'Copy Caption'}</span>
                </button>
              </div>

              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-line',
                  fontStyle: 'italic'
                }}
              >
                {currentShareText}
              </div>
            </div>

            {/* Direct Copy Link Bar */}
            <div className="input-group">
              <label className="input-label" style={{ fontWeight: 800, color: 'var(--text-primary)' }}>DIRECT CHALLENGE LINK</label>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="input-field"
                  style={{ fontSize: 'var(--text-sm)', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <Button
                  variant={copied ? 'secondary' : 'primary'}
                  size="md"
                  onClick={handleCopyLink}
                  icon={copied ? <Check size={18} color="var(--accent-green)" /> : <Copy size={18} />}
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: IN-PERSON QR CODE SCANNER */}
        {activeTab === 'qr' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', padding: '8px 0' }}>
            <QRCodeDisplay
              url={shareUrl}
              size={210}
              label={`Scan to open "${challenge.title.slice(0, 30)}..."`}
              downloadFileName={`challenge-qr-${challenge.id}`}
            />

            <div style={{ textAlign: 'center', maxWidth: '340px' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Point any phone camera to join
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                Works instantly with iPhone and Android cameras without needing an app install!
              </div>
            </div>

            <Button
              variant="secondary"
              size="md"
              onClick={handleCopyLink}
              icon={copied ? <Check size={16} /> : <Copy size={16} />}
              fullWidth
            >
              {copied ? 'Link Copied!' : 'Copy Direct Link Instead'}
            </Button>
          </div>
        )}
    </Modal>
  );
};
