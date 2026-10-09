import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setPreference } from '../utils/preferences';
import type { NotificationItem } from '../types';

/**
 * C3, C4 and C5 — the two Settings alert toggles, made to gate something real.
 *
 * Both described notifications the app never generated. "Streak alerts" promised a warning
 * four hours before the daily reset, which needs a scheduler running while the app is
 * closed; "Creator Lab alerts" promised thresholds at 100/500/1,000 completions, which a
 * single-user install cannot reach because a challenge's counter only moves when its owner
 * completes it. The toggles wrote their key and read it back to draw their own switch, so
 * both were preferences over nothing (§9).
 *
 * What is tested here is the pair of halves that had to arrive together: a trigger that
 * can actually fire, and a delivery gate the trigger cannot bypass.
 */

async function freshService() {
  vi.resetModules();
  const mod = await import('./challengeService');
  return mod.challengeService;
}

type Service = Awaited<ReturnType<typeof freshService>>;

let idCounter = 0;
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  idCounter = 0;
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    vi.stubGlobal('crypto', { randomUUID: () => `stub-uuid-${++idCounter}` });
  }
});

/** A user with a live streak, no completion today, and a clean drawer. */
function withLiveStreak(svc: Service, days = 5) {
  svc.applyServerProgress({ streak: days });
  svc.clearAllNotifications();
}

const streakAlerts = (svc: Service): NotificationItem[] =>
  svc.getNotifications().filter(n => n.category === 'streak');

/** Re-open the app: a fresh module reads the same storage, which is when the check runs. */
async function reopenApp() {
  return freshService();
}

/**
 * A timestamp on a previous local day. Built from local date parts rather than an ISO
 * string so the test means the same thing in every timezone.
 */
function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString();
}

describe('the streak-risk trigger fires', () => {
  it('when a live streak reaches a day with no completion', async () => {
    const svc = await freshService();
    withLiveStreak(svc, 5);

    const reopened = await reopenApp();

    const alerts = streakAlerts(reopened);
    expect(alerts).toHaveLength(1);
    // The real stake, named: the row promised a warning, and a warning that does not say
    // what is at risk is not one.
    expect(alerts[0].message).toContain('5 days on the line');
    expect(alerts[0].actionView).toBe('home');
  });

  it('at most once a day', async () => {
    const svc = await freshService();
    withLiveStreak(svc, 3);
    const first = await reopenApp();
    expect(streakAlerts(first)).toHaveLength(1);

    // Re-opening the app again the same day is the case the dedupe exists for. The check
    // reads the notification list rather than a separate "last alerted" key, so the
    // evidence of having fired is the notification itself.
    const second = await reopenApp();
    expect(streakAlerts(second)).toHaveLength(1);
  });

  it('again on a later day, once the previous alert is a day old', async () => {
    const svc = await freshService();
    withLiveStreak(svc, 3);

    // Age the alert the way a real day passing would, which needs the alert to exist first.
    const firstOpen = await reopenApp();
    expect(streakAlerts(firstOpen)).toHaveLength(1);
    const stored = JSON.parse(localStorage.getItem('socialop_notifications_v2')!) as NotificationItem[];
    stored.forEach(n => { if (n.type === 'streak_risk') n.timestamp = yesterdayIso(); });
    localStorage.setItem('socialop_notifications_v2', JSON.stringify(stored));

    const nextDay = await reopenApp();
    expect(streakAlerts(nextDay)).toHaveLength(2);
  });

  it('not when something was already completed today', async () => {
    const svc = await freshService();
    withLiveStreak(svc, 5);
    svc.completeChallenge(svc.getAllChallenges()[0].id, 'https://instagram.com/p/today');

    const reopened = await reopenApp();

    expect(streakAlerts(reopened)).toHaveLength(0);
  });

  it('not without a streak to lose', async () => {
    const svc = await freshService();
    svc.clearAllNotifications();

    // A fresh guest has `streakDays: 0`. Warning them about losing nothing would be the
    // same class of fabrication the toggle itself was.
    expect(svc.getUser().streakDays).toBe(0);

    const reopened = await reopenApp();
    expect(streakAlerts(reopened)).toHaveLength(0);
  });

  it('not while the streak is frozen, which is what a freeze is for', async () => {
    const svc = await freshService();
    withLiveStreak(svc, 9);
    svc.toggleStreakFreeze();

    const reopened = await reopenApp();

    expect(streakAlerts(reopened)).toHaveLength(0);
  });
});

describe('the streak toggle gates the streak alert', () => {
  it('is silent with the preference off, and returns when it is turned back on', async () => {
    const svc = await freshService();
    withLiveStreak(svc, 4);

    setPreference('streakAlerts', false);
    const off = await reopenApp();
    expect(streakAlerts(off)).toHaveLength(0);

    // Turned back on the same day: the alert arrives, because nothing was recorded while
    // it was off. A toggle declines delivery; it does not consume the event.
    setPreference('streakAlerts', true);
    const on = await reopenApp();
    expect(streakAlerts(on)).toHaveLength(1);
  });
});

describe('the delivery gate covers every emitter, not just the new ones', () => {
  it('suppresses a streak-category notification added directly', async () => {
    const svc = await freshService();
    svc.clearAllNotifications();
    setPreference('streakAlerts', false);

    svc.addNotification({
      type: 'streak_risk',
      category: 'streak',
      title: 'Direct',
      message: 'Added by a test.',
      icon: '⚡'
    });

    expect(streakAlerts(svc)).toHaveLength(0);
  });

  it('delivers the same notification when the preference is on', async () => {
    const svc = await freshService();
    svc.clearAllNotifications();

    svc.addNotification({
      type: 'streak_risk',
      category: 'streak',
      title: 'Direct',
      message: 'Added by a test.',
      icon: '⚡'
    });

    expect(streakAlerts(svc)).toHaveLength(1);
  });

  it('suppresses a creator-category notification independently', async () => {
    const svc = await freshService();
    svc.clearAllNotifications();
    setPreference('creatorAlerts', false);

    svc.addNotification({
      type: 'milestone',
      category: 'creator',
      title: 'Direct',
      message: 'Added by a test.',
      icon: '🚀'
    });

    expect(svc.getNotifications()).toHaveLength(0);
  });

  it('leaves other categories alone', async () => {
    const svc = await freshService();
    svc.clearAllNotifications();
    setPreference('streakAlerts', false);
    setPreference('creatorAlerts', false);

    // Both toggles off, and an ordinary challenge notification still arrives — the gate
    // is per category, not a blanket mute.
    svc.completeChallenge(svc.getAllChallenges()[0].id, 'https://instagram.com/p/keep');

    expect(svc.getNotifications().some(n => n.type === 'completion')).toBe(true);
  });

  it('keeps notifications that were already delivered', async () => {
    const svc = await freshService();
    svc.clearAllNotifications();
    svc.addNotification({
      type: 'streak_risk',
      category: 'streak',
      title: 'Sent while enabled',
      message: 'Already in the drawer.',
      icon: '⚡'
    });
    expect(streakAlerts(svc)).toHaveLength(1);

    // Turning the preference off stops future deliveries; it does not retract the record
    // of one that happened. A preferences screen that emptied the inbox would be
    // destroying data rather than honouring a setting.
    setPreference('streakAlerts', false);
    expect(streakAlerts(svc)).toHaveLength(1);
  });
});
