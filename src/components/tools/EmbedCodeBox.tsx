'use client';

import React, { useEffect, useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import {
  buildEmbedCode,
  EMBED_SIZES,
  EMBED_TOOLS,
  type EmbedSizeId,
  type EmbedToolSlug,
} from '@/lib/embed';

/**
 * "Embed this map" copy-code box shown on embeddable tool pages.
 * Reads whitelisted state params from the current URL so a configured
 * map (share link / radius / variant) carries into the snippet.
 */
export function EmbedCodeBox({
  slug,
  note,
}: {
  slug: EmbedToolSlug;
  note?: string;
}) {
  const [size, setSize] = useState<EmbedSizeId>('responsive');
  const [params, setParams] = useState<URLSearchParams | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setParams(new URLSearchParams(window.location.search));
  }, []);

  const refreshParams = () => {
    const current = new URLSearchParams(window.location.search);
    setParams(current);
    return current;
  };

  const code = buildEmbedCode(slug, size, params);

  const copy = async () => {
    const fresh = buildEmbedCode(slug, size, refreshParams());
    try {
      await navigator.clipboard.writeText(fresh);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Textarea below stays selectable for manual copying.
    }
  };

  return (
    <section
      aria-label="Embed this map"
      className="rounded-2xl border border-[#e8e6e1] bg-white p-5 sm:p-6 shadow-xs space-y-3"
    >
      <h2 className="flex items-center gap-2 text-base font-serif font-semibold text-[#1a1a18]">
        <Code2 className="h-4 w-4 text-[#2a6e4e]" aria-hidden />
        Embed this map on your site
      </h2>
      <p className="text-xs sm:text-sm text-[#54524b] leading-relaxed">
        Free for blogs, classrooms and school sites — no sign-up, no API key, and the embed
        loads no ads, cookies or trackers. Paste this code into your page; please keep the
        attribution link under the map.
        {note ? ` ${note}` : ''}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={`embed-size-${slug}`} className="text-xs font-semibold text-stone-700">
          Size
        </label>
        <select
          id={`embed-size-${slug}`}
          value={size}
          onChange={(e) => {
            setSize(e.target.value as EmbedSizeId);
            refreshParams();
          }}
          className="rounded-xl border border-stone-200 bg-white px-2 py-1.5 text-xs text-stone-900 focus:border-[#2a6e4e] focus:outline-none"
        >
          {(Object.keys(EMBED_SIZES) as EmbedSizeId[]).map((id) => (
            <option key={id} value={id}>
              {EMBED_SIZES[id].label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a6e4e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#23583e] cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Code Copied' : 'Copy Embed Code'}
        </button>
        <a
          href={EMBED_TOOLS[slug].embedPath}
          target="_blank"
          rel="noopener"
          className="text-xs font-semibold text-[#2a6e4e] hover:underline"
        >
          Preview embed
        </a>
      </div>
      <textarea
        readOnly
        value={code}
        rows={3}
        aria-label="Embed code"
        onFocus={(e) => e.target.select()}
        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 font-mono text-[11px] leading-relaxed text-stone-800 focus:border-[#2a6e4e] focus:outline-none"
      />
    </section>
  );
}
