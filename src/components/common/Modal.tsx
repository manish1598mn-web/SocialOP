import React, { useCallback, useEffect, useRef } from 'react';

/**
 * Accessible modal dialog primitive (Phase 8 / register F2).
 *
 * Replaces the hand-rolled `.modal-overlay` + `.modal-content` pattern that was
 * duplicated across ~17 sites. Provides, in one place, the accessibility
 * behaviours every dialog needs:
 *  - role="dialog" + aria-modal="true"
 *  - labelling via aria-labelledby (preferred) or aria-label
 *  - Escape-to-close
 *  - click-on-backdrop to close (content clicks are not propagated)
 *  - focus moved into the dialog on open, restored to the trigger on close
 *  - a focus trap so Tab/Shift+Tab stay within the dialog
 *  - body scroll lock while open
 *
 * The visual contract is unchanged: it still emits the same `modal-overlay`
 * and `modal-content` classes, so existing CSS and per-modal inline styles keep
 * working. Callers pass their inner markup as children.
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** id of the element that labels the dialog (usually its heading). */
  labelledBy?: string;
  /** Accessible name when there is no visible heading to reference. */
  ariaLabel?: string;
  /** Extra class names for the inner content box. */
  contentClassName?: string;
  /** Inline styles for the inner content box (e.g. maxWidth). */
  contentStyle?: React.CSSProperties;
  /** Inline styles for the backdrop (e.g. custom alignment or z-index). */
  overlayStyle?: React.CSSProperties;
  /** Set false to keep the modal open when the backdrop is clicked. */
  closeOnOverlayClick?: boolean;
  /** Set false to keep the modal open when Escape is pressed. */
  closeOnEscape?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  labelledBy,
  ariaLabel,
  contentClassName,
  contentStyle,
  overlayStyle,
  closeOnOverlayClick = true,
  closeOnEscape = true
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Remember what had focus before the dialog opened, restore it on close.
  useEffect(() => {
    if (!isOpen) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;

    // Move focus into the dialog: first focusable element, else the content box.
    const node = contentRef.current;
    if (node) {
      const focusables = node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      const target = focusables[0] ?? node;
      // Defer so the element is mounted and layout-ready.
      requestAnimationFrame(() => target.focus());
    }

    return () => {
      const prev = previouslyFocused.current;
      if (prev && typeof prev.focus === 'function') {
        prev.focus();
      }
    };
  }, [isOpen]);

  // Lock body scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (closeOnEscape && e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key !== 'Tab') return;

      // Focus trap: keep Tab / Shift+Tab within the dialog.
      const node = contentRef.current;
      if (!node) return;
      const focusables = Array.from(
        node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter(el => el.offsetParent !== null || el === document.activeElement);
      if (focusables.length === 0) {
        e.preventDefault();
        node.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [closeOnEscape, onClose]
  );

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      style={overlayStyle}
      onClick={closeOnOverlayClick ? onClose : undefined}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={contentRef}
        className={contentClassName ? `modal-content ${contentClassName}` : 'modal-content'}
        style={contentStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : ariaLabel}
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};
