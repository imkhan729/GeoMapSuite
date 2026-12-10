'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getStoredConsent, storeConsent, type ConsentChoice } from '@/lib/analytics';

/**
 * Consent banner. Consent Mode defaults (set in layout.tsx before
 * gtag config) deny everything; this banner is the only way analytics
 * and advertising (Adsterra) consent become granted. No ad script loads
 * before acceptance (see components/common/AdSlot.tsx). Accept and Decline have equal prominence — no dark
 * patterns. The choice is stored in localStorage and re-applied on later
 * visits by the inline script in layout.tsx.
 *
 * To let users change their mind, any element can dispatch
 * `window.dispatchEvent(new Event('gms:open-consent'))`
 * (e.g. a footer "Cookie settings" link — footer is owned elsewhere).
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (getStoredConsent() === null) setVisible(true);
    const reopen = () => setVisible(true);
    window.addEventListener('gms:open-consent', reopen);
    return () => window.removeEventListener('gms:open-consent', reopen);
  }, []);

  if (!visible) return null;

  const choose = (choice: ConsentChoice) => {
    storeConsent(choice);
    setVisible(false);
  };

  const buttonClass =
    'rounded-full border border-[#1a1a18] px-5 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2a6e4e] focus-visible:ring-offset-2';

  return (
    <div
      role="region"
      aria-label="Analytics and advertising consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e8e6e1] bg-white/95 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="text-sm leading-relaxed text-[#1a1a18]">
          We use Google Analytics to understand which tools people use, and
          Adsterra advertising to keep the tools free. Your coordinates and
          map data are never sent to either. You can accept or decline —
          every tool works either way.{' '}
          <Link href="/privacy/" className="font-semibold underline underline-offset-2">
            Privacy policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => choose('granted')}
            className={`${buttonClass} bg-[#1a1a18] text-white hover:bg-[#2a6e4e]`}
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => choose('denied')}
            className={`${buttonClass} bg-white text-[#1a1a18] hover:bg-[#f4f8f5]`}
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
