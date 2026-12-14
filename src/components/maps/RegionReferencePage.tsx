import React from 'react';
import Link from 'next/link';
import { AdSlot } from '@/components/common/AdSlot';
import { PrintButton } from './PrintButton';
import { RegionLocatorMap } from './RegionLocatorMap';
import { FaqSection } from '@/components/tools/FaqSection';
import type { RegionReference } from '@/data/maps/region-reference';
import { SITE_CONFIG } from '@/lib/seo/metadata';

export interface RegionSection {
  heading: string;
  paragraphs: string[];
}

interface RegionReferencePageProps {
  region: RegionReference;
  h1: string;
  directAnswer: string;
  intro: string[];
  sections: RegionSection[];
  faqs: { question: string; answer: string }[];
  relatedLinks: { href: string; label: string }[];
}

/**
 * Shared layout for /maps/caribbean/ and /maps/mediterranean-sea/:
 * direct answer, schematic locator map, numbered data tables grouped
 * by shore/island group, explanatory sections, FAQs, internal links.
 * Ads only through the existing AdSlot layout components.
 */
export function RegionReferencePage({
  region,
  h1,
  directAnswer,
  intro,
  sections,
  faqs,
  relatedLinks,
}: RegionReferencePageProps) {
  const groups: { heading: string; rows: { index: number; place: RegionReference['places'][number] }[] }[] = [];
  region.places.forEach((place, i) => {
    const group = groups.find((g) => g.heading === place.group);
    if (group) group.rows.push({ index: i + 1, place });
    else groups.push({ heading: place.group, rows: [{ index: i + 1, place }] });
  });

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
      { '@type': 'ListItem', position: 2, name: 'Blank Maps', item: `${SITE_CONFIG.domain}/maps/blank/` },
      { '@type': 'ListItem', position: 3, name: h1, item: `${SITE_CONFIG.domain}/maps/${region.slug}/` },
    ],
  };
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="mx-auto max-w-[1120px] space-y-8 px-4 py-6 pb-16 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-navy-500">
        <Link href="/" className="transition-colors hover:text-navy-900">Home</Link>
        <span className="text-[#c5c2ba]">/</span>
        <Link href="/maps/blank/" className="transition-colors hover:text-navy-900">Maps</Link>
        <span className="text-[#c5c2ba]">/</span>
        <span className="font-medium text-navy-900">{region.name}</span>
      </nav>

      <header className="space-y-4">
        <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-navy-900 sm:text-4xl">
          {h1}
        </h1>
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5">
          <p className="text-sm leading-relaxed text-navy-900 sm:text-base">{directAnswer}</p>
        </div>
        {intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="max-w-3xl text-sm leading-relaxed text-navy-600 sm:text-base">
            {paragraph}
          </p>
        ))}
        <div className="print-hidden flex flex-wrap gap-3">
          <PrintButton label="Print this reference page" />
        </div>
      </header>

      <RegionLocatorMap region={region} />

      <AdSlot variant="responsive" />

      {groups.map((group) => (
        <section key={group.heading} className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">
            {group.heading} ({group.rows.length})
          </h2>
          <div className="overflow-x-auto rounded-xl border border-navy-200">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-navy-50 border-b border-navy-200 text-navy-500 font-semibold">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Country / territory</th>
                  <th className="py-3 px-4">Capital</th>
                  <th className="py-3 px-4">Capital coordinates (approx.)</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0eee8] text-navy-600">
                {group.rows.map(({ index, place }) => (
                  <tr key={place.name}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-brand-500">{index}</td>
                    <td className="py-2.5 px-4 font-medium text-navy-900">{place.name}</td>
                    <td className="py-2.5 px-4">{place.capital}</td>
                    <td className="py-2.5 px-4">
                      {Math.abs(place.lat).toFixed(2)}° {place.lat >= 0 ? 'N' : 'S'},{' '}
                      {Math.abs(place.lng).toFixed(2)}° {place.lng >= 0 ? 'E' : 'W'}
                    </td>
                    <td className="py-2.5 px-4">{place.note ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {sections.map((section) => (
        <section key={section.heading} className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="max-w-3xl text-sm leading-relaxed text-navy-600 sm:text-base">
              {paragraph}
            </p>
          ))}
        </section>
      ))}

      <AdSlot variant="native" />

      <FaqSection faqs={faqs} />

      <section className="print-hidden space-y-3 border-t border-navy-300 pt-6">
        <h2 className="font-serif text-xl font-semibold text-navy-900">Related maps and tools</h2>
        <div className="flex flex-wrap gap-2">
          {relatedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-navy-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:border-brand-500 hover:text-brand-500"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <p className="text-xs text-navy-500">
          Prepared by the{' '}
          <Link href="/methodology/" className="font-semibold text-brand-500 hover:underline">GeoMap Suite Team</Link>.
          Capital coordinates are rounded approximations for location reference, not survey data.
        </p>
      </section>
    </div>
  );
}
