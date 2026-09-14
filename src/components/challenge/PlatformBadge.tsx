import React from 'react';
import type { SocialPlatform } from '../../types';
import { PLATFORM_CONFIGS } from '../../services/mockData';
import { Video, Ghost, MessageSquare, Globe, AtSign } from 'lucide-react';

interface PlatformBadgeProps {
  platform: SocialPlatform;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const PlatformBadge: React.FC<PlatformBadgeProps> = ({
  platform,
  size = 'md',
  showIcon = true
}) => {
  if (platform === 'universal') {
    return null;
  }

  const config = PLATFORM_CONFIGS[platform] || PLATFORM_CONFIGS.other;

  const renderIcon = () => {
    const iconSize = size === 'sm' ? 12 : size === 'lg' ? 18 : 14;
    switch (platform) {
      case 'instagram':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
          </svg>
        );
      case 'tiktok':
        return <Video size={iconSize} />;
      case 'youtube':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/>
            <polygon points="10 15 15 12 10 9"/>
          </svg>
        );
      case 'x':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        );
      case 'facebook':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        );
      case 'snapchat':
        return <Ghost size={iconSize} />;
      case 'reddit':
        return <MessageSquare size={iconSize} />;
      case 'threads':
        return <AtSign size={iconSize} />;
      default:
        return <Globe size={iconSize} />;
    }
  };

  const paddingStyle = size === 'sm' ? '3px 8px' : size === 'lg' ? '6px 14px' : '4px 10px';
  const fontStyle = size === 'sm' ? 'var(--text-xs)' : size === 'lg' ? 'var(--text-sm)' : 'var(--text-xs)';

  const badgeTitle = platform === 'tiktok'
    ? 'TikTok challenges available in regions where legally supported'
    : undefined;

  return (
    <span
      className="badge"
      title={badgeTitle}
      style={{
        backgroundColor: config.bgColor,
        color: config.color,
        border: `1px solid ${config.color}30`,
        padding: paddingStyle,
        fontSize: fontStyle,
        fontWeight: 700,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px'
      }}
    >
      {showIcon && renderIcon()}
      <span>{config.name}</span>
    </span>
  );
};
