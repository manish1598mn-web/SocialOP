import { useSyncExternalStore } from 'react';
import { challengeService } from '../services/challengeService';

/**
 * Re-renders the calling component whenever `challengeService` persists anything.
 *
 * This exists because the repo's only change signal was `AppContext.refreshData()`,
 * which reaches nothing that does not re-render off it. Notifications are written from
 * three places that never call it — `checkStreakRisk` on load, `reportChallenge` and
 * `reportUser` from a modal — so the bell's badge, read straight from
 * `getUnreadNotificationCount()` in the render body, kept its old number until something
 * unrelated happened to re-render the header (§10).
 *
 * The pattern is §3's, which components already use directly:
 *
 *     const dataVersion = challengeService.getDataVersion();
 *
 * The difference is that this subscribes as well as reads. The two lines are equivalent
 * for a *memo* dependency, because a memo only matters once a render is happening anyway;
 * they are not equivalent for a value the component draws, which is what a badge is.
 *
 * Both functions are module constants on purpose. `useSyncExternalStore` resubscribes
 * whenever `subscribe`'s identity changes, so an inline arrow would tear down and rebuild
 * the subscription on every render.
 *
 * The snapshot is the version counter rather than the notification array: the service
 * mutates a notification in place when it is marked read, so an array snapshot would come
 * back with the same identity and React would skip the very update this is here to deliver.
 */
const subscribe = (listener: () => void) => challengeService.subscribeToChanges(listener);
const getSnapshot = () => challengeService.getDataVersion();

export function useChallengeDataVersion(): number {
  return useSyncExternalStore(subscribe, getSnapshot);
}
