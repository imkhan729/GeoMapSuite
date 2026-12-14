import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Sparkles, ShieldCheck, CheckCircle2, Globe2 } from 'lucide-react';
import { getAllTools, getToolBySlug, ToolRegistryItem } from '@/lib/tools/registry';
import { generateToolMetadata, buildCanonicalUrl, SITE_CONFIG, TOOL_H1_OVERRIDES } from '@/lib/seo/metadata';
import { generateToolJsonLd, generateBreadcrumbJsonLd, generateHowToJsonLd, generateFaqJsonLd, selectPageSpecificFaqs } from '@/lib/seo/jsonld';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { WorkedExample } from '@/components/tools/WorkedExample';
import { MethodologySection } from '@/components/tools/MethodologySection';
import { FaqSection } from '@/components/tools/FaqSection';
import { AdSlot } from '@/components/common/AdSlot';
import { RelatedTools } from '@/components/tools/RelatedTools';
import { RelatedGuides } from '@/components/tools/RelatedGuides';
import { EmbedCodeBox } from '@/components/tools/EmbedCodeBox';
import { ToolStartTracker } from '@/components/tools/ToolStartTracker';
import { getRelatedGuides } from '@/data/guides/related-guides';
import { getToolContent, ALIAS_MAP } from '@/data/tools/content-registry';
import { KmlToolsHubView } from '@/features/tools/gis/KmlToolsHubView';
import { ToolViewLoader } from '@/features/tools/ToolViewLoader';
import { resolveToolView } from '@/features/tools/tool-view-resolver';


