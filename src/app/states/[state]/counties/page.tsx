import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllStates, getStateBySlug } from '@/data/states/states-registry';
import { buildCanonicalUrl, buildSeoDescription, buildCountiesSeoTitle, SITE_CONFIG } from '@/lib/seo/metadata';
import { getNeighborStates } from '../neighbors';
import { StateCountyDirectoryView } from '../StateCountyDirectoryView';

export async function generateStaticParams() {
  return getAllStates().map((s) => ({ state: s.slug }));
}

export async function generateMetadata(props: { params: Promise<{ state: string }> }): Promise<Metadata> {
  const { state } = await props.params;
  const stateData = getStateBySlug(state);
  if (!stateData) return {};

  const isCompleteList = stateData.counties.length >= stateData.countyCount;
  const title = buildCountiesSeoTitle(stateData.name, stateData.countyCount, isCompleteList);
  const canonical = buildCanonicalUrl(`/states/${stateData.slug}/counties`);
  const description = buildSeoDescription(
    stateData.countyCount <= 1
      ? `${stateData.name} is a single county-equivalent with FIPS code ${stateData.fipsCode}001. See its map, population, land area, and capital ${stateData.capital}. Free, no sign-up.`
      : isCompleteList
        ? `Complete list of all ${stateData.countyCount} ${stateData.name} counties with county seats, FIPS codes, population, and land area. Search and sort the full table free.`
        : `Explore ${stateData.counties.length} of ${stateData.countyCount} ${stateData.name} counties with county seats, FIPS codes, population, and land area on a searchable map table.`
  );

  return {
    title,
    description,
    keywords: [
      `${stateData.name.toLowerCase()} counties`,
      `${stateData.name.toLowerCase()} county map`,
      `${stateData.name.toLowerCase()} counties list`,
      `${stateData.name.toLowerCase()} county seats`,
      `${stateData.name.toLowerCase()} fips codes`,
      `${stateData.postalCode.toLowerCase()} county population`,
      'geomapsuite',
    ],
    alternates: { canonical },
    openGraph: {
    locale: 'en_US',
      images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
      title,
      description,
      url: canonical,
      siteName: SITE_CONFIG.name,
      type: 'website',
    },
  };
}

export default async function StateCountiesPage(props: { params: Promise<{ state: string }> }) {
  const { state } = await props.params;
  const stateData = getStateBySlug(state);

  if (!stateData) {
    notFound();
  }

  return (
    <StateCountyDirectoryView
      stateData={stateData}
      isCountiesSubroute={true}
      neighborStates={getNeighborStates(stateData.slug)}
    />
  );
}
