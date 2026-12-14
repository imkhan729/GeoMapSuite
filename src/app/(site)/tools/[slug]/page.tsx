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

    <div className="mx-auto max-w-7xl space-y-8 px-4 py-5 sm:space-y-10 sm:px-6 sm:py-8 lg:px-8">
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
        className="-mx-4 border-y border-navy-200 bg-white px-3 py-4 shadow-xs sm:mx-0 sm:rounded-3xl sm:border sm:p-6"
      >
        {renderToolComponent(tool.slug)}
      </section>

      {/* Direct answer (featured-snippet target), kept server-rendered. */}
      <section aria-labelledby="quick-answer-heading" className="rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:p-6">
        <h2 id="quick-answer-heading" className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Quick answer
        </h2>
        <p className="text-[15px] leading-relaxed text-navy-900 sm:text-base">{renderLinkedText(content.directAnswer)}</p>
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
      <section id="specs" className="rounded-2xl border border-[#e8e6e1] bg-[#fcfbf9] p-6 sm:p-8 space-y-4 scroll-mt-20">
        <div className="flex items-center justify-between border-b border-[#e8e6e1] pb-3">
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1a1a18]">
            {tool.slug === 'equator' ? 'Equator Map: Reference Details' : tool.slug === 'tropic-of-cancer' ? 'Tropic of Cancer Map: Reference Details' : tool.slug === 'tropic-of-capricorn' ? 'Tropic of Capricorn Map: Reference Details' : tool.slug === 'arctic-circle' ? 'Arctic Circle Map: Reference Details' : tool.slug === 'antarctic-circle' ? 'Antarctic Circle Map: Reference Details' : `${tool.shortName} Technical Specifications & Standards`}
          </h2>
          <span className="text-xs text-[#737067] font-medium hidden sm:inline">{['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? 'Geographic reference' : 'Reference ISO / OGC Standard'}</span>
        </div>
        {['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          <SpecCard label="Map reference latitude" value={tool.slug === 'equator' ? '0°' : tool.slug === 'tropic-of-capricorn' ? '23.4364° S (approx.)' : tool.slug === 'arctic-circle' ? '66.5636° N (approx.)' : tool.slug === 'antarctic-circle' ? '66.5636° S (approx.)' : '23.4364° N (approx.)'} detail={tool.slug === 'equator' ? 'The Equator is the zero-degree parallel.' : 'A documented static cartographic reference; the astronomical line varies.'} />
          <SpecCard label="Longitude range" value="180° W to 180° E" detail="Select a longitude with the input, slider, shortcuts, or map." />
          <SpecCard label={tool.slug === 'equator' ? 'Reference circumference' : 'WGS 84 parallel length'} value={tool.slug === 'equator' ? '≈ 40,075.017 km' : ['arctic-circle', 'antarctic-circle'].includes(tool.slug) ? '≈ 15,984.2 km' : '≈ 36,788.4 km'} detail={tool.slug === 'equator' ? 'WGS 84 ellipsoid value derived using C = 2πa.' : 'Ellipsoid parallel-length calculation, not a route distance.'} />
          <SpecCard label="Map and data" value="OpenStreetMap tiles" detail="Map tiles need an internet connection; attribution appears below the map." />
        </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          <div className="rounded-xl border border-[#e8e6e1] bg-white p-5 space-y-1.5 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#737067] block">Geodetic Datum</span>
            <p className="text-sm font-semibold text-[#1a1a18]">{content.methodology.datum.split(',')[0] || 'WGS84 (EPSG:4326)'}</p>
            <p className="text-xs text-[#737067]">Standard global ellipsoidal coordinate reference system</p>
          </div>
          <div className="rounded-xl border border-[#e8e6e1] bg-white p-5 space-y-1.5 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#737067] block">Mathematical Engine</span>
            <p className="text-sm font-semibold text-[#1a1a18]">{content.methodology.formulaTitle.split(' ')[0]} Geodesics</p>
            <p className="text-xs text-[#737067]">{content.methodology.precision.split('(')[0] || 'Sub-millimeter accuracy'}</p>
          </div>
          <div className="rounded-xl border border-[#e8e6e1] bg-white p-5 space-y-1.5 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#737067] block">Vector &amp; Data Exports</span>
            <p className="text-sm font-semibold text-[#1a1a18]">GeoJSON · KML · CSV · SVG</p>
            <p className="text-xs text-[#737067]">Compatible with QGIS, ArcGIS, Google Earth &amp; CAD</p>
          </div>
          <div className="rounded-xl border border-[#e8e6e1] bg-white p-5 space-y-1.5 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#737067] block">Privacy &amp; Processing</span>
            <p className="text-sm font-semibold text-[#235c41]">100% Client-Side</p>
            <p className="text-xs text-[#737067]">Calculations run in-browser. Zero coordinate logging.</p>
          </div>
        </div>
        )}
      </section>

      {/* Server-Rendered Usage Procedure */}
      <section id="howto" className="rounded-2xl border border-[#e8e6e1] bg-white p-6 sm:p-8 space-y-5 scroll-mt-20 shadow-xs">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-semibold text-[#1a1a18]">
            How to Use the {tool.name}
          </h2>
          <p className="text-xs sm:text-sm text-[#737067] mt-1">
            {['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? `Use this free ${tool.name} map to explore longitude, coordinates, and the reference latitude line.` : 'Follow this step-by-step procedure to execute precise spatial measurements and export results.'}
          </p>
        </div>

        <ol className="space-y-3.5 text-xs sm:text-sm text-[#54524b] leading-relaxed">
          {content.howTo.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 rounded-xl bg-[#fcfbf9] border border-[#e8e6e1] p-3.5 sm:p-4">
              <span className="h-6 w-6 rounded-full bg-[#f4f8f5] text-[#2a6e4e] border border-[#c7ded2] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div>
                <strong className="text-[#1a1a18] font-semibold">{step.title}:</strong>{' '}
                <span>{step.description}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Competitor Benchmark & Geodesic Accuracy Comparison Table */}
      {['equator', 'tropic-of-cancer', 'tropic-of-capricorn', 'arctic-circle', 'antarctic-circle'].includes(tool.slug) ? (
      <section id="accuracy" className="rounded-2xl border border-[#e8e6e1] bg-white p-6 sm:p-8 space-y-3 scroll-mt-20 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold text-[#2a6e4e] uppercase tracking-wider">
          <ShieldCheck className="h-4 w-4" />
          <span>{tool.slug === 'equator' ? 'Equator reference and map accuracy' : tool.slug === 'tropic-of-cancer' ? 'Tropic of Cancer reference and map accuracy' : tool.slug === 'tropic-of-capricorn' ? 'Tropic of Capricorn reference and map accuracy' : tool.slug === 'arctic-circle' ? 'Arctic Circle reference and map accuracy' : 'Antarctic Circle reference and map accuracy'}</span>
        </div>
        <h2 className="text-lg sm:text-xl font-serif font-semibold text-[#1a1a18]">{tool.slug === 'equator' ? 'A map reference for 0° latitude' : tool.slug === 'tropic-of-cancer' ? 'An approximate reference for the northern tropic' : tool.slug === 'tropic-of-capricorn' ? 'An approximate reference for the southern tropic' : tool.slug === 'arctic-circle' ? 'An approximate Arctic Circle reference' : 'An approximate Antarctic Circle reference'}</h2>
        <p className="text-sm text-[#54524b] leading-relaxed">
          {tool.slug === 'equator' ? 'The Equator is the zero-degree parallel: every point on the line has latitude 0°. The circumference shown here is derived from the WGS 84 ellipsoid semi-major axis (a = 6,378,137 m) using C = 2πa, then rounded to 0.001 km.' : tool.slug === 'tropic-of-cancer' ? 'This map uses 23.4364° N as a fixed cartographic reference for the Tropic of Cancer. The astronomical tropic follows changes in Earth’s axial tilt, so this is not a date-specific solar calculation. Its WGS 84 parallel length is a model-derived reference, not a ground-route measurement.' : tool.slug === 'tropic-of-capricorn' ? 'This map uses 23.4364° S as a fixed cartographic reference for the Tropic of Capricorn. The astronomical tropic follows changes in Earth’s axial tilt, so this is not a date-specific solar calculation. Its WGS 84 parallel length is a model-derived reference, not a ground-route measurement.' : tool.slug === 'arctic-circle' ? 'This map uses 66.5636° N as a fixed cartographic reference for the Arctic Circle. Its astronomical latitude follows changes in Earth’s axial tilt, so this is not an epoch-specific polar-circle calculation. The WGS 84 parallel length is a model-derived reference, not a ground-route measurement.' : 'This map uses 66.5636° S as a fixed cartographic reference for the Antarctic Circle. Its astronomical latitude follows changes in Earth’s axial tilt, so this is not an epoch-specific polar-circle calculation. The WGS 84 parallel length is a model-derived reference, not a ground-route measurement. The Antarctic Treaty area begins farther north at 60° S and is not the circle shown here.'} The displayed line and basemap are for geographic reference, not surveying or legal boundary work.
        </p>
      </section>
      ) : (
      <section id="accuracy" className="rounded-2xl border border-[#e8e6e1] bg-white p-6 sm:p-8 space-y-5 scroll-mt-20 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#2a6e4e] uppercase tracking-wider mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span>Accuracy &amp; Benchmark Standard</span>
          </div>
          <h2 className="text-lg sm:text-xl font-serif font-semibold text-[#1a1a18]">
            Geodesic Precision vs. Competitor Mapping Approaches
          </h2>
          <p className="text-xs sm:text-sm text-[#54524b] mt-1 max-w-3xl leading-relaxed">
            Most legacy mapping utilities (such as CalcMaps and FreeMapTools) rely on planar Web Mercator projections
            or spherical approximations, causing significant mathematical distortion at higher latitudes.
            GeoMap Suite computes exact ellipsoidal geodesics on the WGS84 reference ellipsoid.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8e6e1]">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#fcfbf9] border-b border-[#e8e6e1] text-[#737067] font-semibold">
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
        <div id="examples" className="scroll-mt-20">
          {content.examples.map((example, idx) => (
            <WorkedExample key={idx} {...example} />
          ))}
        </div>
      )}

      {/* Understanding Your Results & Practical Explanations */}
      {content.resultExplanation.length > 0 && (
        <section id="results" className="rounded-2xl border border-[#e8e6e1] bg-white p-6 sm:p-8 space-y-4 scroll-mt-20 shadow-xs">
          <h2 className="text-lg sm:text-xl font-serif font-semibold text-[#1a1a18]">
            Understanding Your Results &amp; Practical Interpretation
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.resultExplanation.map((block, idx) => (
              <div key={idx} className="rounded-xl bg-[#fcfbf9] p-5 border border-[#e8e6e1] space-y-2">
                <h3 className="text-sm font-semibold text-[#1a1a18]">{block.heading}</h3>
                <p className="text-xs sm:text-sm text-[#54524b] leading-relaxed">{renderLinkedText(block.body)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Practical Use Cases */}
      {content.useCases.length > 0 && (
        <section id="usecases" className="rounded-2xl border border-[#e8e6e1] bg-white p-6 sm:p-8 space-y-4 scroll-mt-20 shadow-xs">
          <h2 className="text-lg sm:text-xl font-serif font-semibold text-[#1a1a18]">
            Practical Applications &amp; Real-World Use Cases
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.useCases.map((uc, idx) => (
              <div key={idx} className="rounded-xl border border-[#e8e6e1] bg-[#fcfbf9] p-5 shadow-2xs space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2a6e4e] block">{uc.audience}</span>
                <h3 className="text-sm font-semibold text-[#1a1a18]">{uc.title}</h3>
                <p className="text-xs sm:text-[13px] text-[#54524b] leading-relaxed">{uc.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Technical Methodology & Sources */}
      <div id="methodology" className="scroll-mt-20">
        <MethodologySection {...content.methodology} />
      </div>

      {/* Troubleshooting Section */}
      {content.troubleshooting.length > 0 && (
        <section id="troubleshooting" className="rounded-2xl border border-[#e8e6e1] bg-white p-6 sm:p-8 space-y-4 scroll-mt-20 shadow-xs">
          <h2 className="text-lg sm:text-xl font-serif font-semibold text-[#1a1a18]">
            Troubleshooting &amp; Geographic Edge Cases
          </h2>
          <div className="space-y-3">
            {content.troubleshooting.map((qa, idx) => (
              <div key={idx} className="rounded-xl bg-[#fcfbf9] p-5 border border-[#e8e6e1] space-y-1.5">
                <h3 className="text-xs sm:text-sm font-semibold text-[#1a1a18]">{qa.question}</h3>
                <p className="text-xs sm:text-sm text-[#54524b] leading-relaxed">{qa.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <AdSlot variant="native" />

      {/* FAQ Section */}
      {content.faqs.length > 0 && (
        <div id="faqs" className="scroll-mt-20">
          <FaqSection faqs={content.faqs} />
        </div>
      )}

      {/* Editorial Attribution & Review Metadata */}
      <div className="rounded-xl border border-[#e8e6e1] bg-[#fcfbf9] p-4 flex flex-col sm:flex-row items-center justify-between text-xs text-[#737067] gap-2">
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
      <a key={i} href={part.endsWith('/') ? part : `${part}/`} className="font-medium text-[#2a6e4e] underline decoration-[#c7ded2] underline-offset-2 hover:text-[#1c4d36]">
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
    <div className="rounded-xl border border-[#e8e6e1] bg-white p-5 space-y-1.5 shadow-2xs">
      <span className="text-[11px] font-bold uppercase tracking-wider text-[#737067] block">{label}</span>
      <p className="text-sm font-semibold text-[#1a1a18]">{value}</p>
      <p className="text-xs text-[#737067]">{detail}</p>
    </div>
  );
}


function renderToolComponent(slug: string) {
  const resolved = resolveToolView(slug);
  if (resolved.view === 'server:KmlToolsHubView') return <KmlToolsHubView />;
  return <ToolViewLoader view={resolved.view} props={resolved.props} />;
}
