import React, { useState } from 'react';
import { X as CloseIcon, Copy, Check, Share2, MessageCircle } from 'lucide-react';
import type { Challenge } from '../../types';
import { Button } from './Button';
import { SharePreviewCard } from './SharePreviewCard';
import { shareService } from '../../services/shareService';
import { useToast } from '../../context/ToastContext';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';

interface ShareModalProps {
  challenge: Challenge;
  isOpen: boolean;
  onClose: () => void;
  /** Preserved for backward-compatibility; sharing now defaults to the simplified direct flow */
  initialTab?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ challenge, isOpen, onClose }) => {
  const { showToast } = useToast();
  const { user } = useApp();
  const [copied, setCopied] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('x');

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
      navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      showToast('Caption copied! Open Instagram to paste in your Story or Post 📸', 'info', { duration: 3500 });
      window.open('https://www.instagram.com/', '_blank');
    } else if (platformId === 'snapchat') {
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
        maxWidth: '500px',
        width: '95vw',
        padding: 'clamp(18px, 3.5vw, 24px)',
        borderRadius: 'var(--radius-2xl)',
        maxHeight: '92vh',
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
            <span style={{ fontSize: '1.35rem' }}>🚀</span>
            <h3 id="share-modal-title" className="text-h2" style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Visual Open Graph Preview Card */}
        <SharePreviewCard challenge={challenge} />

        {/* Direct Copy Link Bar */}
        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="input-label" style={{ fontWeight: 800, fontSize: '11.5px', color: 'var(--text-primary)', marginBottom: '6px' }}>
            DIRECT CHALLENGE LINK
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="input-field"
              style={{
                flex: 1,
                fontSize: '13px',
                padding: '9px 12px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                borderRadius: 'var(--radius-md)',
                textOverflow: 'ellipsis'
              }}
              onFocus={e => e.target.select()}
            />
            <Button
              variant={copied ? 'secondary' : 'primary'}
              size="sm"
              onClick={handleCopyLink}
              icon={copied ? <Check size={16} color="var(--accent-green)" /> : <Copy size={16} />}
              style={{ whiteSpace: 'nowrap', borderRadius: 'var(--radius-md)' }}
            >
              {copied ? 'Copied!' : 'Copy Link'}
            </Button>
          </div>
        </div>

        {/* Platform Buttons Grid */}
        <div>
          <div className="text-caption" style={{ marginBottom: '8px', fontWeight: 800, fontSize: '11px', color: 'var(--text-tertiary)' }}>
            SHARE TO SOCIAL APPS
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
              type="button"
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
                transition: 'all 0.15s ease'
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
                <MessageCircle size={18} fill="white" />
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                WhatsApp
              </span>
            </button>

            {/* 2. X / Twitter */}
            <button
              type="button"
              onClick={() => handlePlatformClick('x')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                padding: '12px 8px',
                borderRadius: 'var(--radius-lg)',
                background: selectedPlatform === 'x' ? 'rgba(255, 255, 255, 0.12)' : 'var(--color-bg)',
                border: selectedPlatform === 'x' ? '1.5px solid #FFFFFF' : '1px solid var(--color-border)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#000000',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '15px',
                  fontWeight: 900,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)'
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
              type="button"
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
                transition: 'all 0.15s ease'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '16px',
                  boxShadow: '0 4px 12px rgba(225, 48, 108, 0.3)'
                }}
              >
                📸
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Instagram
              </span>
            </button>

            {/* 4. Snapchat */}
            <button
              type="button"
              onClick={() => handlePlatformClick('snapchat')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                padding: '12px 8px',
                borderRadius: 'var(--radius-lg)',
                background: selectedPlatform === 'snapchat' ? 'rgba(255, 252, 0, 0.15)' : 'var(--color-bg)',
                border: selectedPlatform === 'snapchat' ? '1.5px solid #FFFC00' : '1px solid var(--color-border)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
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
                  color: 'black',
                  fontSize: '18px',
                  boxShadow: '0 4px 12px rgba(255, 252, 0, 0.3)'
                }}
              >
                👻
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Snapchat
              </span>
            </button>

            {/* 5. Facebook */}
            <button
              type="button"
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
                transition: 'all 0.15s ease'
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

            {/* 6. Device Share / More Apps */}
            <button
              type="button"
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
                transition: 'all 0.15s ease'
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
            <span className="text-caption" style={{ fontWeight: 800, fontSize: '10.5px', color: 'var(--text-tertiary)' }}>
              OPTIMIZED CAPTION ({activeConfig.name})
            </span>
            <button
              type="button"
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
                gap: '4px',
                padding: '2px 4px'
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
      </div>
    </Modal>
  );
};
