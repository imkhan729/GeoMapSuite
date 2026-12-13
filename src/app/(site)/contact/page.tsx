import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';
import { generateBreadcrumbJsonLd } from '@/lib/seo/jsonld';

export const metadata: Metadata = {
  title: `Contact ${SITE_CONFIG.name}: Corrections & Feedback`,
  description:
    'Contact the GeoMap Suite team about calculation errors, map boundary issues, tool requests, and feedback. Corrections are reviewed against authoritative sources.',
  alternates: { canonical: buildCanonicalUrl('/contact') },
  openGraph: {
    locale: 'en_US',
    title: `Contact ${SITE_CONFIG.name}`,
    description:
      'Report a calculation or boundary error, request a tool, or send feedback to the GeoMap Suite team.',
    url: buildCanonicalUrl('/contact'),
    siteName: SITE_CONFIG.name,
    type: 'website',
    images: [
      {
        url: 'https://geomapsuite.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Contact ${SITE_CONFIG.name}`,
    description:
      'Report a calculation or boundary error, request a tool, or send feedback to the GeoMap Suite team.',
    images: ['https://geomapsuite.com/og-image.png'],
  },
};

export default function ContactPage() {
  const breadcrumbSchema = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildCanonicalUrl('/') },
    { name: 'Contact', url: buildCanonicalUrl('/contact') },
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Breadcrumbs items={[{ label: 'Contact' }]} />

      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
          Contact {SITE_CONFIG.name}
        </h1>
        <p className="text-sm leading-relaxed text-navy-600">
          Questions, tool requests, and — most importantly — reports of
          calculation or boundary errors are welcome. Email is the fastest way
          to reach the team.
        </p>
      </div>

      <section className="rounded-3xl border border-navy-200 bg-white p-6 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-navy-900">Email — corrections &amp; feedback</h2>
        <p className="text-sm leading-relaxed text-navy-600">
          <a
            href="mailto:corrections@geomapsuite.com"
            className="font-semibold text-[#2a6e4e] underline underline-offset-2"
          >
            corrections@geomapsuite.com
          </a>
        </p>
        <p className="text-sm leading-relaxed text-navy-600">
          For a correction report, please include the specific tool or map URL,
          the inputs you used, the result you expected, and an authoritative
          reference (such as NGS, USGS, or EPSG documentation) where you have
          one. Confirmed errors are fixed and logged on our{' '}
          <Link href="/corrections/" className="font-semibold underline underline-offset-2">
            corrections page
          </Link>
          .
        </p>
      </section>

      <section className="rounded-3xl border border-navy-200 bg-white p-6 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-navy-900">Before you write</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-navy-600">
          <li>
            How our calculations are verified is documented in our{' '}
            <Link href="/methodology/" className="font-semibold underline underline-offset-2">
              methodology
            </Link>{' '}
            and{' '}
            <Link href="/editorial-policy/" className="font-semibold underline underline-offset-2">
              editorial policy
            </Link>
            .
          </li>
          <li>
            The datasets behind the maps and tools are listed under{' '}
            <Link href="/data-sources/" className="font-semibold underline underline-offset-2">
              data sources
            </Link>
            .
          </li>
          <li>
            Who we are and why the site exists is on the{' '}
            <Link href="/about/" className="font-semibold underline underline-offset-2">
              about page
            </Link>
            .
          </li>
        </ul>
      </section>
    </div>
  );
}
