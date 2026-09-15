import type { CommunityActivityEvent, SocialPlatform } from '../types';
import { challengeService } from './challengeService';

type FeedListener = (events: CommunityActivityEvent[], newEvent?: CommunityActivityEvent) => void;

const INITIAL_COMMUNITY_EVENTS: CommunityActivityEvent[] = [];

const SIMULATED_POOL: Array<{
  challengerName: string;
  challengerHandle: string;
  challengerAvatar: string;
  type: CommunityActivityEvent['type'];
  challengeId: string;
  challengeTitle: string;
  platform: SocialPlatform;
  xpEarned?: number;
  badge?: string;
}> = [];

class RealtimeFeedService {
  private events: CommunityActivityEvent[] = [...INITIAL_COMMUNITY_EVENTS];
  private listeners: FeedListener[] = [];
  private simulationInterval: ReturnType<typeof setInterval> | null = null;
  private isSimulating: boolean = false;
  private activeChallengersCount: number = 0;

  constructor() {
    // Clean initial state without simulated fake accounts
  }

  public getEvents(): CommunityActivityEvent[] {
    return [...this.events];
  }

  public getActiveChallengersCount(): number {
    return this.activeChallengersCount;
  }

  public subscribe(listener: FeedListener): () => void {
    this.listeners.push(listener);
    // Initial call
    listener(this.getEvents());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(newEvent?: CommunityActivityEvent) {
    const current = this.getEvents();
    this.listeners.forEach(listener => listener(current, newEvent));
  }

  public addEvent(event: CommunityActivityEvent, notifyNotificationCenter: boolean = false) {
    this.events.unshift(event);
    if (this.events.length > 50) {
      this.events.pop();
    }
    // Reflect the real number of events observed this session — no fabricated
    // random "active users" growth (register D11). Full rework in Phase 2.
    this.activeChallengersCount = this.events.length;

    if (notifyNotificationCenter) {
      // Post to challengeService notifications if relevant
      challengeService.addNotification({
        type: 'completion',
        category: 'challenge',
        title: `${event.challengerName} completed a challenge!`,
        message: `Finished "${event.challengeTitle}" (+${event.xpEarned || 100} XP)`,
        icon: '🏆',
        actionView: 'challenge-detail',
        actionChallengeId: event.challengeId,
        actionLabel: 'View Challenge'
      });
    }

    this.notify(event);
  }

  public reactToEvent(eventId: string, reactionType: 'fire' | 'cheer' | 'hype'): CommunityActivityEvent | undefined {
    const event = this.events.find(e => e.id === eventId);
    if (!event) return undefined;

    if (!event.userReacted) {
      event.userReacted = {};
    }

    const wasReacted = !!event.userReacted[reactionType];
    if (wasReacted) {
      event.reactions[reactionType] = Math.max(0, event.reactions[reactionType] - 1);
      event.userReacted[reactionType] = false;
    } else {
      event.reactions[reactionType] = event.reactions[reactionType] + 1;
      event.userReacted[reactionType] = true;
    }

    this.notify();
    return event;
  }

  private buildSimulatedEvent(idPrefix: string): CommunityActivityEvent | null {
    // The simulation pool is intentionally empty (no fabricated community
    // activity). Guard against it so we never spread `undefined` into a typed
    // event, which previously produced malformed feed entries and an
    // "undefined completed a challenge!" notification (register A7/A8).
    if (SIMULATED_POOL.length === 0) return null;
    const template = SIMULATED_POOL[Math.floor(Math.random() * SIMULATED_POOL.length)];
    return {
      id: `${idPrefix}_${crypto.randomUUID()}`,
      ...template,
      timestamp: new Date().toISOString(),
      reactions: { fire: 0, cheer: 0, hype: 0 }
    };
  }

  public toggleSimulation(): boolean {
    if (this.isSimulating) {
      this.stopSimulation();
    } else {
      this.startSimulation();
    }
    return this.isSimulating;
  }

  public isSimulationActive(): boolean {
    return this.isSimulating;
  }

  public startSimulation() {
    if (this.simulationInterval) return;
    this.isSimulating = true;

    this.simulationInterval = setInterval(() => {
      const newEvent = this.buildSimulatedEvent('comm_sim');
      if (newEvent) this.addEvent(newEvent, false);
    }, 22000);
  }

  public stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
    this.isSimulating = false;
  }

  public triggerManualSimulation(): CommunityActivityEvent | null {
    const newEvent = this.buildSimulatedEvent('comm_manual');
    if (newEvent) this.addEvent(newEvent, true);
    return newEvent;
  }
}

export const realtimeFeedService = new RealtimeFeedService();
