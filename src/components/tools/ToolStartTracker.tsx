'use client';

import { useEffect, useRef } from 'react';
import { trackToolStart } from '@/lib/analytics';

/**
 * Fires tool_start once when a tool page mounts. Rendered by the tool page
 * template so every tool is covered centrally without editing each tool
 * view. Slug only; consent-gated via gtag Consent Mode (see analytics.ts).
 */
export function ToolStartTracker({ toolSlug }: { toolSlug: string }) {
  const firedFor = useRef<string | null>(null);

  useEffect(() => {
    if (firedFor.current === toolSlug) return;
    firedFor.current = toolSlug;
    trackToolStart(toolSlug);
  }, [toolSlug]);

  return null;
}
