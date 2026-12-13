import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { AdSlot } from '@/components/common/AdSlot';
import { PrintButton } from '@/components/maps/PrintButton';
import { FaqSection } from '@/components/tools/FaqSection';
import { EUROPE_WORKSHEET_COUNTRIES } from '@/data/maps/region-reference';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';

const TITLE = 'Europe Map Worksheet — Label Countries + Answer Key';
const DESCRIPTION =
  'Free printable Europe map worksheet: label 49 countries on a blank Europe map, grouped by region, with capitals in the answer key. Fits US Letter and A4.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'europe map worksheet',
    'label the countries of europe worksheet',
    'blank europe map quiz',
    'printable europe worksheet',
    'europe countries map test',
  ],
  alternates: { canonical: buildCanonicalUrl('/worksheets/europe-map') },
  openGraph: {
    locale: 'en_US',
    images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    title: TITLE,
    description: DESCRIPTION,
    url: buildCanonicalUrl('/worksheets/europe-map'),
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

const FAQS = [
  {
    question: 'How many countries are on this Europe worksheet?',
    answer:
      '49 countries and territories are numbered, grouped into Northern, Western, Southern, and Eastern Europe. The list matches the labeled answer-key map exactly, including transcontinental and edge states shown on the artwork such as Turkey, Cyprus, Georgia, Armenia, and Azerbaijan.',
  },
  {
    question: 'Why is North Macedonia not in the numbered list?',
    answer:
      'The current blank Europe artwork used by this site does not separately label North Macedonia, so it is not a numbered quiz item — including it would make the worksheet impossible to grade against the answer key. It will be added when the map artwork is updated.',
  },
  {
    question: 'Does the worksheet print on US Letter and A4?',
    answer:
      'Yes. The print layout is sized to the narrower A4 printable width and keeps the map on one page, so it prints without clipping on both US Letter (8.5 × 11 in) and A4 (210 × 297 mm). The answer key starts on a fresh page.',
  },
  {
    question: 'Are capitals included?',
    answer:
      'Yes — the answer key lists every country’s capital next to its number, so the key doubles as a study sheet for a follow-up capitals quiz. Notes flag special cases such as Switzerland’s de facto capital Bern and the Netherlands’ constitutional capital Amsterdam.',
  },
  {
    question: 'Can I use this worksheet in my classroom?',
    answer:
      'Yes. It is free to print for classroom and home use. For a larger map, download the blank Europe map in SVG, PNG, or PDF from the parent blank-map page and print it alongside the numbered list.',
  },
];

/**
 * /worksheets/europe-map/ — printable numbered labeling worksheet.
 * Reuses the existing blank/labeled Europe artwork
 * (public/maps/blank/europe.svg / europe-labeled.svg); the numbered
 * list matches the labeled artwork's 49 labels exactly.
 */
export default function EuropeMapWorksheetPage() {
  const regions = ['Northern Europe', 'Western Europe', 'Southern Europe', 'Eastern Europe'] as const;
  let counter = 0;
  const groups = regions.map((region) => ({
    heading: region,
    items: EUROPE_WORKSHEET_COUNTRIES.filter((c) => c.region === region).map((c) => ({
      ...c,
      number: ++counter,
    })),
  }));
  const total = counter;

  const learningResourceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: 'Europe Map Worksheet: Label the Countries',
    description: DESCRIPTION,
    url: buildCanonicalUrl('/worksheets/europe-map'),
    learningResourceType: 'Worksheet',
    educationalUse: 'Geography practice and assessment',
    teaches: 'European country locations and capital cities',
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    author: { '@type': 'Organization', name: SITE_CONFIG.name, url: SITE_CONFIG.domain },
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
      { '@type': 'ListItem', position: 2, name: 'Blank Europe Map', item: `${SITE_CONFIG.domain}/maps/blank/europe/` },
      { '@type': 'ListItem', position: 3, name: 'Europe Map Worksheet', item: buildCanonicalUrl('/worksheets/europe-map') },
    ],
  };
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="mx-auto max-w-[1120px] space-y-8 px-4 py-6 pb-16 sm:px-6">
      {/* Print sizing that fits both US Letter and A4: content is capped
          at the narrower A4 printable width; the map is height-capped so
          it stays on one sheet of either size. Site chrome is hidden by
          the global print stylesheet. */}
      <style>{`
        @media print {
          @page { size: auto; margin: 12mm; }
          .europe-worksheet-sheet { max-width: 186mm; margin: 0 auto; }
          .europe-worksheet-map { max-height: 235mm; width: auto; margin: 0 auto; }
        }
      `}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(learningResourceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#8a8880]">
        <Link href="/" className="transition-colors hover:text-[#1a1a18]">Home</Link>
        <span className="text-[#c5c2ba]">/</span>
        <Link href="/maps/blank/europe/" className="transition-colors hover:text-[#1a1a18]">Blank Europe Map</Link>
        <span className="text-[#c5c2ba]">/</span>
        <span className="font-medium text-[#1a1a18]">Worksheet</span>
      </nav>

      <header className="space-y-3">
        <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-[#1a1a18] sm:text-4xl">
          Europe Map Worksheet: Label the Countries
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#5c5a55] sm:text-base">
          A free printable geography worksheet: label {total} European countries on the blank outline
          map below. The numbered list is grouped by region (Northern, Western, Southern, and Eastern
          Europe) so students can work region by region or tackle the whole continent at once. The
          print layout fits both US Letter and A4 paper.
        </p>
        <p className="max-w-3xl text-sm leading-relaxed text-[#5c5a55] sm:text-base">
          Print this page and the quiz prints as a clean handout; the answer key — with every capital —
          starts on a fresh page so you can hold it back for grading. The numbered list matches the
          labeled answer-key map exactly, including edge states shown on the artwork (Turkey, Cyprus,
          Georgia, Armenia, Azerbaijan, and Kosovo). North Macedonia is not separately labeled in the
          current map artwork, so it is not a numbered item.
        </p>
        <p className="text-xs text-[#6b6860]">
          Prepared by the{' '}
          <Link href="/methodology/" className="font-semibold text-[#2a6e4e] hover:underline">GeoMap Suite Team</Link>.
          Free to print for classroom and home use.
        </p>
        <div className="print-hidden flex flex-wrap items-center gap-3 pt-1">
          <PrintButton />
          <Link
            href="/maps/blank/europe/"
            className="rounded-xl border border-[#e0ddd6] bg-white px-4 py-2.5 text-sm font-semibold text-[#1a1a18] hover:border-[#2a6e4e] hover:text-[#2a6e4e]"
          >
            Download the blank Europe map (SVG, PNG, PDF)
          </Link>
          <Link
            href="/maps/blank/united-states/worksheet/"
            className="rounded-xl border border-[#e0ddd6] bg-white px-4 py-2.5 text-sm font-semibold text-[#1a1a18] hover:border-[#2a6e4e] hover:text-[#2a6e4e]"
          >
            US states map worksheet
          </Link>
        </div>
      </header>

      <div className="europe-worksheet-sheet space-y-8">
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#1a1a18]">
            Quiz: label all {total} countries
          </h2>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#5c5a55]">
            <li>Write your name and the date, and leave the score blank for grading.</li>
            <li>
              For each numbered country in the list, write its number inside the correct boundary on
              the blank map. Microstates (Monaco, Liechtenstein, San Marino, Vatican City, Andorra)
              can be numbered in the margin with a leader line.
            </li>
            <li>Check your work against the answer key at the end, which also lists every capital.</li>
          </ol>
          <p className="text-sm text-[#5c5a55]">
            Name: ________________________________&nbsp;&nbsp;&nbsp; Date: ________________&nbsp;&nbsp;&nbsp; Score: ______ / {total}
          </p>
          <figure className="rounded-xl border border-[#e0ddd6] bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/maps/blank/europe.svg"
              alt="Blank outline map of Europe for the country labeling worksheet"
              className="europe-worksheet-map block w-full"
            />
            <figcaption className="pt-2 text-xs text-[#6b6860]">
              Blank Europe outline. Write each number from the list below inside the matching boundary.
            </figcaption>
          </figure>
        </section>

        {groups.map((group) => (
          <section key={group.heading} className="space-y-3">
            <h2 className="font-serif text-xl font-semibold tracking-tight text-[#1a1a18]">
              {group.heading} ({group.items.length})
            </h2>
            <ol className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-[#1a1a18] sm:grid-cols-3 lg:grid-cols-4">
              {group.items.map((item) => (
                <li key={item.number} className="print-avoid-break">
                  <span className="font-mono font-semibold text-[#2a6e4e]">{item.number}.</span> {item.name}
                </li>
              ))}
            </ol>
          </section>
        ))}

        <section className="print-page-break space-y-4 border-t border-[#e0ddd6] pt-8">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#1a1a18]">Answer key</h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5c5a55]">
            The labeled map and numbered key below match the quiz numbering exactly. Capitals are
            included so the key doubles as a study sheet for a follow-up capitals quiz.
          </p>
          <figure className="rounded-xl border border-[#e0ddd6] bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/maps/blank/europe-labeled.svg"
              alt="Labeled map of Europe — worksheet answer key"
              className="europe-worksheet-map block w-full"
            />
            <figcaption className="pt-2 text-xs text-[#6b6860]">
              Labeled Europe map. Check each number you wrote against the names below.
            </figcaption>
          </figure>
          {groups.map((group) => (
            <div key={group.heading} className="space-y-2">
              <h3 className="font-serif text-lg font-semibold text-[#1a1a18]">{group.heading}</h3>
              <ol className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-[#1a1a18] sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <li key={item.number} className="print-avoid-break">
                    <span className="font-mono font-semibold text-[#2a6e4e]">{item.number}.</span>{' '}
                    <strong>{item.name}</strong>
                    <span className="text-[#5c5a55]"> — capital {item.capital}</span>
                    {item.note ? <span className="block pl-6 text-xs text-[#737067]">{item.note}</span> : null}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      </div>

      <AdSlot variant="banner300x250" />

      <FaqSection faqs={FAQS} />

      <section className="print-hidden space-y-3 border-t border-[#e0ddd6] pt-6">
        <h2 className="font-serif text-xl font-semibold text-[#1a1a18]">Keep practicing</h2>
        <div className="flex flex-wrap gap-2">
          {[
            { href: '/maps/blank/europe/', label: 'Blank Europe map downloads' },
            { href: '/maps/blank/united-states/worksheet/', label: 'US states worksheet' },
            { href: '/maps/blank/world/worksheet/', label: 'World map worksheet' },
            { href: '/tools/us-states-map-quiz/', label: 'US States Map Quiz' },
            { href: '/maps/mediterranean-sea/', label: 'Mediterranean Sea map' },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-[#e0ddd6] bg-white px-4 py-2 text-sm font-semibold text-[#1a1a18] hover:border-[#2a6e4e] hover:text-[#2a6e4e]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </section>

      <AdSlot variant="native" />
    </div>
  );
}
