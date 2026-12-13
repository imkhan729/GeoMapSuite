import React from 'react';
import { Metadata } from 'next';
import { RegionReferencePage } from '@/components/maps/RegionReferencePage';
import { CARIBBEAN } from '@/data/maps/region-reference';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';

const TITLE = 'Caribbean Map — Countries, Islands & Capitals';
const DESCRIPTION =
  'Caribbean map reference: 13 island nations, mainland Caribbean-coast countries, and territories with capitals, coordinates, and a printable locator map. Free.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'caribbean map',
    'map of the caribbean',
    'caribbean countries and capitals',
    'caribbean islands map',
    'where is the caribbean',
  ],
  alternates: { canonical: buildCanonicalUrl('/maps/caribbean') },
  openGraph: {
    locale: 'en_US',
    images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    title: TITLE,
    description: DESCRIPTION,
    url: buildCanonicalUrl('/maps/caribbean'),
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

export default function CaribbeanMapPage() {
  return (
    <RegionReferencePage
      region={CARIBBEAN}
      h1="Caribbean Map: Countries, Islands & Capitals"
      directAnswer="The Caribbean is the region around the Caribbean Sea, southeast of the Gulf of Mexico and the US state of Florida. It contains 13 sovereign island nations — from Cuba and Jamaica in the northwest to Trinidad and Tobago in the southeast — plus mainland countries with a Caribbean coast (including Mexico, Colombia, and Panama) and territories such as Puerto Rico and the US Virgin Islands. The numbered locator map and tables below list each country and territory with its capital."
      intro={[
        'The Caribbean Sea covers roughly 2.75 million square kilometers (about 1.06 million square miles) and reaches its greatest depth in the Cayman Trough, about 7,686 meters (25,217 feet) below the surface. It connects to the Atlantic Ocean through passages between the islands and to the Pacific Ocean through the Panama Canal.',
        'Geographers divide the islands into the Greater Antilles (Cuba, Jamaica, Hispaniola — shared by Haiti and the Dominican Republic — and Puerto Rico), the Lesser Antilles (the smaller eastern island chain from the Virgin Islands down to Grenada), and the Lucayan Archipelago (the Bahamas and Turks and Caicos, in the Atlantic but grouped with the Caribbean region).',
      ]}
      sections={[
        {
          heading: 'Greater Antilles, Lesser Antilles, and the mainland coast',
          paragraphs: [
            'The Greater Antilles are the four large islands in the northern Caribbean: Cuba (the largest Caribbean island), Jamaica, Hispaniola, and Puerto Rico. The Lesser Antilles form the curved eastern chain of smaller islands — including Antigua and Barbuda, Dominica, Saint Lucia, Barbados, and Grenada — separating the Caribbean Sea from the Atlantic.',
            'The mainland shore runs from Mexico’s Yucatán Peninsula down the Central American coast (Belize, Guatemala, Honduras, Nicaragua, Costa Rica, Panama) and along northern South America (Colombia and Venezuela). Capitals such as Mexico City, Bogotá, and Caracas sit inland, so their markers on the locator map are away from the coast; the table notes say so where that applies.',
          ],
        },
        {
          heading: 'How to use this map',
          paragraphs: [
            'Each numbered marker is plotted at the approximate coordinates of that place’s capital, so the map shows relative positions rather than coastlines or borders. Download it as an SVG or print the page for a classroom handout. For blank outlines you can label yourself, use the printable blank North America and world maps linked below.',
          ],
        },
      ]}
      faqs={[
        {
          question: 'How many countries are in the Caribbean?',
          answer:
            'There are 13 sovereign island nations in the Caribbean: Antigua and Barbuda, the Bahamas, Barbados, Cuba, Dominica, the Dominican Republic, Grenada, Haiti, Jamaica, Saint Kitts and Nevis, Saint Lucia, Saint Vincent and the Grenadines, and Trinidad and Tobago. Mainland countries with a Caribbean coast and island territories such as Puerto Rico are listed separately in the tables above.',
        },
        {
          question: 'What is the largest island in the Caribbean?',
          answer:
            'Cuba is the largest Caribbean island, followed by Hispaniola (shared by Haiti and the Dominican Republic), Jamaica, and Puerto Rico. Together these four form the Greater Antilles.',
        },
        {
          question: 'Where is the Caribbean Sea?',
          answer:
            'The Caribbean Sea lies southeast of the Gulf of Mexico, south of Florida and Cuba, west of the Lesser Antilles island chain, and north of the South American coast. The Panama Canal connects it to the Pacific Ocean.',
        },
        {
          question: 'Is the Bahamas in the Caribbean Sea?',
          answer:
            'The Bahamas archipelago sits in the Atlantic Ocean, north of Cuba and east of Florida, rather than in the Caribbean Sea itself. It is grouped with the Caribbean region for political, cultural, and economic purposes, so it is included in the island nations table.',
        },
        {
          question: 'What is the capital of Puerto Rico?',
          answer:
            'San Juan is the capital of Puerto Rico, a US territory in the Greater Antilles, east of the Dominican Republic. The US Virgin Islands, another US territory, have their capital at Charlotte Amalie on Saint Thomas.',
        },
      ]}
      relatedLinks={[
        { href: '/maps/blank/north-america/', label: 'Blank North America map' },
        { href: '/maps/blank/world/', label: 'Blank world map' },
        { href: '/maps/mediterranean-sea/', label: 'Mediterranean Sea map' },
        { href: '/tools/what-country-am-i-in/', label: 'What Country Am I In?' },
        { href: '/tools/distance-between-cities/', label: 'Distance Between Cities' },
      ]}
    />
  );
}
