import { ToolRegistryItem } from '../tools/registry';
import { SITE_CONFIG, buildCanonicalUrl } from './metadata';

/**
 * The site is published by the GeoMap Suite Team (see /editorial-policy/).
 * Schema author/creator/reviewer is always the Organization, never a
 * named individual.
 */
export function organizationJsonLd() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_CONFIG.domain}/#organization`,
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.domain,
    areaServed: { '@type': 'Country', name: 'United States' },
  };
}

/**
 * WebSite & Organization JSON-LD Schema.
 * Rendered once from the root layout; do not duplicate per page.
 */
export function generateSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...organizationJsonLd(),
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_CONFIG.domain}/apple-touch-icon.png`,
          creator: {
            '@type': 'Organization',
            name: SITE_CONFIG.name,
            url: SITE_CONFIG.domain,
          },
          copyrightNotice: `${SITE_CONFIG.name} logo`,
        },
        sameAs: [],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_CONFIG.domain}/#website`,
        url: SITE_CONFIG.domain,
        name: SITE_CONFIG.name,
        description: SITE_CONFIG.description,
        inLanguage: 'en-US',
        publisher: {
          '@id': `${SITE_CONFIG.domain}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_CONFIG.domain}/tools/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

/**
 * WebApplication JSON-LD Schema for tool pages.
 */
export function generateToolJsonLd(tool: ToolRegistryItem) {
  const url = buildCanonicalUrl(`/tools/${tool.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    url,
    applicationCategory: 'GeographicApplication',
    operatingSystem: 'All',
    isAccessibleForFree: true,
    inLanguage: 'en-US',
    areaServed: { '@type': 'Country', name: 'United States' },
    description: tool.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    browserRequirements: 'Requires JavaScript. HTML5 Canvas / WebGL capable modern browser.',
    // Machine-readable freshness, matching the visible "Last Reviewed"
    // date source (registry updatedAt; coordinator keeps it honest).
    ...(tool.updatedAt ? { dateModified: tool.updatedAt } : {}),
    author: organizationJsonLd(),
    creator: organizationJsonLd(),
    publisher: organizationJsonLd(),
  };
}

function normalizeBreadcrumbUrl(url: string): string {
  if (url.startsWith('/')) return buildCanonicalUrl(url);
  if (url.startsWith(SITE_CONFIG.domain)) {
    const [base, query] = url.split('?');
    const withSlash = base.endsWith('/') ? base : `${base}/`;
    return query ? `${withSlash}?${query}` : withSlash;
  }
  return url;
}

/**
 * BreadcrumbList JSON-LD Schema. Item URLs are normalized to the
 * canonical trailing-slash form.
 */
export function generateBreadcrumbJsonLd(crumbs: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: normalizeBreadcrumbUrl(crumb.url),
    })),
  };
}

export interface FaqJsonLdOptions {
  /**
   * Opt-in only: set true ONLY when the FAQs are genuinely written for
   * this specific page (not shared/template-generated across a page
   * type). Defaults to false, in which case no FAQPage schema is
   * emitted (returns null — callers must not render a script tag).
   */
  pageSpecific?: boolean;
}

/**
 * FAQPage JSON-LD Schema — opt-in per page, off by default.
 * Templated FAQs (blank maps, states, glossary, generated tool FAQs)
 * must not emit FAQPage schema.
 */
/**
 * Template FAQ questions injected by the tool content registry's
 * minimum-FAQ enforcement (and its generic fallback content). These
 * are rendered on the page but are not page-specific, so they must
 * not be emitted as FAQPage schema (Dec 10 anti-template-spam rule).
 */
const TEMPLATE_FAQ_QUESTION_PATTERNS: RegExp[] = [
  /^how do i use the .+ online\?$/i,
  /^how accurate are the results calculated by the .+\?$/i,
  /^can i export or download data from the .+\?$/i,
  /^is the .+ free for commercial and professional use\?$/i,
  /^is the .+ completely free to use\?$/i,
  /^does geomap suite (?:store or log|save or track) my (?:location|personal location) data\?$/i,
  /^what coordinate datum and precision does the .+ use\?$/i,
  /^can i export or download data calculated by the .+\?$/i,
];

/**
 * Select the genuinely page-specific FAQs from a rendered FAQ list,
 * dropping registry-injected template questions. The returned Q&A are
 * exact copies of the rendered items, in rendered order.
 */
