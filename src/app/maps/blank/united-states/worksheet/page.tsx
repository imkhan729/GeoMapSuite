import React from 'react';
import { Metadata } from 'next';
import { getAllStates } from '@/data/states/states-registry';
import { WorksheetPage, WorksheetGroup } from '@/components/maps/WorksheetPage';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';

const TITLE = 'US States Map Worksheet: Label the 50 States (Printable Quiz + Answer Key)';

export const metadata: Metadata = {
  title: `${TITLE} | ${SITE_CONFIG.name}`,
  description:
    'Free printable US map worksheet: label all 50 states plus Washington, DC on a blank outline map. Numbered quiz grouped by region with a full answer key and capitals.',
  keywords: [
    'us states map worksheet',
    'label the 50 states worksheet',
    'blank us map quiz',
    'printable states worksheet',
    '50 states map test',
  ],
  alternates: { canonical: buildCanonicalUrl('/maps/blank/united-states/worksheet') },
  openGraph: {
    locale: 'en_US',
    images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    title: `${TITLE} | ${SITE_CONFIG.name}`,
    description:
      'Label all 50 states plus Washington, DC on a printable blank US map. Numbered quiz with answer key and state capitals.',
    url: buildCanonicalUrl('/maps/blank/united-states/worksheet'),
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

const REGION_ORDER = ['Northeast', 'South', 'Midwest', 'West'] as const;

export default function UnitedStatesWorksheetPage() {
  const states = getAllStates();
  const groups: WorksheetGroup[] = REGION_ORDER.map((region) => ({
    heading: `${region} states`,
    items: states
      .filter((s) => s.region === region && s.slug !== 'district-of-columbia')
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((s) => ({
        name: s.name,
        detail: `capital ${s.capital} (${s.postalCode})`,
      })),
  })).filter((g) => g.items.length > 0);
  groups.push({
    heading: 'Bonus: federal district',
    items: [{ name: 'Washington, DC (district)', detail: 'capital of the United States (DC)' }],
  });

  return (
    <WorksheetPage
      h1="US States Map Worksheet: Label the 50 States"
      intro={[
        'A free printable geography worksheet: label all 50 US states — plus Washington, DC as a bonus 51st item — on the blank outline map below. The numbered list is grouped by Census region (Northeast, South, Midwest, West) so students can work region by region or tackle the whole map at once.',
        'Print this page and the quiz prints as a clean handout; the answer key starts on a fresh page so you can hold it back for grading. For a larger map, download the blank US map in PDF, SVG, or PNG from the parent page and print it alongside the numbered list.',
      ]}
      instructions={[
        'Write your name, the date, and leave the score blank for grading.',
        'For each numbered state in the list, write its number inside the correct state boundary on the blank map. Small northeastern states can be numbered in the margin with a leader line.',
        'Washington, DC is the bonus item 51 — it is a federal district, not a state, but it is on the map and worth one point.',
        'Check your work against the answer key at the end, which also lists every state capital.',
      ]}
      mapSlug="united-states"
      mapName="United States"
      groups={groups}
      sibling={{ href: '/maps/blank/world/worksheet/', label: 'World map worksheet (195 countries)' }}
      amazonContext="us"
      answerKeyNote="The labeled map and numbered key below match the quiz numbering exactly. Capitals are included so the key doubles as a study sheet for a follow-up capitals quiz."
    />
  );
}
