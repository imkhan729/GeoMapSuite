'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  ADSTERRA_UNITS,
  POPUNDER_STORAGE_KEY,
  shouldInjectPopunder,
} from '@/lib/adsterra';

declare global {
  interface Window {
    __gmsPopunderInjected?: boolean;
  }
}

/**
 * Adsterra popunder, heavily guard-railed:
 * - Article pages only (/blog/*, /learn/*, /guides/*) — never tools,
 *   blank maps, worksheets, homepage, or states.
 * - Loads directly on eligible article pages (no consent gate).
 * - Frequency cap: at most one injection per 24 hours, timestamped in
 *   localStorage at injection time. Injected at most once per session.
 */
export function AdsterraPopunder() {
  const pathname = usePathname() ?? '';

  useEffect(() => {
    const maybeInject = () => {
      if (window.__gmsPopunderInjected) return;
      let last: number | null = null;
      try {
        const raw = window.localStorage.getItem(POPUNDER_STORAGE_KEY);
        last = raw ? Number(raw) : null;
      } catch {
        last = null;
      }
      if (!shouldInjectPopunder(pathname, last, Date.now())) return;
      window.__gmsPopunderInjected = true;
      try {
        window.localStorage.setItem(
          POPUNDER_STORAGE_KEY,
          String(Date.now()),
        );
      } catch {
        // Storage unavailable — session guard above still applies.
      }
      const script = document.createElement('script');
      script.setAttribute('data-cfasync', 'false');
      script.src = ADSTERRA_UNITS.popunder.scriptUrl;
      document.body.appendChild(script);
    };

    maybeInject();
  }, [pathname]);

  return null;
}
