import React from 'react';
import { Metadata } from 'next';
import { WorksheetPage, WorksheetGroup } from '@/components/maps/WorksheetPage';
import { buildCanonicalUrl, SITE_CONFIG } from '@/lib/seo/metadata';

const TITLE = 'World Map Worksheet: Label 195 Countries (Printable Quiz + Answer Key)';

export const metadata: Metadata = {
  title: `${TITLE} | ${SITE_CONFIG.name}`,
  description:
    'Free printable world map worksheet: label 195 countries (193 UN member states plus Vatican City and Palestine) on a blank outline map, grouped by continent with answer key.',
  keywords: [
    'world map worksheet',
    'label the countries worksheet',
    'blank world map quiz',
    'printable world geography worksheet',
    '195 countries map test',
  ],
  alternates: { canonical: buildCanonicalUrl('/maps/blank/world/worksheet') },
  openGraph: {
    locale: 'en_US',
    images: [{ url: 'https://geomapsuite.com/og-image.png', width: 1200, height: 630, alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps' }],
    title: `${TITLE} | ${SITE_CONFIG.name}`,
    description:
      'Label 195 countries on a printable blank world map, grouped by continent, with a full numbered answer key.',
    url: buildCanonicalUrl('/maps/blank/world/worksheet'),
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

/**
 * The 195-country basis used across GeoMap Suite: the 193 UN member states
 * plus the two UN observer states, Vatican City and Palestine. Grouped by
 * continent (UN geoscheme, simplified); transcontinental countries are
 * listed once, with their main region.
 */
const COUNTRIES_BY_CONTINENT: Record<string, string[]> = {
  Africa: [
    'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabo Verde',
    'Cameroon', 'Central African Republic', 'Chad', 'Comoros', 'Republic of the Congo',
    "Côte d'Ivoire", 'DR Congo', 'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea',
    'Eswatini', 'Ethiopia', 'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau',
    'Kenya', 'Lesotho', 'Liberia', 'Libya', 'Madagascar', 'Malawi', 'Mali', 'Mauritania',
    'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Niger', 'Nigeria', 'Rwanda',
    'São Tomé and Príncipe', 'Senegal', 'Seychelles', 'Sierra Leone', 'Somalia',
    'South Africa', 'South Sudan', 'Sudan', 'Tanzania', 'Togo', 'Tunisia', 'Uganda',
    'Zambia', 'Zimbabwe',
  ],
  Asia: [
    'Afghanistan', 'Armenia', 'Azerbaijan', 'Bahrain', 'Bangladesh', 'Bhutan', 'Brunei',
    'Cambodia', 'China', 'Cyprus', 'Georgia', 'India', 'Indonesia', 'Iran', 'Iraq',
    'Israel', 'Japan', 'Jordan', 'Kazakhstan', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Lebanon',
    'Malaysia', 'Maldives', 'Mongolia', 'Myanmar', 'Nepal', 'North Korea', 'Oman',
    'Pakistan', 'Palestine', 'Philippines', 'Qatar', 'Saudi Arabia', 'Singapore',
    'South Korea', 'Sri Lanka', 'Syria', 'Tajikistan', 'Thailand', 'Timor-Leste',
    'Türkiye', 'Turkmenistan', 'United Arab Emirates', 'Uzbekistan', 'Vietnam', 'Yemen',
  ],
  Europe: [
    'Albania', 'Andorra', 'Austria', 'Belarus', 'Belgium', 'Bosnia and Herzegovina',
    'Bulgaria', 'Croatia', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France',
    'Germany', 'Greece', 'Hungary', 'Iceland', 'Ireland', 'Italy', 'Latvia',
    'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Moldova', 'Monaco',
    'Montenegro', 'Netherlands', 'North Macedonia', 'Norway', 'Poland', 'Portugal',
    'Romania', 'Russia', 'San Marino', 'Serbia', 'Slovakia', 'Slovenia', 'Spain',
    'Sweden', 'Switzerland', 'Ukraine', 'United Kingdom', 'Vatican City',
  ],
  'North America': [
    'Antigua and Barbuda', 'Bahamas', 'Barbados', 'Belize', 'Canada', 'Costa Rica',
    'Cuba', 'Dominica', 'Dominican Republic', 'El Salvador', 'Grenada', 'Guatemala',
    'Haiti', 'Honduras', 'Jamaica', 'Mexico', 'Nicaragua', 'Panama',
    'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines',
    'Trinidad and Tobago', 'United States',
  ],
  'South America': [
    'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Guyana',
    'Paraguay', 'Peru', 'Suriname', 'Uruguay', 'Venezuela',
  ],
  Oceania: [
    'Australia', 'Fiji', 'Kiribati', 'Marshall Islands', 'Micronesia', 'Nauru',
    'New Zealand', 'Palau', 'Papua New Guinea', 'Samoa', 'Solomon Islands', 'Tonga',
    'Tuvalu', 'Vanuatu',
  ],
};

export default function WorldWorksheetPage() {
  const groups: WorksheetGroup[] = Object.entries(COUNTRIES_BY_CONTINENT).map(
    ([continent, countries]) => ({
      heading: continent,
      items: countries.map((name) => ({ name, detail: continent })),
    })
  );

  return (
    <WorksheetPage
      h1="World Map Worksheet: Label 195 Countries"
      intro={[
        'A free printable world geography worksheet: label 195 countries on the blank world outline below. The count follows the standard basis used across GeoMap Suite — the 193 UN member states plus the two UN observer states, Vatican City and Palestine. Dependent territories are not counted as separate items.',
        'The numbered list is grouped by continent so the quiz can be taken one continent at a time or as a full 195-country challenge. Print this page for a clean handout; the answer key starts on a fresh page. For a larger map, download the blank world map in PDF, SVG, or PNG from the parent page.',
      ]}
      instructions={[
        'Write your name, the date, and leave the score blank for grading.',
        'For each numbered country, write its number inside the correct boundary on the blank map. Microstates (for example Monaco, Vatican City, and Nauru) can be numbered in the margin with a leader line.',
        'Transcontinental countries such as Russia, Türkiye, and Egypt appear once, under their main region in the list.',
        'Check your work against the answer key at the end. For a shorter quiz, score one continent at a time.',
      ]}
      mapSlug="world"
      mapName="World"
      groups={groups}
      sibling={{ href: '/maps/blank/united-states/worksheet/', label: 'US states worksheet (50 states + DC)' }}
      amazonContext="world"
      answerKeyNote="The labeled map and numbered key below match the quiz numbering exactly, continent by continent."
    />
  );
}
