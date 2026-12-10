'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ADSTERRA_UNITS,
  AD_COLLAPSE_TIMEOUT_MS,
  bannerSrcDoc,
  responsiveBannerUnit,
  type BannerUnit,
} from '@/lib/adsterra';
import {
  CONSENT_CHANGED_EVENT,
  getStoredConsent,
  type ConsentChoice,
} from '@/lib/analytics';

export type AdSlotVariant = 'responsive' | 'banner300x250' | 'native';

/**
 * Consent-gated, lazy-loaded Adsterra slot.
 *
 * - Renders nothing (and reserves no space) until the visitor has
 *   accepted analytics + advertising consent. If consent is granted
 *   later in the session, the slot appears then.
 * - Loads only when within ~400px of the viewport
 *   (IntersectionObserver), with reserved height to avoid CLS.
 * - Collapses if no creative rendered within 8 seconds, so no-fill
 *   never leaves an empty box.
 * - Always print-hidden; labelled "Advertisement".
 *
 * Banner units read a global `atOptions`, so each banner runs inside
 * its own same-origin srcdoc iframe. Native uses Adsterra's issued
 * script + container div.
 */
export function AdSlot({
  variant,
  className = '',
}: {
  variant: AdSlotVariant;
  className?: string;
}) {
  const [consent, setConsent] = useState<ConsentChoice | null>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [bannerUnit, setBannerUnit] = useState<BannerUnit | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const nativeHostRef = useRef<HTMLDivElement | null>(null);
  const bannerFrameRef = useRef<HTMLIFrameElement | null>(null);
  const injectedRef = useRef(false);

  useEffect(() => {
    setConsent(getStoredConsent());
    const onChange = (event: Event) => {
      setConsent((event as CustomEvent<ConsentChoice>).detail);
    };
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
  }, []);

  const granted = consent === 'granted';

  useEffect(() => {
    if (!granted || nearViewport) return;
    const node = wrapperRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [granted, nearViewport]);

  // Resolve banner size once, when the slot is about to load.
  useEffect(() => {
    if (!nearViewport || variant === 'native' || bannerUnit) return;
    setBannerUnit(
      variant === 'banner300x250'
        ? ADSTERRA_UNITS.banner300x250
        : responsiveBannerUnit(window.innerWidth),
    );
  }, [nearViewport, variant, bannerUnit]);

  // Inject the native tag once the slot is near the viewport.
  useEffect(() => {
    if (variant !== 'native' || !nearViewport || injectedRef.current) return;
    const host = nativeHostRef.current;
    if (!host) return;
    injectedRef.current = true;
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = ADSTERRA_UNITS.native.scriptUrl;
    host.appendChild(script);
  }, [variant, nearViewport]);

  // Collapse no-fill slots after the timeout.
  useEffect(() => {
    if (!nearViewport || collapsed) return;
    if (variant !== 'native' && !bannerUnit) return;
    const timer = window.setTimeout(() => {
      let filled = false;
      try {
        if (variant === 'native') {
          const container = document.getElementById(
            ADSTERRA_UNITS.native.containerId,
          );
          filled = Boolean(
            container &&
              (container.childElementCount > 0 ||
                container.getBoundingClientRect().height > 20),
          );
        } else {
          const doc = bannerFrameRef.current?.contentDocument;
          filled = Boolean(
            doc?.body?.querySelector('iframe, img, a, ins, div'),
          );
        }
      } catch {
        filled = true; // Cannot inspect — leave the slot alone.
      }
      if (!filled) setCollapsed(true);
    }, AD_COLLAPSE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [nearViewport, collapsed, variant, bannerUnit]);

  if (!granted || collapsed) return null;

  const reservedHeight =
    variant === 'native'
      ? 120
      : variant === 'banner300x250'
        ? 250
        : bannerUnit
          ? bannerUnit.height
          : 90;

  return (
    <div
      ref={wrapperRef}
      data-ad-slot={variant}
      className={`print-hidden mx-auto w-full max-w-full text-center ${className}`}
      aria-label="Advertisement"
    >
      <div className="pb-1 text-[10px] font-medium uppercase tracking-widest text-[#a09d94]">
        Advertisement
      </div>
      <div
        className="flex items-start justify-center overflow-hidden"
        style={{ minHeight: reservedHeight }}
      >
        {variant === 'native' ? (
          <div ref={nativeHostRef} className="w-full max-w-[760px]">
            {nearViewport && <div id={ADSTERRA_UNITS.native.containerId} />}
          </div>
        ) : bannerUnit ? (
          <iframe
            ref={bannerFrameRef}
            title="Advertisement"
            width={bannerUnit.width}
            height={bannerUnit.height}
            srcDoc={bannerSrcDoc(bannerUnit)}
            scrolling="no"
            style={{ border: 0, maxWidth: '100%' }}
          />
        ) : null}
      </div>
    </div>
  );
}
