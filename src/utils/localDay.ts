/**
 * What "today" means, in one place.
 *
 * Two features need it: the daily-quest rollover, which decides whether a quest belongs to
 * the current day, and the streak-risk alert, which needs to know whether the user has
 * completed anything today. Both are about the *local* calendar day — the day the person
 * looking at the screen is having — so neither can use a UTC comparison or a raw
 * timestamp difference: a quest completed at 23:00 local would otherwise belong to
 * tomorrow, and a streak would look broken across a timezone change.
 *
 * The format is the one the daily-quest code already persisted (`getFullYear`-`getMonth+1`-
 * `getDate`, with no zero padding), and it is deliberately unchanged: the quest state on a
 * real device stores a day string, and a padded or reordered key would make every stored
 * quest look like it belongs to another day and reset on load.
 */

/**
 * The local calendar day of `date`, as `Y-M-D`.
 *
 * Unpadded on purpose — see the note above about the persisted quest `day` field. It is
 * used for equality only, never parsed or sorted, so the format's ambiguity costs nothing.
 */
export function localDayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/**
 * Whether an ISO timestamp falls on the local day of `reference` (default: now).
 *
 * An absent or unparseable value is not "today": a missing `completedAt` means the
 * challenge was never completed, and `new Date('nonsense')` yields an Invalid Date whose
 * getters return `NaN` — which would compare unequal to everything anyway, but is made
 * explicit here so the caller reads it as a decision rather than an accident.
 */
export function isSameLocalDay(iso: string | undefined, reference: Date = new Date()): boolean {
  if (!iso) return false;

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;

  return localDayKey(date) === localDayKey(reference);
}
