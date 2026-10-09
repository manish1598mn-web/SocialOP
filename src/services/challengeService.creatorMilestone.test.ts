import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setPreference } from '../utils/preferences';
import type { NotificationItem } from '../types';

/**
 * C4 — the Creator Lab milestone alert.
 *
 * The Settings toggle promised "updates when challenges you published cross 100, 500, or
 * 1,000 orbiter completions" and gated nothing, because no code path ever produced a
 * `creator`-category notification. There was no trigger to gate (§9).
 *
 * The trigger now exists, and the interesting assertions are about *when it stays quiet*:
 * a milestone on someone else's challenge would be a notification about a stranger's
 * work, and an off-ladder count would fire on every completion instead of at the rungs.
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

/**
 * A user who has earned the right to publish: one completion unlocks the Creator Lab,
 * then a challenge of their own.
 */
function publishChallenge(svc: Service) {
  svc.completeChallenge(svc.getAllChallenges()[0].id, 'https://instagram.com/p/first');
  svc.clearAllNotifications();
  return svc.createChallenge({
    title: 'A challenge of my own',
    description: 'Do the thing.',
    platform: 'universal',
    category: 'fun'
  }).challenge;
}

const milestoneAlerts = (svc: Service): NotificationItem[] =>
  svc.getNotifications().filter(n => n.category === 'creator');

describe('the milestone fires', () => {
  it('on the first completion of your own challenge', async () => {
    const svc = await freshService();
    const mine = publishChallenge(svc);

    svc.completeChallenge(mine.id, 'https://instagram.com/p/mine');

    const alerts = milestoneAlerts(svc);
    expect(alerts).toHaveLength(1);
    expect(alerts[0].message).toContain('A challenge of my own');
    expect(alerts[0].message).toContain('1 time');
    expect(alerts[0].actionView).toBe('creator-dashboard');
  });

  it('at the second rung', async () => {
    const svc = await freshService();
    const mine = publishChallenge(svc);

    // Nine completions from other accounts on this device, stood in for directly: the
    // counter is the only input the trigger reads, and driving ten real completions would
    // mean ten sign-ins.
    mine.completedCount = 9;
    svc.completeChallenge(mine.id, 'https://instagram.com/p/mine');

    const alerts = milestoneAlerts(svc);
    expect(alerts).toHaveLength(1);
    expect(alerts[0].message).toContain('10 times');
  });

  it('at the third rung', async () => {
    const svc = await freshService();
    const mine = publishChallenge(svc);
    mine.completedCount = 49;

    svc.completeChallenge(mine.id, 'https://instagram.com/p/mine');

    expect(milestoneAlerts(svc)[0].message).toContain('50 times');
  });

  it('names the count as a singular when it is one', async () => {
    const svc = await freshService();
    const mine = publishChallenge(svc);

    svc.completeChallenge(mine.id, 'https://instagram.com/p/mine');

    expect(milestoneAlerts(svc)[0].title).toContain('1 completion');
    expect(milestoneAlerts(svc)[0].message).not.toContain('1 times');
  });
});

describe('the milestone stays quiet', () => {
  it('on a challenge someone else created', async () => {
    const svc = await freshService();
    const notMine = svc.getAllChallenges().find(c => c.creatorId !== svc.getUser().id)!;
    notMine.completedCount = 0;

    svc.completeChallenge(notMine.id, 'https://instagram.com/p/theirs');

    // A milestone alert on another creator's challenge would be reporting this user's
    // action as though it were their achievement, on a counter they do not own.
    expect(milestoneAlerts(svc)).toHaveLength(0);
  });

  it('between the rungs', async () => {
    const svc = await freshService();
    const mine = publishChallenge(svc);
    mine.completedCount = 4;

    svc.completeChallenge(mine.id, 'https://instagram.com/p/mine');

    // Five is not a rung: an alert on every completion would be a notification per
    // completion, which is not what a milestone is.
    expect(mine.completedCount).toBe(5);
    expect(milestoneAlerts(svc)).toHaveLength(0);
  });

  it('when the Creator Lab alerts preference is off, while the completion alert still arrives', async () => {
    const svc = await freshService();
    const mine = publishChallenge(svc);
    setPreference('creatorAlerts', false);

    svc.completeChallenge(mine.id, 'https://instagram.com/p/mine');

    // Two different notifications, two different fates: the completion one is a
    // `challenge`-category event and is not what the Creator toggle governs.
    expect(milestoneAlerts(svc)).toHaveLength(0);
    expect(svc.getNotifications().some(n => n.type === 'completion')).toBe(true);
  });

  it('does not stop the counter advancing while it is off', async () => {
    const svc = await freshService();
    const mine = publishChallenge(svc);

    setPreference('creatorAlerts', false);
    mine.completedCount = 9;
    svc.completeChallenge(mine.id, 'https://instagram.com/p/ten');

    // Suppressing the alert does not suppress the completion. The next rung is therefore
    // measured from where the challenge really is, not from where alerts resumed — which
    // is why the trigger reads the counter rather than counting notifications sent.
    expect(milestoneAlerts(svc)).toHaveLength(0);
    expect(mine.completedCount).toBe(10);
  });
});