export function selectPageSpecificFaqs(
  faqs: { question: string; answer: string }[],
  toolName?: string
): { question: string; answer: string }[] {
  // The generic fallback content's lead FAQ is exactly this question.
  const fallbackLead = toolName
    ? `what is the ${toolName.toLowerCase()}?`
    : null;
  return faqs.filter((f) => {
    const question = f.question.trim();
    if (!question || !f.answer.trim()) return false;
    if (fallbackLead && question.toLowerCase() === fallbackLead) return false;
    return !TEMPLATE_FAQ_QUESTION_PATTERNS.some((pattern) =>
      pattern.test(question)
    );
  });
}

export function generateFaqJsonLd(
  faqs: { question: string; answer: string }[],
  options: FaqJsonLdOptions = {}
) {
  if (!options.pageSpecific || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'en-US',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

/**
 * HowTo JSON-LD Schema for step-by-step tool instructions.
 * Only call with steps genuinely specific to the page.
 */
export function generateHowToJsonLd(name: string, description: string, steps: { title: string; description: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    inLanguage: 'en-US',
    name: `How to use ${name}`,
    description,
    step: steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.title,
      text: s.description,
    })),
  };
}

export const CC0_LICENSE_URL = 'https://creativecommons.org/publicdomain/zero/1.0/';

export interface BlankMapImageJsonLdInput {
  /** e.g. "Blank Map of France" */
  name: string;
  description: string;
  /** Canonical page path, e.g. "/maps/blank/france/" */
  pagePath: string;
  /** Absolute or root-relative URL of the map image file (SVG/PNG). */
  imageUrl: string;
  encodingFormat?: string;
}

/**
 * ImageObject JSON-LD for a downloadable blank map, with the CC0
 * license the maps are actually released under.
 */
export function generateBlankMapImageJsonLd(input: BlankMapImageJsonLdInput) {
  const imageUrl = input.imageUrl.startsWith('/')
    ? `${SITE_CONFIG.domain}${input.imageUrl}`
    : input.imageUrl;
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    inLanguage: 'en-US',
    name: input.name,
    description: input.description,
    contentUrl: imageUrl,
    url: buildCanonicalUrl(input.pagePath),
    ...(input.encodingFormat ? { encodingFormat: input.encodingFormat } : {}),
    license: CC0_LICENSE_URL,
    acquireLicensePage: buildCanonicalUrl('/data-sources/'),
    creditText: SITE_CONFIG.name,
    creator: organizationJsonLd(),
    copyrightNotice: `Released under CC0 1.0 by ${SITE_CONFIG.name}; no attribution required.`,
  };
}

export interface DatasetJsonLdInput {
  name: string;
  description: string;
  /** Canonical page path for the dataset landing page. */
  pagePath: string;
  license?: string;
  distribution?: { contentUrl: string; encodingFormat: string }[];
  keywords?: string[];
}

/**
 * Dataset JSON-LD for downloadable data (blank-map files, county/state
 * reference data). Only use where a real downloadable dataset exists.
 */
export function generateDatasetJsonLd(input: DatasetJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: input.name,
    description: input.description,
    url: buildCanonicalUrl(input.pagePath),
    license: input.license ?? CC0_LICENSE_URL,
    isAccessibleForFree: true,
    creator: organizationJsonLd(),
    publisher: organizationJsonLd(),
    ...(input.keywords?.length ? { keywords: input.keywords.join(', ') } : {}),
    ...(input.distribution?.length
      ? {
          distribution: input.distribution.map((d) => ({
            '@type': 'DataDownload',
            contentUrl: d.contentUrl.startsWith('/')
              ? `${SITE_CONFIG.domain}${d.contentUrl}`
              : d.contentUrl,
            encodingFormat: d.encodingFormat,
          })),
        }
      : {}),
  };
}

export interface ArticleJsonLdInput {
  headline: string;
  description: string;
  /** Canonical page path, e.g. "/blog/some-post/" */
  pagePath: string;
  datePublished: string;
  dateModified: string;
  imageUrl?: string;
}

/**
 * Article/BlogPosting JSON-LD with the Organization as author
 * (no named-individual Person schema).
 */
export function generateArticleJsonLd(input: ArticleJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': buildCanonicalUrl(input.pagePath),
    },
    headline: input.headline,
    description: input.description,
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: organizationJsonLd(),
    publisher: organizationJsonLd(),
  };
}
