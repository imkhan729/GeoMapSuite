'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { sanitizePageLocation } from '@/lib/analytics';

const GA_ID = 'G-1GTRYQ05CC';

let configured = false;

/**
 * GA4 with privacy-safe page views.
 *
 * Automatic page views are off (send_page_view: false). This component
 * sends one page_view per route with the query string stripped by
 * sanitizePageLocation, so tool state in the address bar (?lat=…&lng=…,
 * ?zip=…) is never sent. gtag() is only a dataLayer queue, so calls made
 * before gtag.js finishes loading are delivered once it does.
 *
 * In the GA4 property, turn off Enhanced Measurement → "Page changes based
 * on browser history events": this component already reports client-side
 * navigations, and that setting would report the raw URL again.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag() {
        // gtag.js expects the arguments object itself, not an array.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };
    }
    const pageLocation = sanitizePageLocation(window.location.href);
    if (!configured) {
      configured = true;
      window.gtag('js', new Date());
      window.gtag('config', GA_ID, { send_page_view: false, page_location: pageLocation });
    } else {
      window.gtag('set', { page_location: pageLocation });
    }
    window.gtag('event', 'page_view', { page_location: pageLocation, page_title: document.title });
  }, [pathname]);

  return <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />;
}
