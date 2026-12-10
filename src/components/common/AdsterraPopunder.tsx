'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  ADSTERRA_UNITS,
  POPUNDER_STORAGE_KEY,
  shouldInjectPopunder,
} from '@/lib/adsterra';
import {
  CONSENT_CHANGED_EVENT,
  getStoredConsent,
  type ConsentChoice,
} from '@/lib/analytics';

declare global {
  interface Window {
    __gmsPopunderInjected?: boolean;
  }
}

/**
 * Adsterra popunder, heavily guard-railed:
 * - Article pages only (/blog/*, /learn/*, /guides/*) — never tools,
 *   blank maps, worksheets, homepage, or states.
 * - Consent-gated: nothing loads before acceptance; if consent is
 *   granted while reading an article, it may load then.
 * - Frequency cap: at most one injection per 24 hours, timestamped in
 *   localStorage at injection time. Injected at most once per session.
 */
export function AdsterraPopunder() {
  const pathname = usePathname() ?? '';

  useEffect(() => {
    const maybeInject = () => {
      if (window.__gmsPopunderInjected) return;
      if (getStoredConsent() !== 'granted') return;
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
    const onChange = (event: Event) => {
      if ((event as CustomEvent<ConsentChoice>).detail === 'granted') {
        maybeInject();
      }
    };
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
  }, [pathname]);

  return null;
}
