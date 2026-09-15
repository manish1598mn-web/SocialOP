/**
 * Extract a human-readable message from an unknown thrown value.
 *
 * `catch` clauses receive `unknown` (never `any`), so this narrows safely:
 * Error instances expose `.message`; anything else falls back to the provided
 * default. Used at UI catch sites to show a toast without unsafe casts.
 */
export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string' && err) return err;
  return fallback;
}
