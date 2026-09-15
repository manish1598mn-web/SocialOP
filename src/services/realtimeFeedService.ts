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

  public recordUserAction(
    type: CommunityActivityEvent['type'],
    challengeId: string,
    challengeTitle: string,
    platform: SocialPlatform,
    userName: string = 'You',
    userHandle: string = '@you',
    userAvatar: string = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
    xpEarned?: number
  ) {
    const newEvent: CommunityActivityEvent = {
      id: `comm_user_${Date.now()}`,
      type,
      challengerName: userName,
      challengerHandle: userHandle,
      challengerAvatar: userAvatar,
      challengeId,
      challengeTitle,
      platform,
      timestamp: 'Just now',
      xpEarned,
      reactions: { fire: 1, cheer: 1, hype: 1 }
    };
    this.addEvent(newEvent, false);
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

    // Pulse realistic social actions every 22 seconds
    this.simulationInterval = setInterval(() => {
      const template = SIMULATED_POOL[Math.floor(Math.random() * SIMULATED_POOL.length)];
      const newEvent: CommunityActivityEvent = {
        id: `comm_sim_${Date.now()}`,
        ...template,
        timestamp: 'Just now',
        reactions: {
          fire: Math.floor(Math.random() * 8) + 3,
          cheer: Math.floor(Math.random() * 6) + 2,
          hype: Math.floor(Math.random() * 12) + 4
        }
      };

      this.addEvent(newEvent, false);
    }, 22000);
  }

  public stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
    this.isSimulating = false;
  }

  public triggerManualSimulation(): CommunityActivityEvent {
    const template = SIMULATED_POOL[Math.floor(Math.random() * SIMULATED_POOL.length)];
    const newEvent: CommunityActivityEvent = {
      id: `comm_manual_${Date.now()}`,
      ...template,
      timestamp: 'Just now',
      reactions: {
        fire: Math.floor(Math.random() * 5) + 5,
        cheer: Math.floor(Math.random() * 5) + 3,
        hype: Math.floor(Math.random() * 8) + 8
      }
    };
    this.addEvent(newEvent, true);
    return newEvent;
  }
}

export const realtimeFeedService = new RealtimeFeedService();
