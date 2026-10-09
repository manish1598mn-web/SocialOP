import React, { useState } from 'react';
import {
  X as CloseIcon,
  CheckCheck,
  Sparkles,
  Bell,
  Flame,
  Zap,
  ArrowRight,
  Trash2,
  Settings,
  ShieldCheck
} from 'lucide-react';
import type { NotificationItem, NotificationCategory } from '../../types';
import { useApp } from '../../context/AppContext';
import { activateOnKey } from '../../utils/a11y';
import { challengeService } from '../../services/challengeService';
import { useChallengeDataVersion } from '../../hooks/useChallengeDataVersion';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';
import { formatRelativeTime } from '../../utils/formatTime';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type FilterTab = 'all' | 'unread' | 'challenge' | 'streak' | 'creator' | 'system';

interface TimeGroups {
  [groupTitle: string]: NotificationItem[];
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose
}) => {
  const { navigateTo, refreshData } = useApp();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  // The list and the count are drawn, so the read is paired with a subscription: a
  // notification can arrive while this drawer is open — the streak check runs on load, and
  // a report filed from another modal writes one — and neither path re-renders the header.
  useChallengeDataVersion();

  if (!isOpen) return null;

  const notifications = challengeService.getNotifications();
  const unreadCount = challengeService.getUnreadNotificationCount();

  const handleItemClick = (notif: NotificationItem) => {
    challengeService.markNotificationRead(notif.id);
    refreshData();
    if (notif.actionView) {
      navigateTo(notif.actionView, notif.actionChallengeId);
    }
    onClose();
  };

  const handleMarkAllRead = () => {
    challengeService.markAllNotificationsRead();
    refreshData();
    showToast('All notifications marked as read ✓', 'info');
  };

  const handleDismissItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    challengeService.removeNotification(id);
    refreshData();
    showToast('Notification cleared', 'info');
  };

  const handleClearAll = () => {
    challengeService.clearAllNotifications();
    refreshData();
    showToast('All notifications cleared', 'info');
  };

  // Filter items based on active tab
  const displayed = notifications.filter(n => {
    if (activeTab === 'unread') return !n.read;
    if (activeTab === 'all') return true;
    return n.category === activeTab;
  });

  // Group notifications by time period
  const groupNotificationsByTime = (items: NotificationItem[]): TimeGroups => {
    const groups: TimeGroups = {
      'Today': [],
      'Yesterday': [],
      'Earlier This Week': []
    };

    // Group by the actual calendar day of the stored ISO timestamp. Legacy
    // literal strings (e.g. "Just now") that predate ISO storage cannot be
    // parsed; treat them as Today since that is when they were created.
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startOfTodayMs = startOfToday.getTime();
    const dayMs = 86400000;

    items.forEach(item => {
      const parsed = Date.parse(item.timestamp || '');
      if (Number.isNaN(parsed)) {
        groups['Today'].push(item);
        return;
      }
      if (parsed >= startOfTodayMs) {
        groups['Today'].push(item);
      } else if (parsed >= startOfTodayMs - dayMs) {
        groups['Yesterday'].push(item);
      } else {
        groups['Earlier This Week'].push(item);
      }
    });

    return groups;
  };

  const timeGroups = groupNotificationsByTime(displayed);

  const getCategoryPill = (category?: NotificationCategory) => {
    switch (category) {
      case 'streak':
        return { label: 'Streak', bg: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-gold)', icon: <Flame size={11} /> };
      case 'creator':
        return { label: 'Creator', bg: 'rgba(236, 72, 153, 0.15)', color: 'var(--accent-magenta)', icon: <Sparkles size={11} /> };
      case 'system':
        return { label: 'System', bg: 'rgba(0, 240, 255, 0.15)', color: '#00F0FF', icon: <ShieldCheck size={11} /> };
      case 'challenge':
      default:
        return { label: 'Mission', bg: 'rgba(109, 61, 245, 0.15)', color: 'var(--accent-purple)', icon: <Zap size={11} /> };
    }
  };

  const renderNotificationCard = (notif: NotificationItem) => {
    const catPill = getCategoryPill(notif.category);
    return (
      <div
        key={notif.id}
        role="button"
        tabIndex={0}
        onClick={() => handleItemClick(notif)}
        onKeyDown={activateOnKey(() => handleItemClick(notif))}
        style={{
          padding: '12px 14px',
          borderRadius: 'var(--radius-xl)',
          border: `1px solid ${notif.read ? 'var(--border-subtle)' : 'rgba(109, 61, 245, 0.45)'}`,
          backgroundColor: notif.read ? 'rgba(255, 255, 255, 0.02)' : 'rgba(109, 61, 245, 0.08)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          transition: 'all 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.borderColor = 'var(--accent-purple)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.borderColor = notif.read ? 'var(--border-subtle)' : 'rgba(109, 61, 245, 0.45)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {/* Top Row: Category Tag + Time + Dismiss */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                background: catPill.bg,
                color: catPill.color,
                fontSize: '10px',
                fontWeight: 800
              }}
            >
              {catPill.icon}
              <span>{catPill.label}</span>
            </span>
            {!notif.read && (
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-purple)',
                  boxShadow: '0 0 8px var(--accent-purple)',
                  display: 'inline-block'
                }}
              />
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', fontWeight: 600 }}>
              {formatRelativeTime(notif.timestamp)}
            </span>
            <button
              onClick={e => handleDismissItem(e, notif.id)}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--text-tertiary)',
                padding: '2px',
                cursor: 'pointer',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Dismiss"
            >
              <CloseIcon size={12} />
            </button>
          </div>
        </div>

        {/* Content Row: Icon + Title + Description */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.3rem', flexShrink: 0, marginTop: '1px' }}>{notif.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: '12px', color: 'var(--text-primary)', marginBottom: '2px' }}>
              {notif.title}
            </div>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
              {notif.message}
            </p>
          </div>
        </div>

        {/* Action Bar (if action exists) */}
        {notif.actionView && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '4px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--accent-purple)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>{notif.actionLabel || 'View Details'}</span>
              <ArrowRight size={12} />
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="notification-drawer-title"
      contentClassName="anim-slide-in"
      overlayStyle={{ alignItems: 'flex-start', justifyContent: 'flex-end' }}
      contentStyle={{
        width: '100%',
        maxWidth: '440px',
        height: '100vh',
        maxHeight: '100vh',
        borderRadius: 'var(--radius-2xl) 0 0 var(--radius-2xl)',
        padding: 'var(--space-5)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        margin: 0,
        background: 'var(--bg-surface-elevated)',
        borderLeft: '1px solid var(--border-subtle)',
        boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(24px)'
      }}
    >
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'rgba(109, 61, 245, 0.15)',
                  border: '1px solid rgba(109, 61, 245, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-purple)'
                }}
              >
                <Bell size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <h3 className="text-h3" id="notification-drawer-title" style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>Notifications</h3>
                  {unreadCount > 0 && (
                    <span
                      className="anim-badge-pulse"
                      style={{
                        padding: '1px 8px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--accent-magenta)',
                        color: 'white',
                        fontSize: '11px',
                        fontWeight: 800,
                        boxShadow: '0 0 12px rgba(236, 72, 153, 0.5)'
                      }}
                    >
                      {unreadCount} new
                    </span>
                  )}
                </div>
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

          {/* Quick Actions */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-subtle)',
              marginBottom: 'var(--space-3)'
            }}
          >
            <div style={{ display: 'flex', gap: '8px' }}>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--accent-purple)',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <CheckCheck size={13} />
                  <span>Mark Read</span>
                </button>
              )}

              {notifications.length > 0 && (
                <button
                  onClick={handleClearAll}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-tertiary)',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px'
                  }}
                  title="Clear all notifications"
                >
                  <Trash2 size={12} />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Categorized Filter Tabs */}
          <div
            style={{
              display: 'flex',
              gap: '4px',
              overflowX: 'auto',
              paddingBottom: '6px',
              marginBottom: 'var(--space-3)',
              scrollbarWidth: 'none'
            }}
          >
            {[
              { id: 'all' as FilterTab, label: 'All' },
              { id: 'unread' as FilterTab, label: `Unread (${unreadCount})` },
              { id: 'challenge' as FilterTab, label: '🎯 Missions' },
              { id: 'streak' as FilterTab, label: '⚡ Streaks' },
              { id: 'creator' as FilterTab, label: '✨ Creator' },
              { id: 'system' as FilterTab, label: '⚙️ System' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-full)',
                  border: activeTab === tab.id ? '1px solid var(--accent-purple)' : '1px solid var(--border-subtle)',
                  background: activeTab === tab.id ? 'rgba(109, 61, 245, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                  color: activeTab === tab.id ? 'var(--accent-purple)' : 'var(--text-secondary)',
                  fontWeight: activeTab === tab.id ? 800 : 600,
                  fontSize: '11px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Notification List (Scrollable with Time Grouping) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              overflowY: 'auto',
              flex: 1,
              paddingRight: '2px'
            }}
          >
            {displayed.length === 0 ? (
              <EmptyState
                variant="orbit"
                icon="✨"
                title="All Caught Up!"
                description={`No ${activeTab !== 'all' ? activeTab : ''} updates waiting. Participate in challenges to see live updates.`}
                actionText="Notification Settings"
                onAction={() => {
                  onClose();
                  navigateTo('settings');
                }}
              />
            ) : (activeTab === 'all' || activeTab === 'unread') ? (
              // Grouped by Time: Today, Yesterday, Earlier This Week
              Object.entries(timeGroups).map(([periodTitle, items]) => {
                if (items.length === 0) return null;
                return (
                  <div key={periodTitle} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '4px 2px',
                        color: 'var(--text-tertiary)',
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}
                    >
                      <span>{periodTitle}</span>
                      <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                      <span style={{ fontSize: '10px', opacity: 0.8 }}>({items.length})</span>
                    </div>
                    {items.map(notif => renderNotificationCard(notif))}
                  </div>
                );
              })
            ) : (
              // Flat list for specific category tabs
              displayed.map(notif => renderNotificationCard(notif))
            )}
          </div>
        </div>

        {/* Footer: Settings Link */}
        <div style={{ paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-subtle)', marginTop: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <button
            onClick={() => {
              onClose();
              navigateTo('settings');
            }}
            className="btn btn-ghost btn-sm"
            style={{
              width: '100%',
              fontSize: '11px',
              color: 'var(--text-secondary)',
              fontWeight: 600,
              gap: '6px',
              justifyContent: 'center',
              borderRadius: 'var(--radius-lg)'
            }}
          >
            <Settings size={13} />
            <span>Notification Preferences</span>
          </button>
        </div>
    </Modal>
  );
};
