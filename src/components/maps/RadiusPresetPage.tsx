import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { RADIUS_PRESETS, RadiusPreset } from './radius-presets';
import { RadiusPresetView } from './RadiusPresetView';
import { AdSlot } from '@/components/common/AdSlot';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';

export function buildRadiusPresetMetadata(preset: RadiusPreset): Metadata {
  const canonical = buildCanonicalUrl(`/tools/${preset.slug}`);
  const title = `${preset.title} | ${SITE_CONFIG.name}`;
  return {
    title,
    description: preset.description,
    keywords: [
      `${preset.radius} ${preset.unit === 'miles' ? 'mile' : 'km'} radius map`,
      `${preset.radius} ${preset.unit === 'miles' ? 'mile' : 'km'} radius around address`,
      'radius map tool',
      'draw circle on map',
      'map radius calculator',
    ],
    alternates: { canonical },
    openGraph: {
      images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
      title,
      description: preset.description,
      url: canonical,
      siteName: SITE_CONFIG.name,
      type: 'website',
    },
    twitter: {
      images: ['https://geomapsuite.com/og-image.png'],
      card: 'summary_large_image',
      title,
      description: preset.description,
    },
  };
}

function fmt(value: number, digits = 1): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function RadiusPresetPage({ preset }: { preset: RadiusPreset }) {
  const canonical = buildCanonicalUrl(`/tools/${preset.slug}`);
  const otherUnit = preset.unit === 'miles' ? 'km' : 'miles';
  const toOther = (r: number) => (preset.unit === 'miles' ? r * 1.609344 : r / 1.609344);
  const areaUnit = preset.unit === 'miles' ? 'sq mi' : 'km²';
  const otherAreaUnit = preset.unit === 'miles' ? 'km²' : 'sq mi';
  const areaToOther = (a: number) => (preset.unit === 'miles' ? a * 2.589988 : a / 2.589988);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_CONFIG.domain}/tools/` },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Map Radius Tool',
        item: `${SITE_CONFIG.domain}/tools/map-radius/`,
      },
      { '@type': 'ListItem', position: 4, name: preset.h1, item: canonical },
    ],
  };

  return (
    <div className="mx-auto max-w-[1120px] space-y-8 px-4 py-6 pb-16 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-navy-500">
        <Link href="/" className="transition-colors hover:text-navy-900">Home</Link>
        <span className="text-[#c5c2ba]">/</span>
        <Link href="/tools/" className="transition-colors hover:text-navy-900">Tools</Link>
        <span className="text-[#c5c2ba]">/</span>
        <Link href="/tools/map-radius/" className="transition-colors hover:text-navy-900">Map Radius Tool</Link>
        <span className="text-[#c5c2ba]">/</span>
        <span className="font-medium text-navy-900">{preset.h1}</span>
      </nav>

      <header className="space-y-3">
        <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-navy-900 sm:text-4xl">
          {preset.h1}
        </h1>
        {preset.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="max-w-3xl text-sm leading-relaxed text-navy-600 sm:text-base">
            {paragraph}
          </p>
        ))}
        <p className="text-xs text-navy-500">
          Prepared by the{' '}
          <Link href="/methodology/" className="font-semibold text-brand-500 hover:underline">
            GeoMap Suite Team
          </Link>
          . Circles are geodesic (WGS84); distances are straight-line, not road distance.
        </p>
      </header>

      <RadiusPresetView
        initialRadius={preset.radius}
        unit={preset.unit}
        unitLabel={preset.unitLabel}
      />

      <AdSlot variant="responsive" />

      <section className="max-w-[860px] space-y-3">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">
          How to draw a {preset.radius} {preset.unitLabel} radius
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy-600 sm:text-base">
          <li>Search for a city, address, or postcode above, use your current location, or click anywhere on the map to place the center.</li>
          <li>The circle opens at exactly {preset.radius} {preset.unitLabel}. Drag the center marker to fine-tune the position.</li>
          <li>Read the diameter, enclosed area, and circumference in the summary cards, or adjust the radius field to compare nearby distances.</li>
          <li>For multiple rings, saved places, and GeoJSON/KML export, open the full{' '}
            <Link href="/tools/map-radius/" className="font-semibold text-brand-500 hover:underline">
              map radius tool
            </Link>.
          </li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">
          Radius, diameter, and area table
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-navy-600">
          Area grows with the square of the radius (A = πr²), so doubling the radius quadruples the
          enclosed area. The highlighted row is this page&apos;s preset.
        </p>
        <div className="overflow-x-auto rounded-xl border border-navy-300 bg-white">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-navy-300 bg-[#f5f3ee]">
                <th className="px-4 py-3 font-semibold text-navy-900">Radius ({preset.unitLabel})</th>
                <th className="px-4 py-3 font-semibold text-navy-900">Radius ({otherUnit})</th>
                <th className="px-4 py-3 font-semibold text-navy-900">Diameter ({preset.unitLabel})</th>
                <th className="px-4 py-3 font-semibold text-navy-900">Circumference ({preset.unitLabel})</th>
                <th className="px-4 py-3 font-semibold text-navy-900">Area ({areaUnit})</th>
                <th className="px-4 py-3 font-semibold text-navy-900">Area ({otherAreaUnit})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0eee8]">
              {preset.tableRadii.map((r) => {
                const area = Math.PI * r * r;
                const isPreset = r === preset.radius;
                return (
                  <tr key={r} className={isPreset ? 'bg-[#f5f8f6] font-semibold' : ''}>
                    <td className="px-4 py-3 text-navy-900">{fmt(r, r % 1 === 0 ? 0 : 1)}</td>
                    <td className="px-4 py-3 text-navy-600">{fmt(toOther(r), 2)}</td>
                    <td className="px-4 py-3 text-navy-600">{fmt(r * 2, r % 1 === 0 ? 0 : 1)}</td>
                    <td className="px-4 py-3 text-navy-600">{fmt(2 * Math.PI * r)}</td>
                    <td className="px-4 py-3 text-navy-600">{fmt(area)}</td>
                    <td className="px-4 py-3 text-navy-600">{fmt(areaToOther(area))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="max-w-[860px] space-y-4">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">
          What a {preset.radius} {preset.unitLabel} radius is used for
        </h2>
        {preset.useCases.map((useCase) => (
          <div key={useCase.heading}>
            <h3 className="mb-1 font-serif text-lg font-semibold text-navy-900">{useCase.heading}</h3>
            <p className="text-sm leading-relaxed text-navy-600 sm:text-base">{useCase.body}</p>
          </div>
        ))}
      </section>

      <section className="max-w-[860px] space-y-4">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">
          Frequently asked questions
        </h2>
        {preset.faqs.map((faq) => (
          <div key={faq.q}>
            <h3 className="mb-1 text-base font-semibold text-navy-900">{faq.q}</h3>
            <p className="text-sm leading-relaxed text-navy-600 sm:text-base">{faq.a}</p>
          </div>
        ))}
      </section>

      <AdSlot variant="native" />

      <section className="space-y-3 border-t border-navy-300 pt-6">
        <h2 className="font-serif text-xl font-semibold text-navy-900">Other radius presets</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/tools/map-radius/"
            className="rounded-full border border-brand-500 bg-[#f5f8f6] px-4 py-2 text-sm font-semibold text-brand-500 hover:bg-[#e6f0ea]"
          >
            Full map radius tool
          </Link>
          {RADIUS_PRESETS.filter((p) => p.slug !== preset.slug).map((p) => (
            <Link
              key={p.slug}
              href={`/tools/${p.slug}/`}
              className="rounded-full border border-navy-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:border-brand-500 hover:text-brand-500"
            >
              {p.h1}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
