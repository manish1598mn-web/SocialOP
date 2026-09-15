import { readJson, writeJson, removeKey, isArrayOf } from './storage';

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
    this.events = readJson<TelemetryEvent[]>(STORAGE_KEY_TELEMETRY, isArrayOf<TelemetryEvent>(), []);
  }

  public trackEvent(name: string, properties?: Record<string, any>): void {
    const duration = Math.round((Date.now() - this.sessionStartTime) / 1000);
    const event: TelemetryEvent = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      name,
      properties,
      sessionDurationSec: duration
    };

    this.events.unshift(event);
    if (this.events.length > MAX_EVENTS) {
      this.events = this.events.slice(0, MAX_EVENTS);
    }

    // NOTE (A80): localStorage has no append API, so this re-serializes the
    // whole (capped) array per event. Debounced writes are added in Phase 3
    // task 4. Kept non-blocking via the logged writeJson helper.
    writeJson(STORAGE_KEY_TELEMETRY, this.events);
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
      // Oldest RETAINED event (events are newest-first). Once the MAX_EVENTS cap
      // trims older entries this is not the true first event ever recorded (A79).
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
    removeKey(STORAGE_KEY_TELEMETRY);
  }
}

export const analyticsService = new AnalyticsService();
