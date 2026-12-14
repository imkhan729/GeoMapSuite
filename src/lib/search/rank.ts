export interface SearchItem {
  kind: 'tool' | 'map' | 'page';
  title: string;
  subtitle: string;
  href: string;
  keywords: string[];
  badge?: string;
}

function normalize(text: string): string {
  return text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Scores items against every word in the query (all words must match
 * somewhere). Title matches outrank keyword matches, which outrank
 * description matches; prefix matches get a bonus. With an empty query,
 * tools come first in their original (curated) order.
 */
export function rankSearchItems(items: SearchItem[], query: string, limit = 12): SearchItem[] {
  const words = normalize(query).split(' ').filter(Boolean);
  if (words.length === 0) return items.filter((i) => i.kind === 'tool').slice(0, 8);

  const scored: { item: SearchItem; score: number; order: number }[] = [];
  items.forEach((item, order) => {
    const title = normalize(item.title);
    const keywords = normalize(item.keywords.join(' '));
    const subtitle = normalize(item.subtitle);
    let score = 0;
    for (const word of words) {
      let best = 0;
      if (title.startsWith(word)) best = 12;
      else if (new RegExp(`\\b${word}`).test(title)) best = 9;
      else if (title.includes(word)) best = 6;
      else if (new RegExp(`\\b${word}`).test(keywords)) best = 5;
      else if (keywords.includes(word)) best = 3;
      else if (subtitle.includes(word)) best = 1;
      if (best === 0) return; // every word must match
      score += best;
    }
    if (item.kind === 'tool') score += 0.5;
    scored.push({ item, score, order });
  });

  return scored
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((s) => s.item);
}
