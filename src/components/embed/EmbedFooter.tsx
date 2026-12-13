import React from 'react';
import { EMBED_TOOLS, type EmbedToolSlug } from '@/lib/embed';

/** Small attribution footer inside the embed (opens the full tool page). */
export function EmbedFooter({ slug }: { slug: EmbedToolSlug }) {
  const tool = EMBED_TOOLS[slug];
  return (
    <footer className="flex items-center justify-between gap-3 border-t border-stone-100 px-3 py-2 text-[11px] text-stone-500">
      <span>No sign-up · no ads · no tracking</span>
      <a
        href={tool.toolUrl}
        target="_top"
        className="font-semibold text-[#2a6e4e] hover:underline"
      >
        Free map tool by GeoMap Suite
      </a>
    </footer>
  );
}