export async function generateStaticParams() {
  return getAllTools()
    .filter((t) => getToolContent(t.slug) !== null)
    .map((t) => ({ slug: t.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const canonicalSlug = ALIAS_MAP[slug] || slug;
  const tool = getToolBySlug(canonicalSlug);
  const content = getToolContent(canonicalSlug);
  if (!tool || !content) return {};
  return generateToolMetadata(tool);
}

export default async function ToolPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const canonicalSlug = ALIAS_MAP[slug] || slug;
  const tool = getToolBySlug(canonicalSlug);
  const content = getToolContent(canonicalSlug);

  if (!tool || !content) {
    notFound();
  }

  // Schema generation
  const toolSchema = generateToolJsonLd(tool);
  const breadcrumbSchema = generateBreadcrumbJsonLd([
    { name: 'All Tools', url: buildCanonicalUrl('/tools') },
    { name: tool.name, url: buildCanonicalUrl(`/tools/${tool.slug}`) },
  ]);
  // FAQPage schema for the genuinely page-specific FAQs rendered in
  // the FAQ section below; registry-injected template questions are
  // rendered but excluded from schema (see selectPageSpecificFaqs).
  const faqSchema = generateFaqJsonLd(
    selectPageSpecificFaqs(content.faqs, tool.name),
    { pageSpecific: true }
  );

  return (
    <>
      <ToolStartTracker toolSlug={tool.slug} />
      {/* Structured Data Scripts */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      {content.howTo && content.howTo.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              generateHowToJsonLd(tool.name, content.directAnswer, content.howTo)
            ),
          }}
        />
      )}

    <div className="mx-auto max-w-7xl space-y-10 px-4 py-5 sm:space-y-14 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'All Tools', href: '/tools/' },
          { label: tool.shortName },
        ]}
      />

      {/* Title block: compact so the tool itself is on the first screen on phones. */}
      <header className="space-y-3" id="overview">
        <h1 className="font-serif text-[28px] font-semibold leading-[1.15] tracking-tight text-navy-900 sm:text-4xl lg:text-[42px]">
          {TOOL_H1_OVERRIDES[tool.slug] ?? (tool.slug === 'equator' ? 'Interactive Equator Map at 0° Latitude' : tool.slug === 'tropic-of-cancer' ? 'Interactive Tropic of Cancer Map' : tool.slug === 'tropic-of-capricorn' ? 'Interactive Tropic of Capricorn Map' : tool.slug === 'arctic-circle' ? 'Interactive Arctic Circle Map' : tool.slug === 'antarctic-circle' ? 'Interactive Antarctic Circle Map at 66.56° S' : tool.name)}
        </h1>
        <p className="max-w-3xl text-[15px] leading-relaxed text-navy-600 sm:text-base">
          {tool.description}
        </p>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-navy-600" aria-label="Tool features">
          <li className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            Free, no sign-up
          </li>
          <li className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            Runs in your browser
          </li>
          <li className="hidden items-center gap-1.5 sm:inline-flex">
            <Globe2 className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            <span>{tool.slug === 'equator' ? 'Interactive 0° latitude reference' : ['tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? 'Interactive latitude-line map' : 'WGS84 Ellipsoidal Geodesics'}</span>
          </li>
        </ul>
      </header>

      {/* Interactive tool */}
      <section
        id="tool"
        aria-label={tool.name}
        className="-mx-4 border-y border-navy-200 bg-white px-3 py-4 shadow-card sm:mx-0 sm:rounded-3xl sm:border sm:p-6"
      >
        {renderToolComponent(tool.slug)}
      </section>

      {/* Direct answer (featured-snippet target), kept server-rendered. */}
      <section aria-labelledby="quick-answer-heading" className="card-accent shadow-card">
        <h2 id="quick-answer-heading" className="eyebrow mb-3">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Quick answer
        </h2>
        <p className="max-w-[75ch] text-base leading-[1.7] text-navy-800 sm:text-[17px]">{renderLinkedText(content.directAnswer)}</p>
      </section>

      {tool.slug === 'visited-states-map' && (
        <EmbedCodeBox
          slug="visited-states-map"
          note="Tip: paint your states, click Copy Share Link in the tool, then copy the embed code — your colored map carries into the embed."
        />
      )}
      {tool.slug === 'radius-circle' && (
        <EmbedCodeBox
          slug="radius-circle"
          note="The embed opens at the center and radius currently shown above."
        />
      )}

      <AdSlot variant="responsive" />

      {/* Fast In-Page Anchor Jump Bar */}
      <nav aria-label="On this page" className="no-scrollbar sticky top-16 z-30 -mx-4 overflow-x-auto border-y border-navy-200 bg-navy-50/90 px-4 py-2.5 backdrop-blur-md sm:mx-0 sm:rounded-xl sm:border sm:px-3">
        <div className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
          <span className="pr-1 text-navy-500">On this page:</span>
          <a href="#specs" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">Specifications</a>
          <a href="#howto" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">How to Use</a>
          {content.examples.length > 0 && (
            <a href="#examples" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">Worked Examples</a>
          )}
          <a href="#accuracy" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">{['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? 'Reference accuracy' : 'Accuracy Benchmark'}</a>
          {content.resultExplanation.length > 0 && (
            <a href="#results" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">Understanding Results</a>
          )}
          {content.useCases.length > 0 && (
            <a href="#usecases" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">Use Cases</a>
          )}
          <a href="#methodology" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">Formulas &amp; Datum</a>
          {content.faqs.length > 0 && (
            <a href="#faqs" className="rounded-full border border-navy-200 bg-white px-3.5 py-2 text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-600">FAQs</a>
          )}
        </div>
      </nav>

      {/* Specifications & Technical Reference Matrix */}
      <section id="specs" className="section-block">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="heading-2">
            {tool.slug === 'equator' ? 'Equator Map: Reference Details' : tool.slug === 'tropic-of-cancer' ? 'Tropic of Cancer Map: Reference Details' : tool.slug === 'tropic-of-capricorn' ? 'Tropic of Capricorn Map: Reference Details' : tool.slug === 'arctic-circle' ? 'Arctic Circle Map: Reference Details' : tool.slug === 'antarctic-circle' ? 'Antarctic Circle Map: Reference Details' : `${tool.shortName} Technical Specifications & Standards`}
          </h2>
          <span className="chip hidden sm:inline-flex">{['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? 'Geographic reference' : 'Reference ISO / OGC Standard'}</span>
        </div>
        {['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SpecCard label="Map reference latitude" value={tool.slug === 'equator' ? '0°' : tool.slug === 'tropic-of-capricorn' ? '23.4364° S (approx.)' : tool.slug === 'arctic-circle' ? '66.5636° N (approx.)' : tool.slug === 'antarctic-circle' ? '66.5636° S (approx.)' : '23.4364° N (approx.)'} detail={tool.slug === 'equator' ? 'The Equator is the zero-degree parallel.' : 'A documented static cartographic reference; the astronomical line varies.'} />
          <SpecCard label="Longitude range" value="180° W to 180° E" detail="Select a longitude with the input, slider, shortcuts, or map." />
          <SpecCard label={tool.slug === 'equator' ? 'Reference circumference' : 'WGS 84 parallel length'} value={tool.slug === 'equator' ? '≈ 40,075.017 km' : ['arctic-circle', 'antarctic-circle'].includes(tool.slug) ? '≈ 15,984.2 km' : '≈ 36,788.4 km'} detail={tool.slug === 'equator' ? 'WGS 84 ellipsoid value derived using C = 2πa.' : 'Ellipsoid parallel-length calculation, not a route distance.'} />
          <SpecCard label="Map and data" value="OpenStreetMap tiles" detail="Map tiles need an internet connection; attribution appears below the map." />
        </div>
        ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Geodetic Datum</span>
            <p className="font-display text-lg font-bold leading-snug text-navy-900">{content.methodology.datum.split(',')[0] || 'WGS84 (EPSG:4326)'}</p>
            <p className="text-sm leading-relaxed text-navy-500">Standard global ellipsoidal coordinate reference system</p>
          </div>
          <div className="card space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Mathematical Engine</span>
            <p className="font-display text-lg font-bold leading-snug text-navy-900">{content.methodology.formulaTitle.split(' ')[0]} Geodesics</p>
            <p className="text-sm leading-relaxed text-navy-500">{content.methodology.precision.split('(')[0] || 'Sub-millimeter accuracy'}</p>
          </div>
          <div className="card space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Vector &amp; Data Exports</span>
            <p className="font-display text-lg font-bold leading-snug text-navy-900">GeoJSON · KML · CSV · SVG</p>
            <p className="text-sm leading-relaxed text-navy-500">Compatible with QGIS, ArcGIS, Google Earth &amp; CAD</p>
          </div>
          <div className="card space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">Privacy &amp; Processing</span>
            <p className="font-display text-lg font-bold leading-snug text-brand-500">100% Client-Side</p>
            <p className="text-sm leading-relaxed text-navy-500">Calculations run in-browser. Zero coordinate logging.</p>
          </div>
        </div>
        )}
      </section>

      {/* Server-Rendered Usage Procedure */}
      <section id="howto" className="section-block">
        <div>
          <h2 className="heading-2">
            How to Use the {tool.name}
          </h2>
          <p className="body-copy mt-2">
            {['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? `Use this free ${tool.name} map to explore longitude, coordinates, and the reference latitude line.` : 'Follow this step-by-step procedure to execute precise spatial measurements and export results.'}
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {content.howTo.map((step, idx) => (
            <li key={idx} className="card flex items-start gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 font-display text-sm font-bold text-white shadow-sm">
                {idx + 1}
              </span>
              <div className="space-y-1">
                <h3 className="heading-3">{step.title}</h3>
                <p className="body-copy-sm">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Competitor Benchmark & Geodesic Accuracy Comparison Table */}
      {['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? (
      <section id="accuracy" className="section-block">
        <div className="eyebrow">
          <ShieldCheck className="h-4 w-4" />
          <span>{tool.slug === 'equator' ? 'Equator reference and map accuracy' : tool.slug === 'tropic-of-cancer' ? 'Tropic of Cancer reference and map accuracy' : tool.slug === 'tropic-of-capricorn' ? 'Tropic of Capricorn reference and map accuracy' : tool.slug === 'arctic-circle' ? 'Arctic Circle reference and map accuracy' : 'Antarctic Circle reference and map accuracy'}</span>
        </div>
        <h2 className="heading-2">{tool.slug === 'equator' ? 'A map reference for 0° latitude' : tool.slug === 'tropic-of-cancer' ? 'An approximate reference for the northern tropic' : tool.slug === 'tropic-of-capricorn' ? 'An approximate reference for the southern tropic' : tool.slug === 'arctic-circle' ? 'An approximate Arctic Circle reference' : 'An approximate Antarctic Circle reference'}</h2>
        <p className="body-copy">
          {tool.slug === 'equator' ? 'The Equator is the zero-degree parallel: every point on the line has latitude 0°. The circumference shown here is derived from the WGS 84 ellipsoid semi-major axis (a = 6,378,137 m) using C = 2πa, then rounded to 0.001 km.' : tool.slug === 'tropic-of-cancer' ? 'This map uses 23.4364° N as a fixed cartographic reference for the Tropic of Cancer. The astronomical tropic follows changes in Earth’s axial tilt, so this is not a date-specific solar calculation. Its WGS 84 parallel length is a model-derived reference, not a ground-route measurement.' : tool.slug === 'tropic-of-capricorn' ? 'This map uses 23.4364° S as a fixed cartographic reference for the Tropic of Capricorn. The astronomical tropic follows changes in Earth’s axial tilt, so this is not a date-specific solar calculation. Its WGS 84 parallel length is a model-derived reference, not a ground-route measurement.' : tool.slug === 'arctic-circle' ? 'This map uses 66.5636° N as a fixed cartographic reference for the Arctic Circle. Its astronomical latitude follows changes in Earth’s axial tilt, so this is not an epoch-specific polar-circle calculation. The WGS 84 parallel length is a model-derived reference, not a ground-route measurement.' : 'This map uses 66.5636° S as a fixed cartographic reference for the Antarctic Circle. Its astronomical latitude follows changes in Earth’s axial tilt, so this is not an epoch-specific polar-circle calculation. The WGS 84 parallel length is a model-derived reference, not a ground-route measurement. The Antarctic Treaty area begins farther north at 60° S and is not the circle shown here.'} The displayed line and basemap are for geographic reference, not surveying or legal boundary work.
        </p>
      </section>
      ) : (
      <section id="accuracy" className="section-block">
        <div>
          <div className="eyebrow mb-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Accuracy &amp; Benchmark Standard</span>
          </div>
          <h2 className="heading-2">
            Geodesic Precision vs. Competitor Mapping Approaches
          </h2>
          <p className="body-copy mt-2">
            Most legacy mapping utilities (such as CalcMaps and FreeMapTools) rely on planar Web Mercator projections
            or spherical approximations, causing significant mathematical distortion at higher latitudes.
            GeoMap Suite computes exact ellipsoidal geodesics on the WGS84 reference ellipsoid.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-navy-200/80 bg-white shadow-card">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-navy-200 bg-navy-100/60 text-xs uppercase tracking-wider text-navy-500">
                <th className="py-3 px-4">Calculation Model</th>
                <th className="py-3 px-4">Mathematical Basis</th>
                <th className="py-3 px-4">Distortion on WGS84</th>
                <th className="py-3 px-4">Standard Tools</th>
                <th className="py-3 px-4">Practical Application</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0eee8] text-[#54524b]">
              <tr>
                <td className="py-3 px-4 font-semibold text-[#1a1a18]">Planar (Web Mercator)</td>
                <td className="py-3 px-4 font-mono text-xs">Cartesian dx² + dy²</td>
                <td className="py-3 px-4 text-red-600 font-medium">10% to 200%+ error</td>
                <td className="py-3 px-4 text-[#737067]">CalcMaps / Simple map tools</td>
                <td className="py-3 px-4">Distorts drastically away from equator. Inaccurate for true distance.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#1a1a18]">Spherical Great-Circle</td>
                <td className="py-3 px-4 font-mono text-xs">Haversine (R = 6,371 km)</td>
                <td className="py-3 px-4 text-amber-700 font-medium">Up to 0.5% (~5 km/1,000 km)</td>
                <td className="py-3 px-4 text-[#737067]">Basic Google Maps wrappers</td>
                <td className="py-3 px-4">Ignores Earth&apos;s polar flattening. Reasonable for rough estimates.</td>
              </tr>
              <tr className="bg-[#f4f8f5] font-medium text-[#1a1a18]">
                <td className="py-3 px-4 font-bold text-[#235c41] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2a6e4e] shrink-0" />
                  <span>GeoMap Suite Ellipsoidal</span>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-[#235c41]">Karney Direct/Inverse WGS84</td>
                <td className="py-3 px-4 text-[#235c41] font-bold">&lt; 15 nanometers (&lt;0.0001%)</td>
                <td className="py-3 px-4 text-[#235c41]">GeoMap Suite</td>
                <td className="py-3 px-4 text-[#235c41]">Geodetic surveying, maritime, flight paths &amp; legal boundary analysis.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      )}

      {/* Worked Mathematical Examples */}
      {content.examples.length > 0 && (
        <section id="examples" className="section-block">
          <div className="section-head">
            <p className="eyebrow">Examples</p>
            <h2 className="heading-2">Worked {content.examples.length === 1 ? 'example' : 'examples'}</h2>
          </div>
          {content.examples.map((example, idx) => (
            <WorkedExample key={idx} {...example} />
          ))}
        </section>
      )}

      {/* Understanding Your Results & Practical Explanations */}
      {content.resultExplanation.length > 0 && (
        <section id="results" className="section-block">
          <h2 className="heading-2">
            Understanding Your Results &amp; Practical Interpretation
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {content.resultExplanation.map((block, idx) => (
              <div key={idx} className="card space-y-2">
                <h3 className="heading-3">{block.heading}</h3>
                <p className="body-copy-sm">{renderLinkedText(block.body)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Practical Use Cases */}
      {content.useCases.length > 0 && (
        <section id="usecases" className="section-block">
          <h2 className="heading-2">
            Practical Applications &amp; Real-World Use Cases
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.useCases.map((uc, idx) => (
              <div key={idx} className="card card-interactive space-y-2.5">
                <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">{uc.audience}</span>
                <h3 className="heading-3">{uc.title}</h3>
                <p className="body-copy-sm">{uc.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Technical Methodology & Sources */}
      <div id="methodology" className="scroll-mt-24">
        <MethodologySection {...content.methodology} />
      </div>

      {/* Troubleshooting Section */}
      {content.troubleshooting.length > 0 && (
        <section id="troubleshooting" className="section-block">
          <h2 className="heading-2">
            Troubleshooting &amp; Geographic Edge Cases
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {content.troubleshooting.map((qa, idx) => (
              <div key={idx} className="card-soft space-y-1.5">
                <h3 className="heading-3">{qa.question}</h3>
                <p className="body-copy-sm">{qa.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <AdSlot variant="native" />

      {/* FAQ Section */}
      {content.faqs.length > 0 && (
        <div id="faqs" className="scroll-mt-24">
          <FaqSection faqs={content.faqs} />
        </div>
      )}

      {/* Editorial Attribution & Review Metadata */}
      <div className="flex flex-col items-start justify-between gap-2 rounded-2xl bg-navy-100/70 px-5 py-4 text-sm text-navy-600 sm:flex-row sm:items-center">
        <span>Reviewed by: <strong className="text-[#1a1a18]">{content.reviewer.name}</strong> ({content.reviewer.role})</span>
        <span>Last Reviewed: {formatUsDate(content.reviewedAt)} • Revision {content.contentHash}</span>
      </div>

      {/* Related Guides Internal Links (central mapping: data/guides/related-guides) */}
      <div id="related-guides" className="scroll-mt-20">
        <RelatedGuides
          toolSlug={tool.slug}
          guides={getRelatedGuides(tool.slug).map((guide) => ({
            slug: guide.slug,
            title: guide.title,
            description: guide.description,
            category: guide.category,
            readTime: guide.readTime,
          }))}
        />
      </div>

      {/* Related Tools Internal Links */}
      <div id="related" className="scroll-mt-20">
        <RelatedTools toolSlugs={tool.relatedTools} />
      </div>
    </div>
    </>
  );
}


/** Render plain content text, turning internal /tools/... and /maps/... paths into links. */
/** Human-readable text for an internal path, e.g. /tools/radius-circle → "Radius Circle". */
function linkLabel(path: string): string {
  const [, section, slug] = path.split('/');
  if (section === 'tools') {
    const linked = getToolBySlug(ALIAS_MAP[slug] || slug);
    if (linked) return linked.shortName;
  }
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function renderLinkedText(text: string): React.ReactNode {
  const parts = text.split(/(\/(?:tools|maps|states)\/[a-z0-9-]+(?:\/[a-z0-9-]+)?\/?)/g);
  return parts.map((part, i) =>
    /^\/(?:tools|maps|states)\//.test(part) ? (
      <a key={i} href={part.endsWith('/') ? part : `${part}/`} className="text-link">
        {linkLabel(part)}
      </a>
    ) : (
      part
    )
  );
}

/** Display ISO dates in US format (MM/DD/YYYY). */
function formatUsDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[2]}/${m[3]}/${m[1]}` : iso;
}

function SpecCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="card space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-navy-500">{label}</span>
      <p className="font-display text-lg font-bold leading-snug text-navy-900">{value}</p>
      <p className="text-sm leading-relaxed text-navy-500">{detail}</p>
    </div>
  );
}


function renderToolComponent(slug: string) {
  const resolved = resolveToolView(slug);
  if (resolved.view === 'server:KmlToolsHubView') return <KmlToolsHubView />;
  return <ToolViewLoader view={resolved.view} props={resolved.props} />;
}
