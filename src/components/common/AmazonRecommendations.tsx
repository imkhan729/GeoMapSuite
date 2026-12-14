import React from 'react';
import { AMAZON_TRACKING_ID, amazonCategoriesFor, amazonSearchUrl } from '@/lib/amazon';

interface AmazonRecommendationsProps {
  /** Which page family this block sits on; selects relevant categories. */
  context?: 'us' | 'world' | 'general';
  heading?: string;
}

/**
 * Amazon Associates recommendation block.
 *
 * Renders NOTHING while AMAZON_TRACKING_ID is empty (see src/lib/amazon.ts),
 * so it is safe to place on pages before the Associates account exists.
 * When an ID is set, links carry rel="sponsored nofollow noopener" and the
 * required Associates disclosure is shown above the links.
 */
export function AmazonRecommendations({
  context = 'general',
  heading = 'Maps and geography gear',
}: AmazonRecommendationsProps) {
  if (!AMAZON_TRACKING_ID) {
    return null;
  }

  const categories = amazonCategoriesFor(context);
  if (categories.length === 0) {
    return null;
  }

  return (
    <section aria-label={heading} className="print-hidden space-y-3 rounded-2xl border border-dashed border-[#d8cfc0] bg-[#fbf8f1] p-5 sm:p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a8b6f]">Affiliate picks</p>
      <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">{heading}</h2>
      <p className="text-xs text-[#6b6860]">
        As an Amazon Associate, GeoMap Suite earns from qualifying purchases.
      </p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {categories.map((category) => (
          <li key={category.id}>
            <a
              href={amazonSearchUrl(category.searchQuery)}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="block min-h-11 rounded-lg border border-[#e6ddcb] bg-white p-4 transition-colors hover:border-[#2a6e4e]"
            >
              <span className="block text-sm font-semibold text-[#1a1a18]">{category.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-[#5c5a55]">{category.blurb}</span>
              <span className="mt-2 block text-xs font-semibold text-[#2a6e4e]">See options on Amazon</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
