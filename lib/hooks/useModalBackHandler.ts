'use client';

import { useEffect, useRef } from 'react';

let modalCounter = 0;

/**
 * Pushes a lightweight history marker while a fullscreen modal is open so the
 * browser/mobile Back gesture closes the modal instead of leaving the page.
 */
export function useModalBackHandler(isOpen: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    const token = `instaview_modal_${++modalCounter}`;
    let hasPushed = false;
    let closedViaPop = false;
    let disposed = false;

    // Defer push slightly so React StrictMode double-mount cancels without extra history entries.
    const pushTimer = window.setTimeout(() => {
      if (disposed) return;
      const currentState =
        window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
      window.history.pushState({ ...currentState, __instaViewModal: token }, '', window.location.href);
      hasPushed = true;
    }, 0);

    const handlePopState = () => {
      if (!hasPushed) return;
      const activeToken =
        window.history.state && typeof window.history.state === 'object'
          ? (window.history.state as { __instaViewModal?: string }).__instaViewModal
          : undefined;
      if (activeToken !== token) {
        closedViaPop = true;
        hasPushed = false;
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      disposed = true;
      window.clearTimeout(pushTimer);
      window.removeEventListener('popstate', handlePopState);

      if (hasPushed && !closedViaPop) {
        const activeToken =
          window.history.state && typeof window.history.state === 'object'
            ? (window.history.state as { __instaViewModal?: string }).__instaViewModal
            : undefined;
        if (activeToken === token) {
          window.history.back();
        }
      }
    };
  }, [isOpen]);
}
