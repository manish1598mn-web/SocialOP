import React, { useState } from 'react';
import type { ConnectedSocialAccount, SocialPlatform } from '../../types';
import { PlatformBadge } from '../challenge/PlatformBadge';
import { Button } from '../common/Button';
import { Link2, Unlink, Eye, EyeOff, X as CloseIcon } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';

interface ConnectedAccountsCardProps {
  accounts: ConnectedSocialAccount[];
  onConnect: (platform: SocialPlatform, username: string) => void;
  onDisconnect: (platform: SocialPlatform) => void;
  onToggleVisibility: (platform: SocialPlatform) => void;
}

/**
 * The platforms the card offers a Connect button for. The handle string the user
 * types is stored as-is — this card never contacts a platform, so there is no
 * placeholder or note per platform to keep in sync; the modal shows one generic
 * `@username` field.
 */
const ALL_PLATFORMS: SocialPlatform[] = [
  'instagram',
  'snapchat',
  'facebook',
  'x',
  'tiktok'
];

export const ConnectedAccountsCard: React.FC<ConnectedAccountsCardProps> = ({
  accounts,
  onConnect,
  onDisconnect,
  onToggleVisibility
}) => {
  const { showToast } = useToast();
  const [connectingPlatform, setConnectingPlatform] = useState<SocialPlatform | null>(null);
  const [handleInput, setHandleInput] = useState('');

  const handleConnectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectingPlatform || !handleInput.trim()) return;

    const handle = handleInput.trim();
    onConnect(connectingPlatform, handle);
    showToast(`Added ${handle} to your profile 🔗`, 'success');
    setConnectingPlatform(null);
    setHandleInput('');
  };

  const handleDisconnect = (platform: SocialPlatform) => {
    onDisconnect(platform);
    showToast(`Disconnected ${platform.toUpperCase()}. Your SocialOP account & Social XP remain active!`, 'info');
  };

  return (
    <>
      <div className="card" style={{ padding: 'clamp(20px, 4vw, 32px)', borderRadius: 'var(--radius-2xl)', background: 'var(--color-surface)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 className="text-h2" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <Link2 size={22} color="var(--color-primary)" /> Connected Social Accounts
            </h3>
            <p className="text-body-sm">
              Show the handles you post from on your profile. Handles are stored as you
              type them and are not verified — SocialOP never contacts the platform to
              confirm they are yours.
            </p>
          </div>
        </div>

        {/* Social Accounts Grid / List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {ALL_PLATFORMS.map((platform) => {
            const connectedInfo = accounts.find(a => a.platform === platform && a.isConnected);
            const isConnected = !!connectedInfo;

            return (
              <div
                key={platform}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-lg)',
                  border: `1.5px solid ${isConnected ? 'rgba(16, 185, 129, 0.3)' : 'var(--color-border)'}`,
                  backgroundColor: isConnected ? 'var(--color-surface)' : 'var(--color-bg)',
                  transition: 'all 0.15s ease',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                {/* Left: Badge & Username */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <PlatformBadge platform={platform} size="sm" />
                  
                  {isConnected ? (
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                        {connectedInfo.username}
                      </div>
                      {/* Deliberately not a green tick: nothing here has been checked. */}
                      <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 700 }}>
                        Added by you · not verified
                      </div>
                    </div>
                  ) : (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                      Not connected
                    </span>
                  )}
                </div>

                {/* Right: Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {isConnected ? (
                    <>
                      <button
                        onClick={() => onToggleVisibility(platform)}
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '6px 10px', fontSize: '11px', gap: '4px' }}
                        title={connectedInfo.isPublic ? 'Visible on public profile' : 'Hidden from profile'}
                      >
                        {connectedInfo.isPublic ? (
                          <>
                            <Eye size={14} color="var(--color-primary)" />
                            <span>Public</span>
                          </>
                        ) : (
                          <>
                            <EyeOff size={14} color="var(--color-text-muted)" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDisconnect(platform)}
                        icon={<Unlink size={14} />}
                        style={{ color: 'var(--color-danger)' }}
                      >
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setConnectingPlatform(platform);
                        setHandleInput('');
                      }}
                      icon={<Link2 size={14} />}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Connect Modal */}
      <Modal
        isOpen={!!connectingPlatform}
        onClose={() => setConnectingPlatform(null)}
        labelledBy="connect-account-modal-title"
        contentStyle={{ maxWidth: '420px' }}
      >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {connectingPlatform && <PlatformBadge platform={connectingPlatform} size="sm" />}
                <h3 id="connect-account-modal-title" className="text-h2">Connect {connectingPlatform?.toUpperCase()}</h3>
              </div>
              <button onClick={() => setConnectingPlatform(null)} className="btn-icon btn-ghost" style={{ borderRadius: '50%', width: '36px', height: '36px' }}>
                <CloseIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleConnectSubmit}>
              <div className="input-group" style={{ marginBottom: 'var(--space-5)' }}>
                <label className="input-label">Social Handle</label>
                <input
                  type="text"
                  value={handleInput}
                  onChange={e => setHandleInput(e.target.value)}
                  placeholder="@username"
                  className="input-field"
                  required
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <Button type="button" variant="ghost" fullWidth onClick={() => setConnectingPlatform(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" fullWidth disabled={!handleInput.trim()}>
                  Save & Connect
                </Button>
              </div>
            </form>
      </Modal>
    </>
  );
};
