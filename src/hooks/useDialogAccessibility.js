import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export default function useDialogAccessibility({ isOpen, dialogRef, onClose }) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined;

    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const getFocusable = () => Array.from(
      dialog.querySelectorAll(FOCUSABLE_SELECTOR),
    ).filter((element) => element.getClientRects().length > 0);

    const focusable = getFocusable();
    (focusable[0] || dialog).focus();

    const scrollContainer = document.body;
    const previousOverflow = scrollContainer.style.overflow;
    scrollContainer.style.overflow = 'hidden';

    // Isolate the active dialog layer from the rest of the page for keyboard
    // and screen-reader users. Keep its backdrop interactive so it can close.
    const isolationRoot = dialog.closest('.sohub-root') || document.getElementById('root');
    let activeLayer = dialog;
    while (
      isolationRoot &&
      activeLayer.parentElement &&
      activeLayer.parentElement !== isolationRoot
    ) {
      activeLayer = activeLayer.parentElement;
    }

    const isolated = [];
    if (isolationRoot && activeLayer.parentElement === isolationRoot) {
      for (const sibling of Array.from(isolationRoot.children)) {
        if (sibling === activeLayer || sibling.classList.contains('sh-modal-overlay')) continue;
        isolated.push({
          element: sibling,
          inert: sibling.inert,
          ariaHidden: sibling.getAttribute('aria-hidden'),
        });
        sibling.inert = true;
        sibling.setAttribute('aria-hidden', 'true');
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab') return;
      const elements = getFocusable();
      if (!elements.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      scrollContainer.style.overflow = previousOverflow;
      for (const item of isolated) {
        item.element.inert = item.inert;
        if (item.ariaHidden === null) {
          item.element.removeAttribute('aria-hidden');
        } else {
          item.element.setAttribute('aria-hidden', item.ariaHidden);
        }
      }
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, dialogRef]);
}
