import type { MetadataRoute } from 'next';
import { getAllTools } from '@/lib/tools/registry';
import { SITE_CONFIG } from '@/lib/seo/metadata';
import { getToolContent } from '@/data/tools/content-registry';
import { getAllGuides } from '@/data/guides/guides-registry';
import { getAllGlossaryTerms } from '@/data/glossary/glossary-registry';
import { getAllBlankMaps } from '@/data/maps/blank-maps-registry';
import { getAllStates } from '@/data/states/states-registry';
import { getAllBlogPosts } from '@/data/blog/posts';
import { GEOGRAPHY_LINES } from '@/data/tools/geography-lines';

export const dynamic = 'force-static';

/**
 * Bump this date whenever a sitewide/content batch ships. It is the
 * lastModified for sections whose data carries no per-item date
 * (hubs, blank maps, states/counties, glossary, learn, geography, trust).
 * Sections with real per-item dates (tools, guides, blog) use those instead.
 * Do NOT freeze this at the launch date — stale lastmod teaches Google to
 * ignore the field.
 */
export const SITE_LAST_UPDATED = new Date('2026-12-10T00:00:00Z');

/**
 * Learn pillar slugs. The source of truth is the PILLARS record inside
 * src/app/learn/[slug]/page.tsx, which is not exported, so the slugs are
 * mirrored here. COORDINATOR: if a learn pillar is added/renamed, update
 * this list too (or export PILLARS and import it here).
 */
const LEARN_SLUGS = [
  'map-measurement',
  'coordinates-and-geodesy',
  'gis-file-formats',
  'kml-vs-kmz',
  'how-to-open-kml-file',
  'kml-to-google-earth',
  'kml-coordinate-order',
  'kml-vs-geojson',
  'kml-to-csv-guide',
  'kml-to-gpx-guide',
  'kml-to-shapefile-guide',
  'location-and-boundaries',
  'elevation-time-and-astronomy',
] as const;

/**
 * COORDINATOR — NEW PAGES FROM PARALLEL WORKSTREAMS (single place to edit).
 * These 8 URLs are planned routes being added alongside this sitemap change:
 * 2 blank-map worksheet pages + 6 map-radius preset pages. Verify each one
 * exists in the integrated build before deploy; delete any entry whose page
 * did not ship (a sitemap must never list a 404), and fix the slug here if
 * the shipped route differs.
 */
const NEW_PAGE_PATHS = [
  '/maps/blank/united-states/worksheet/',
  '/maps/blank/world/worksheet/',
  '/tools/5-mile-radius-map/',
  '/tools/10-mile-radius-map/',
  '/tools/25-mile-radius-map/',
  '/tools/50-mile-radius-map/',
  '/tools/100-mile-radius-map/',
  '/tools/km-radius-map/',
] as const;

function validDate(value: string | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.domain;
  const updated = SITE_LAST_UPDATED;

  const entry = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
    lastModified: Date = updated,
  ): MetadataRoute.Sitemap[number] => ({
    url: `${baseUrl}${path}`,
    lastModified,
    changeFrequency,
    priority,
  });

  // Root, hubs, and trust/legal pages (all canonical, trailing slash).
  const staticRoutes: MetadataRoute.Sitemap = [
    entry('/', 1.0, 'weekly'),
    entry('/tools/', 0.9, 'weekly'),
    entry('/maps/blank/', 0.9, 'weekly'),
    entry('/learn/', 0.9, 'weekly'),
    entry('/blog/', 0.85, 'weekly'),
    entry('/states/', 0.8, 'weekly'),
    entry('/guides/', 0.8, 'weekly'),
    entry('/glossary/', 0.7, 'monthly'),
    entry('/about/', 0.5, 'monthly'),
    entry('/contact/', 0.5, 'monthly'),
    entry('/methodology/', 0.6, 'monthly'),
    entry('/data-sources/', 0.6, 'monthly'),
    entry('/editorial-policy/', 0.5, 'monthly'),
    entry('/corrections/', 0.5, 'monthly'),
    entry('/privacy/', 0.4, 'monthly'),
    entry('/terms/', 0.4, 'monthly'),
  ];

  // Tools: same filter as generateStaticParams in src/app/tools/[slug],
  // plus indexable, so the sitemap matches the built canonical tool pages.
  const toolRoutes: MetadataRoute.Sitemap = getAllTools()
    .filter((tool) => tool.indexable && getToolContent(tool.slug) !== null)
    .map((tool) => {
      const content = getToolContent(tool.slug);
      const dates = [validDate(content?.reviewedAt), validDate(tool.updatedAt)].filter(
        (d): d is Date => d !== null,
      );
      const lastModified = dates.length
        ? new Date(Math.max(...dates.map((d) => d.getTime())))
        : updated;
      return entry(
        `/tools/${tool.slug}/`,
        tool.badge === 'Popular' || tool.badge === 'Core' ? 0.9 : 0.8,
        'weekly',
        lastModified,
      );
    });

  const mapRoutes: MetadataRoute.Sitemap = getAllBlankMaps().map((map) =>
    entry(`/maps/blank/${map.slug}/`, map.featured ? 0.85 : 0.75, 'weekly'),
  );

  // All states AND their county-directory subroutes (both are built,
  // canonical, internally linked pages — previously only 11 states listed).
  const stateRoutes: MetadataRoute.Sitemap = getAllStates().flatMap((state) => [
    entry(`/states/${state.slug}/`, 0.7, 'monthly'),
    entry(`/states/${state.slug}/counties/`, 0.65, 'monthly'),
  ]);

  const geographyRoutes: MetadataRoute.Sitemap = Object.keys(GEOGRAPHY_LINES).map(
    (slug) => entry(`/geography/${slug}/`, 0.7, 'monthly'),
  );

  const learnRoutes: MetadataRoute.Sitemap = LEARN_SLUGS.map((slug) =>
    entry(`/learn/${slug}/`, 0.85, 'monthly'),
  );

  const guideRoutes: MetadataRoute.Sitemap = getAllGuides().map((guide) =>
    entry(`/guides/${guide.slug}/`, 0.75, 'monthly', validDate(guide.publishDate) ?? updated),
  );

  const glossaryRoutes: MetadataRoute.Sitemap = getAllGlossaryTerms().map((term) =>
    entry(`/glossary/${term.slug}/`, 0.7, 'monthly'),
  );

  const blogRoutes: MetadataRoute.Sitemap = getAllBlogPosts().map((post) =>
    entry(
      `/blog/${post.slug}/`,
      0.8,
      'weekly',
      validDate(post.updatedAt || post.publishedAt) ?? updated,
    ),
  );

  const newPageRoutes: MetadataRoute.Sitemap = NEW_PAGE_PATHS.map((path) =>
    entry(path, 0.8, 'weekly'),
  );

  const all = [
    ...staticRoutes,
    ...toolRoutes,
    ...mapRoutes,
    ...stateRoutes,
    ...geographyRoutes,
    ...learnRoutes,
    ...guideRoutes,
    ...glossaryRoutes,
    ...blogRoutes,
    ...newPageRoutes,
  ];

  // Dedupe by URL (first entry wins) so overlapping registries can never
  // emit the same canonical twice.
  const seen = new Set<string>();
  return all.filter((route) => {
    if (seen.has(route.url)) return false;
    seen.add(route.url);
    return true;
  });
}
