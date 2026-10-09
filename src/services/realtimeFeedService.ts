import type { CommunityActivityEvent } from '../types';
import { challengeService } from './challengeService';

type FeedListener = (events: CommunityActivityEvent[], newEvent?: CommunityActivityEvent) => void;

const INITIAL_COMMUNITY_EVENTS: CommunityActivityEvent[] = [];

class RealtimeFeedService {
  private events: CommunityActivityEvent[] = [...INITIAL_COMMUNITY_EVENTS];
  private listeners: FeedListener[] = [];

  public getEvents(): CommunityActivityEvent[] {
    return [...this.events];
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

  /**
   * The service's write path — the seam a real feed would arrive through.
   *
   * It has no production caller today: the feed's only supplier was the simulation this
   * section deleted, so the community pulse stays empty (§10). Kept rather than deleted
   * because whether this service should exist at all is a separate question (§14), and
   * because it is how the view that renders an event is exercised.
   */
  public addEvent(event: CommunityActivityEvent, notifyNotificationCenter: boolean = false) {
    this.events.unshift(event);
    if (this.events.length > 50) {
      this.events.pop();
    }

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
}

export const realtimeFeedService = new RealtimeFeedService();
