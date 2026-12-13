import React from 'react';
import { Metadata } from 'next';
import { RegionReferencePage } from '@/components/maps/RegionReferencePage';
import { MEDITERRANEAN } from '@/data/maps/region-reference';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';

const TITLE = 'Mediterranean Sea Map — Countries & Capitals';
const DESCRIPTION =
  'Mediterranean Sea map reference: every bordering country in Europe, Asia, and Africa with capitals, coordinates, major islands, and a printable locator map.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'mediterranean sea map',
    'map of the mediterranean',
    'mediterranean countries and capitals',
    'countries bordering the mediterranean sea',
    'where is the mediterranean sea',
  ],
  alternates: { canonical: buildCanonicalUrl('/maps/mediterranean-sea') },
  openGraph: {
    locale: 'en_US',
    images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    title: TITLE,
    description: DESCRIPTION,
    url: buildCanonicalUrl('/maps/mediterranean-sea'),
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

export default function MediterraneanSeaMapPage() {
  return (
    <RegionReferencePage
      region={MEDITERRANEAN}
      h1="Mediterranean Sea Map: Countries & Capitals"
      directAnswer="The Mediterranean Sea is the sea between Europe to the north, Africa to the south, and Asia to the east, connected to the Atlantic Ocean by the Strait of Gibraltar and to the Red Sea by the Suez Canal. Twenty-one countries border it (plus Palestine’s Gaza coast and the UK territory of Gibraltar), from Spain and Morocco in the west to Turkey, Syria, Lebanon, Israel, and Egypt in the east. The numbered locator map and tables below list every bordering country with its capital."
      intro={[
        'The Mediterranean covers roughly 2.5 million square kilometers (about 970,000 square miles), stretches about 3,800 kilometers (2,400 miles) from Gibraltar to the Levant coast, and reaches its deepest point at the Calypso Deep in the Ionian Sea, about 5,267 meters (17,280 feet) down. Its name comes from Latin for “in the middle of the land.”',
        'Because it touches three continents, the sea is usually described by shore: the northern (European) shore from Spain to Greece, the eastern (Asian) shore from Turkey to Egypt’s Sinai, and the southern (African) shore from Egypt to Morocco — plus the island nations of Cyprus and Malta.',
      ]}
      sections={[
        {
          heading: 'Major islands and subdivisions of the sea',
          paragraphs: [
            'The largest Mediterranean islands are Sicily and Sardinia (Italy), Cyprus, Corsica (France), and Crete (Greece), followed by the Balearic Islands (Spain: Mallorca, Menorca, Ibiza), Malta, and the Greek Aegean islands. Named subdivisions of the sea include the Alboran Sea (near Gibraltar), the Balearic Sea, the Ligurian Sea, the Tyrrhenian Sea (west of Italy), the Adriatic Sea (between Italy and the Balkans), the Ionian Sea (south of Italy and Greece), the Aegean Sea (between Greece and Turkey), and the Levantine Sea (off Syria, Lebanon, and Israel).',
            'Two narrow passages control entry to the sea: the Strait of Gibraltar between Spain and Morocco in the west, and the Dardanelles between the Aegean and the Sea of Marmara (leading to the Black Sea) in the northeast. The Suez Canal in Egypt, opened in 1869, connects the Mediterranean to the Red Sea and the Indian Ocean.',
          ],
        },
        {
          heading: 'How to use this map',
          paragraphs: [
            'Each numbered marker is plotted at the approximate coordinates of that country’s capital, so the map shows relative positions rather than coastlines or borders; inland capitals such as Madrid, Paris, and Ankara sit away from the shore, as the table notes indicate. Download the map as an SVG or print the page. For blank outlines, use the printable blank Europe, Africa, and world maps linked below.',
          ],
        },
      ]}
      faqs={[
        {
          question: 'Which countries border the Mediterranean Sea?',
          answer:
            'In Europe: Spain, France, Monaco, Italy, Slovenia, Croatia, Bosnia and Herzegovina, Montenegro, Albania, and Greece. In Asia: Turkey, Syria, Lebanon, and Israel (plus Palestine’s Gaza coast). In Africa: Egypt, Libya, Tunisia, Algeria, and Morocco. Cyprus and Malta are island nations in the sea, and Gibraltar is a UK territory at its western entrance.',
        },
        {
          question: 'Where is the Mediterranean Sea?',
          answer:
            'Between Europe (north), Africa (south), and Asia (east). It connects to the Atlantic Ocean through the Strait of Gibraltar between Spain and Morocco, and to the Red Sea through Egypt’s Suez Canal.',
        },
        {
          question: 'What is the largest island in the Mediterranean?',
          answer:
            'Sicily (Italy) is the largest Mediterranean island, followed by Sardinia (Italy), Cyprus, Corsica (France), and Crete (Greece).',
        },
        {
          question: 'How deep is the Mediterranean Sea?',
          answer:
            'Its deepest point is the Calypso Deep in the Ionian Sea, about 5,267 meters (17,280 feet) below the surface. The average depth is roughly 1,500 meters (about 4,900 feet).',
        },
        {
          question: 'Does France border the Mediterranean Sea?',
          answer:
            'Yes — France’s southern coast (the French Riviera, including Nice and Marseille) is on the Mediterranean, even though its capital, Paris, is in the north of the country. The same applies to Spain (capital Madrid) and Turkey (capital Ankara), whose capitals are inland.',
        },
      ]}
      relatedLinks={[
        { href: '/maps/blank/europe/', label: 'Blank Europe map' },
        { href: '/maps/blank/africa/', label: 'Blank Africa map' },
        { href: '/maps/blank/world/', label: 'Blank world map' },
        { href: '/maps/caribbean/', label: 'Caribbean map' },
        { href: '/worksheets/europe-map/', label: 'Europe map worksheet' },
      ]}
    />
  );
}
