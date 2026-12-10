/**
 * Amazon Associates configuration.
 *
 * AMAZON_TRACKING_ID is the site's Associates tracking ID
 * (created/confirmed by the site owner, 2026-12-10).
 * Emptying it disables the recommendation blocks entirely:
 * AmazonRecommendations then renders nothing and no Amazon
 * links are emitted anywhere.
 *
 * Product entries are generic category searches, not specific listings:
 * no ASINs, prices, or ratings are hard-coded, so nothing here can go
 * stale or misstate a product. The tracking tag is appended only when
 * an ID is configured.
 */
export const AMAZON_TRACKING_ID = 'geomapsuite-20';

export interface AmazonProductCategory {
  id: string;
  title: string;
  blurb: string;
  /** Search phrase sent to amazon.com/s?k=... */
  searchQuery: string;
  /** Which pages this category fits: 'us' | 'world' | 'general' */
  contexts: Array<'us' | 'world' | 'general'>;
}

export const AMAZON_PRODUCT_CATEGORIES: AmazonProductCategory[] = [
  {
    id: 'laminated-us-wall-map',
    title: 'Laminated US Wall Maps',
    blurb: 'Large-format United States wall maps with state borders and capitals for classrooms and offices.',
    searchQuery: 'laminated united states wall map',
    contexts: ['us', 'general'],
  },
  {
    id: 'laminated-world-wall-map',
    title: 'Laminated World Wall Maps',
    blurb: 'Large-format world wall maps showing country borders for classrooms, offices, and travel planning.',
    searchQuery: 'laminated world wall map',
    contexts: ['world', 'general'],
  },
  {
    id: 'dry-erase-map',
    title: 'Dry-Erase Maps',
    blurb: 'Reusable write-on/wipe-off maps for labeling practice, territory planning, and quiz prep.',
    searchQuery: 'dry erase map',
    contexts: ['us', 'world', 'general'],
  },
  {
    id: 'geography-puzzle',
    title: 'Geography Puzzles',
    blurb: 'US states and world map jigsaw puzzles for hands-on geography learning at home or in class.',
    searchQuery: 'geography map puzzle',
    contexts: ['us', 'world', 'general'],
  },
  {
    id: 'globe',
    title: 'Desktop Globes',
    blurb: 'Physical and political desktop globes for reference, gifts, and classroom display.',
    searchQuery: 'desktop globe',
    contexts: ['world', 'general'],
  },
];

/** Builds an Amazon search URL, adding the Associates tag only when configured. */
export function amazonSearchUrl(searchQuery: string): string {
  const params = new URLSearchParams({ k: searchQuery });
  if (AMAZON_TRACKING_ID) {
    params.set('tag', AMAZON_TRACKING_ID);
  }
  return `https://www.amazon.com/s?${params.toString()}`;
}

export function amazonCategoriesFor(context: 'us' | 'world' | 'general'): AmazonProductCategory[] {
  return AMAZON_PRODUCT_CATEGORIES.filter((c) => c.contexts.includes(context));
}
