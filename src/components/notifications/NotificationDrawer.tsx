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
  Radio,
  Settings,
  ShieldCheck
} from 'lucide-react';
import type { NotificationItem, NotificationCategory } from '../../types';
import { useApp } from '../../context/AppContext';
import { activateOnKey } from '../../utils/a11y';
import { challengeService } from '../../services/challengeService';
import { realtimeFeedService } from '../../services/realtimeFeedService';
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
  const [isLiveSimulating, setIsLiveSimulating] = useState(realtimeFeedService.isSimulationActive());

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
    showToast('All notifications marked as read âœ“', 'info');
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

  const handleToggleSimulation = () => {
    const active = realtimeFeedService.toggleSimulation();
    setIsLiveSimulating(active);
    showToast(active ? 'ðŸŸ¢ Live social simulation active' : 'âšª Live simulation paused', 'info');
  };

  const handleSimulateNotification = () => {
    const sampleTriggers: Array<{
      type: NotificationItem['type'];
      category: NotificationCategory;
      title: string;
      message: string;
      icon: string;
      actionView: NotificationItem['actionView'];
      actionChallengeId?: string;
      actionLabel?: string;
    }> = [
      {
        type: 'trending',
        category: 'creator',
        title: 'ðŸ”¥ Your challenge is trending!',
        message: 'Your challenge is gaining traction in the community!',
        icon: 'ðŸ”¥',
        actionView: 'my-challenges',
        actionLabel: 'View Analytics'
      },
      {
        type: 'streak_risk',
        category: 'streak',
        title: 'âš¡ Daily Streak at Risk!',
        message: "Only a few hours left to complete today's mission and protect your XP Multiplier!",
        icon: 'â³',
        actionView: 'home',
        actionLabel: 'Do Challenge'
      },
      {
        type: 'reaction',
        category: 'challenge',
        title: 'â¤ï¸ A member cheered your proof',
        message: 'Received a fire reaction on your verified video proof!',
        icon: 'ðŸ”¥',
        actionView: 'showcase',
        actionLabel: 'View Proof'
      },
      {
        type: 'credit',
        category: 'creator',
        title: 'ðŸ’Ž +1 Creator Credit Unlocked',
        message: 'Your challenges reached high audience completion rating!',
        icon: 'ðŸ’Ž',
        actionView: 'creator-dashboard',
        actionLabel: 'Creator Lab'
      },
      {
        type: 'milestone',
        category: 'system',
        title: 'ðŸ›¡ï¸ Safety Protocol Updated',
        message: 'Enhanced decentralized URL verification for TikTok & Instagram.',
        icon: 'ðŸŒ',
        actionView: 'discovery',
        actionLabel: 'View Specs'
      }
    ];

    const pick = sampleTriggers[Math.floor(Math.random() * sampleTriggers.length)];
    challengeService.addNotification(pick);
    refreshData();
    showToast(`New Notification: ${pick.title}`, 'info', { icon: pick.icon });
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
        return { label: 'Streak', bg: 'var(--color-orange-bg)', color: 'var(--color-orange)', icon: <Flame size={11} /> };
      case 'creator':
        return { label: 'Creator', bg: '#FFEBF3', color: 'var(--color-pink)', icon: <Sparkles size={11} /> };
      case 'system':
        return { label: 'System', bg: 'rgba(0, 240, 255, 0.12)', color: '#0096C7', icon: <ShieldCheck size={11} /> };
      case 'challenge':
      default:
        return { label: 'Mission', bg: 'var(--color-primary-bg)', color: 'var(--color-primary)', icon: <Zap size={11} /> };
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
          border: `1.5px solid ${notif.read ? 'var(--color-border)' : 'rgba(109, 61, 245, 0.4)'}`,
          backgroundColor: notif.read ? 'var(--color-surface)' : 'rgba(109, 61, 245, 0.04)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          transition: 'all 0.15s ease',
          position: 'relative'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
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
                padding: '2px 7px',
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
                  backgroundColor: 'var(--color-primary)',
                  display: 'inline-block'
                }}
              />
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              {formatRelativeTime(notif.timestamp)}
            </span>
            <button
              onClick={e => handleDismissItem(e, notif.id)}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--color-text-muted)',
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
            <div style={{ fontWeight: 800, fontSize: '12px', color: 'var(--color-text-primary)', marginBottom: '2px' }}>
              {notif.title}
            </div>
            <p style={{ fontSize: '11px', color: 'var(--color-text-secondary)', lineHeight: 1.4, margin: 0 }}>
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
                color: 'var(--color-primary)',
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
        background: 'var(--color-surface)',
        boxShadow: 'var(--shadow-2xl)'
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
                  background: 'var(--color-primary-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-primary)'
                }}
              >
                <Bell size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <h3 className="text-h3" id="notification-drawer-title" style={{ margin: 0, fontSize: '1.25rem' }}>Notifications</h3>
                  {unreadCount > 0 && (
                    <span
                      className="anim-badge-pulse"
                      style={{
                        padding: '1px 8px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-pink)',
                        color: 'white',
                        fontSize: '11px',
                        fontWeight: 800,
                        boxShadow: '0 0 10px rgba(255, 75, 141, 0.4)'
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

          {/* Live Status Ribbon & Quick Actions */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
              marginBottom: 'var(--space-3)'
            }}
          >
            <button
              onClick={handleToggleSimulation}
              style={{
                border: 'none',
                background: 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 700,
                color: isLiveSimulating ? 'var(--color-success)' : 'var(--color-text-muted)'
              }}
              title="Toggle background live simulation of peer activity"
            >
              <Radio size={14} className={isLiveSimulating ? 'anim-badge-pulse' : ''} />
              <span>{isLiveSimulating ? 'Live Feed: Active' : 'Live Feed: Paused'}</span>
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--color-primary)',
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
                    color: 'var(--color-text-muted)',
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
              { id: 'challenge' as FilterTab, label: 'ðŸŽ¯ Missions' },
              { id: 'streak' as FilterTab, label: 'âš¡ Streaks' },
              { id: 'creator' as FilterTab, label: 'âœ¨ Creator' },
              { id: 'system' as FilterTab, label: 'âš™ï¸ System' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '5px 11px',
                  borderRadius: 'var(--radius-full)',
                  border: activeTab === tab.id ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                  background: activeTab === tab.id ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                  color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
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
                icon="âœ¨"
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
                        color: 'var(--color-text-muted)',
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}
                    >
                      <span>{periodTitle}</span>
                      <div style={{ flex: 1, height: '1px', background: 'var(--color-border)' }} />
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

        {/* Footer Actions: Simulate Push & Settings Link */}
        <div style={{ paddingTop: 'var(--space-3)', borderTop: '1px solid var(--color-border)', marginTop: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <button
            onClick={handleSimulateNotification}
            className="btn btn-ghost btn-sm"
            style={{
              width: '100%',
              fontSize: '11px',
              color: 'var(--color-primary)',
              fontWeight: 700,
              gap: '6px',
              justifyContent: 'center',
              borderRadius: 'var(--radius-lg)'
            }}
          >
            <Sparkles size={14} />
            <span>Simulate Live Push Notification</span>
          </button>

          <button
            onClick={() => {
              onClose();
              navigateTo('settings');
            }}
            className="btn btn-ghost btn-sm"
            style={{
              width: '100%',
              fontSize: '11px',
              color: 'var(--color-text-secondary)',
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
