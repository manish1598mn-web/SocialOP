/**
 * Formats an ISO timestamp (or ms epoch) as a short relative time like
 * "Just now", "5m ago", "3h ago", "2d ago". Falls back to the raw input if it
 * cannot be parsed, so legacy literal strings (e.g. "Just now") still render.
 */
export function formatRelativeTime(input: string | number | undefined | null): string {
  if (input === undefined || input === null || input === '') return '';

  const ms = typeof input === 'number' ? input : Date.parse(input);
  if (Number.isNaN(ms)) {
    // Not a parseable date — assume it is already a human label.
    return String(input);
  }

  const diffSec = Math.floor((Date.now() - ms) / 1000);
  if (diffSec < 0) return 'Just now';
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 2592000) return `${Math.floor(diffSec / 86400)}d ago`;
  return `${Math.floor(diffSec / 2592000)}mo ago`;
}
