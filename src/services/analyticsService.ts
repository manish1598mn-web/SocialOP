export interface TelemetryEvent {
  id: string;
  timestamp: string;
  name: string;
  properties?: Record<string, any>;
  sessionDurationSec: number;
}

const STORAGE_KEY_TELEMETRY = 'socialop_telemetry_v1';
const MAX_EVENTS = 150;

class AnalyticsService {
  private sessionStartTime: number = Date.now();
  private events: TelemetryEvent[] = [];

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TELEMETRY);
      if (saved) {
        this.events = JSON.parse(saved);
      }
    } catch {
      this.events = [];
    }
  }

  public trackEvent(name: string, properties?: Record<string, any>): void {
    try {
      const duration = Math.round((Date.now() - this.sessionStartTime) / 1000);
      const event: TelemetryEvent = {
        id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        name,
        properties,
        sessionDurationSec: duration
      };

      this.events.unshift(event);
      if (this.events.length > MAX_EVENTS) {
        this.events = this.events.slice(0, MAX_EVENTS);
      }

      localStorage.setItem(STORAGE_KEY_TELEMETRY, JSON.stringify(this.events));
    } catch {
      // Non-blocking telemetry
    }
  }

  public getEvents(): TelemetryEvent[] {
    return [...this.events];
  }

  public getEventStats(): {
    totalEvents: number;
    countsByType: Record<string, number>;
    firstEventTime: string | null;
    lastEventTime: string | null;
  } {
    const counts: Record<string, number> = {};
    for (const evt of this.events) {
      counts[evt.name] = (counts[evt.name] || 0) + 1;
    }

    return {
      totalEvents: this.events.length,
      countsByType: counts,
      firstEventTime: this.events[this.events.length - 1]?.timestamp || null,
      lastEventTime: this.events[0]?.timestamp || null
    };
  }

  public exportTelemetryJson(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        device: {
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
          screen: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown'
        },
        eventsCount: this.events.length,
        events: this.events
      },
      null,
      2
    );
  }

  public clearTelemetry(): void {
    this.events = [];
    try {
      localStorage.removeItem(STORAGE_KEY_TELEMETRY);
    } catch {}
  }
}

export const analyticsService = new AnalyticsService();
