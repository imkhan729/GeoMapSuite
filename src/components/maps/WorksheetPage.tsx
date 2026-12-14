import React from 'react';
import Link from 'next/link';
import { PrintButton } from './PrintButton';
import { AmazonRecommendations } from '@/components/common/AmazonRecommendations';
import { AdSlot } from '@/components/common/AdSlot';
import { SITE_CONFIG } from '@/lib/seo/metadata';

export interface WorksheetItem {
  name: string;
  /** Shown only in the answer key, e.g. a capital city. */
  detail?: string;
}

export interface WorksheetGroup {
  heading: string;
  items: WorksheetItem[];
}

interface WorksheetPageProps {
  h1: string;
  intro: string[];
  instructions: string[];
  /** Slug of the parent blank map, e.g. "united-states". */
  mapSlug: string;
  mapName: string;
  groups: WorksheetGroup[];
  sibling: { href: string; label: string };
  amazonContext: 'us' | 'world';
  answerKeyNote: string;
}

/**
 * Printable numbered labeling worksheet: blank map + numbered list to label,
 * then an answer-key section (labeled map + numbered key) that starts on a
 * fresh printed page. Site chrome is hidden by the print stylesheet.
 */
export function WorksheetPage({
  h1,
  intro,
  instructions,
  mapSlug,
  mapName,
  groups,
  sibling,
  amazonContext,
  answerKeyNote,
}: WorksheetPageProps) {
  const total = groups.reduce((sum, g) => sum + g.items.length, 0);
  let counter = 0;
  const numberedGroups = groups.map((group) => ({
    heading: group.heading,
    items: group.items.map((item) => ({ ...item, number: ++counter })),
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
      { '@type': 'ListItem', position: 2, name: 'Blank Maps', item: `${SITE_CONFIG.domain}/maps/blank/` },
      {
        '@type': 'ListItem',
        position: 3,
        name: mapName,
        item: `${SITE_CONFIG.domain}/maps/blank/${mapSlug}/`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: 'Worksheet',
        item: `${SITE_CONFIG.domain}/maps/blank/${mapSlug}/worksheet/`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1120px] space-y-8 px-4 py-6 pb-16 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-navy-500">
        <Link href="/" className="transition-colors hover:text-navy-900">Home</Link>
        <span className="text-[#c5c2ba]">/</span>
        <Link href="/maps/blank/" className="transition-colors hover:text-navy-900">Blank Maps</Link>
        <span className="text-[#c5c2ba]">/</span>
        <Link href={`/maps/blank/${mapSlug}/`} className="transition-colors hover:text-navy-900">{mapName}</Link>
        <span className="text-[#c5c2ba]">/</span>
        <span className="font-medium text-navy-900">Worksheet</span>
      </nav>

      <header className="space-y-3">
        <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-navy-900 sm:text-4xl">
          {h1}
        </h1>
        {intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="max-w-3xl text-sm leading-relaxed text-navy-600 sm:text-base">
            {paragraph}
          </p>
        ))}
        <p className="text-xs text-navy-500">
          Prepared by the{' '}
          <Link href="/methodology/" className="font-semibold text-brand-500 hover:underline">
            GeoMap Suite Team
          </Link>
          . Free to print for classroom and home use (CC0 public domain).
        </p>
        <div className="print-hidden flex flex-wrap items-center gap-3 pt-1">
          <PrintButton />
          <Link
            href={`/maps/blank/${mapSlug}/`}
            className="rounded-xl border border-navy-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:border-brand-500 hover:text-brand-500"
          >
            Download the blank {mapName} map (SVG, PNG, PDF)
          </Link>
          <Link
            href={sibling.href}
            className="rounded-xl border border-navy-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:border-brand-500 hover:text-brand-500"
          >
            {sibling.label}
          </Link>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">
          Quiz: label all {total}
        </h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-navy-600">
          {instructions.map((step) => (
            <li key={step.slice(0, 32)}>{step}</li>
          ))}
        </ol>
        <p className="text-sm text-navy-600">
          Name: ________________________________&nbsp;&nbsp;&nbsp; Date: ________________&nbsp;&nbsp;&nbsp; Score: ______ / {total}
        </p>
        <figure className="rounded-xl border border-navy-300 bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/maps/blank/${mapSlug}.svg`}
            alt={`Blank outline map for the ${mapName} labeling worksheet`}
            className="block w-full"
          />
          <figcaption className="pt-2 text-xs text-navy-500">
            Blank {mapName} outline. Write each number from the list below inside the matching boundary.
          </figcaption>
        </figure>
      </section>

      {numberedGroups.map((group) => (
        <section key={group.heading} className="space-y-3">
          <h2 className="font-serif text-xl font-semibold tracking-tight text-navy-900">
            {group.heading} ({group.items.length})
          </h2>
          <ol className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-navy-900 sm:grid-cols-3 lg:grid-cols-4">
            {group.items.map((item) => (
              <li key={item.number} className="print-avoid-break">
                <span className="font-mono font-semibold text-brand-500">{item.number}.</span> {item.name}
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="print-page-break space-y-4 border-t border-navy-300 pt-8">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy-900">
          Answer key
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-navy-600">{answerKeyNote}</p>
        <figure className="rounded-xl border border-navy-300 bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/maps/blank/${mapSlug}-labeled.svg`}
            alt={`Labeled ${mapName} map — worksheet answer key`}
            className="block w-full"
          />
          <figcaption className="pt-2 text-xs text-navy-500">
            Labeled {mapName} map. Check each number you wrote against the names below.
          </figcaption>
        </figure>
        {numberedGroups.map((group) => (
          <div key={group.heading} className="space-y-2">
            <h3 className="font-serif text-lg font-semibold text-navy-900">{group.heading}</h3>
            <ol className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-navy-900 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => (
                <li key={item.number} className="print-avoid-break">
                  <span className="font-mono font-semibold text-brand-500">{item.number}.</span>{' '}
                  <strong>{item.name}</strong>
                  {item.detail ? <span className="text-navy-600"> — {item.detail}</span> : null}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <AdSlot variant="banner300x250" />

      <AmazonRecommendations context={amazonContext} heading="Maps and geography gear for the classroom" />

      <section className="print-hidden space-y-3 border-t border-navy-300 pt-6">
        <h2 className="font-serif text-xl font-semibold text-navy-900">Keep practicing</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/maps/blank/${mapSlug}/`}
            className="rounded-full border border-navy-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:border-brand-500 hover:text-brand-500"
          >
            Blank {mapName} map downloads
          </Link>
          <Link
            href={sibling.href}
            className="rounded-full border border-navy-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:border-brand-500 hover:text-brand-500"
          >
            {sibling.label}
          </Link>
          <Link
            href="/maps/blank/"
            className="rounded-full border border-navy-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:border-brand-500 hover:text-brand-500"
          >
            All printable blank maps
          </Link>
        </div>
      </section>

      <AdSlot variant="native" />
    </div>
  );
}
