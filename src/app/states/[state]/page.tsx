import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllStates, getStateBySlug } from '@/data/states/states-registry';
import { buildCanonicalUrl, buildSeoDescription, buildStateSeoTitle, SITE_CONFIG } from '@/lib/seo/metadata';
import { getNeighborStates } from './neighbors';
import { StateCountyDirectoryView } from './StateCountyDirectoryView';

export async function generateStaticParams() {
  return getAllStates().map((s) => ({ state: s.slug }));
}

export async function generateMetadata(props: { params: Promise<{ state: string }> }): Promise<Metadata> {
  const { state } = await props.params;
  const stateData = getStateBySlug(state);
  if (!stateData) return {};

  const title = buildStateSeoTitle(stateData.name, stateData.countyCount);
  const description = buildSeoDescription(
    stateData.countyCount > 1
      ? `${stateData.name} has ${stateData.countyCount} counties and its capital is ${stateData.capital}. See the state map, county seats, population, land area, and FIPS codes. Free, no sign-up.`
      : `${stateData.name} facts: capital ${stateData.capital}, population, land area, and FIPS code, with a map and county-equivalent details. Free, no sign-up.`
  );
  const canonical = buildCanonicalUrl(`/states/${stateData.slug}`);

  return {
    title,
    description,
    keywords: [
      `${stateData.name.toLowerCase()} counties`,
      `${stateData.name.toLowerCase()} demographics`,
      `${stateData.name.toLowerCase()} county map`,
      `${stateData.name.toLowerCase()} capital`,
      `${stateData.name.toLowerCase()} fips code`,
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

export default async function StateDetailPage(props: { params: Promise<{ state: string }> }) {
  const { state } = await props.params;
  const stateData = getStateBySlug(state);

  if (!stateData) {
    notFound();
  }

  return (
    <StateCountyDirectoryView
      stateData={stateData}
      isCountiesSubroute={false}
      neighborStates={getNeighborStates(stateData.slug)}
    />
  );
}
