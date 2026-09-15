import type { KeyboardEvent } from 'react';

/**
 * Keyboard activation for elements that are interactive but are not native
 * <button>/<a> (register F3). Native buttons already fire click on Enter/Space,
 * so a clickable <div role="button"> must replicate that to be operable by
 * keyboard-only and switch users.
 *
 * Usage:
 *   <div
 *     role="button"
 *     tabIndex={0}
 *     onClick={handleActivate}
 *     onKeyDown={activateOnKey(handleActivate)}
 *   />
 *
 * Enter activates immediately; Space activates on keyup semantics but we accept
 * keydown here for simplicity and call preventDefault so the page does not
 * scroll. The handler receives the original keyboard event.
 */
export function activateOnKey<T extends HTMLElement>(
  handler: (e: KeyboardEvent<T>) => void
) {
  return (e: KeyboardEvent<T>) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      handler(e);
    }
  };
}
