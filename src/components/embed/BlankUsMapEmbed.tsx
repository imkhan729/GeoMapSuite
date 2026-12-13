'use client';

import React, { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  BLANK_US_VARIANTS,
  parseBlankUsVariant,
  type BlankUsVariant,
} from '@/lib/embed';

/** Blank US map preview + print for the embed iframe (?variant=blank|labeled|colored). */
export function BlankUsMapEmbed() {
  const [variant, setVariant] = useState<BlankUsVariant>('blank');

  useEffect(() => {
    setVariant(parseBlankUsVariant(new URLSearchParams(window.location.search)));
  }, []);

  const selectVariant = (next: BlankUsVariant) => {
    setVariant(next);
    const params = new URLSearchParams(window.location.search);
    params.set('variant', next);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  };

  const current = BLANK_US_VARIANTS[variant];

  return (
    <div className="space-y-2 p-3">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <h1 className="text-base font-extrabold text-stone-900">Blank US Map</h1>
        <span className="ml-auto flex flex-wrap items-center gap-1.5">
          {(Object.keys(BLANK_US_VARIANTS) as BlankUsVariant[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => selectVariant(id)}
              aria-pressed={variant === id}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                variant === id
                  ? 'border-[#2a6e4e] bg-[#f4f7f4] text-stone-900'
                  : 'border-stone-200 text-stone-600 hover:border-[#2a6e4e]'
              }`}
            >
              {BLANK_US_VARIANTS[id].label}
            </button>
          ))}
          <a
            href={current.src}
            download
            className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:border-[#2a6e4e]"
          >
            <Download className="h-3 w-3" /> SVG
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-full bg-[#2a6e4e] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#23583e] cursor-pointer"
          >
            <Printer className="h-3 w-3" /> Print
          </button>
        </span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={current.src}
        alt={`Blank map of the United States with all 50 states and Washington, DC outlined (${current.label.toLowerCase()} version), Alaska and Hawaii shown as insets`}
        className="h-auto w-full"
      />
      <p className="text-[11px] text-stone-500 print:hidden">
        All 50 states + Washington, DC. Alaska and Hawaii are insets, not to scale. Map artwork
        is public domain (CC0).
      </p>
    </div>
  );
}
