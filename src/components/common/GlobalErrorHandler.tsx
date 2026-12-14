'use client';

import { useEffect } from 'react';

/**
 * Global handler to suppress benign browser AbortError rejections.
 * When navigating away from map views or unmounting MapLibre/fetch components,
 * ongoing requests are intentionally aborted. In development mode, Next.js
 * treats unhandled AbortError rejections as fatal errors unless defaultPrevented.
 */
export function GlobalErrorHandler() {
  useEffect(() => {
    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      // Only intentional cancellations (unmount, superseded search, timeout).
      // Matching on the error *name* keeps genuine failures visible.
      if (reason?.name === 'AbortError' || reason?.name === 'TimeoutError') {
        // Prevent Next.js runtime error overlay from popping up for intentional request cancellations
        event.preventDefault();
      }
    };

    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  return null;
}
