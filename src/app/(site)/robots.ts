import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/seo/metadata';

export const dynamic = 'force-static';

/**
 * AI crawlers are explicitly ALLOWED (decision 2026-12-10): the site wants
 * to be citable by AI search/assistants, which already send meaningful
 * traffic. There are no GPTBot/CCBot/anthropic-ai/ClaudeBot/Bytespider
 * blocks — do not add any without a new decision.
 */
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'Claude-Web',
  'CCBot',
  'Google-Extended',
  'PerplexityBot',
  'Perplexity-User',
  'Bytespider',
  'Applebot-Extended',
  'cohere-ai',
  'Meta-ExternalAgent',
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.domain;
  // No API/admin routes exist in the static export; these disallows are
  // defensive. `/*?` keeps share-state query-string variants of tool pages
  // out of the index (canonicals are the query-free trailing-slash URLs).
  const disallow = ['/api/', '/admin/', '/private/', '/*?'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow,
      },
      {
        userAgent: ['Googlebot', 'Bingbot'],
        allow: '/',
        disallow,
      },
      {
        userAgent: AI_CRAWLERS,
        allow: '/',
        disallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
