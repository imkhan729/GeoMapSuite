import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { GlobalErrorHandler } from '@/components/common/GlobalErrorHandler';
import { ConsentBanner } from '@/components/common/ConsentBanner';
import { AdsterraPopunder } from '@/components/common/AdsterraPopunder';
import { SITE_CONFIG } from '@/lib/seo/metadata';
import { generateSiteJsonLd } from '@/lib/seo/jsonld';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

const OG_IMAGE = {
  url: 'https://geomapsuite.com/og-image.png',
  width: 1200,
  height: 630,
  alt: 'GeoMap Suite — Free Map Tools & Printable Blank Maps',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: {
    default: `${SITE_CONFIG.name} — Free Map Tools & Blank Maps`,
    template: '%s',
  },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.name,
  authors: [{ name: SITE_CONFIG.author, url: SITE_CONFIG.domain }],
  generator: 'Next.js',
  keywords: [
    'geographic tools',
    'map radius tool',
    'map area calculator',
    'distance between places',
    'gps coordinate converter',
    'blank map library',
    'us county map',
    'geodesic distance',
    'isochrone map',
  ],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-96.png', type: 'image/png', sizes: '96x96' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_CONFIG.domain,
    title: `${SITE_CONFIG.name} — High-Precision Geographic Tools`,
    description: SITE_CONFIG.description,
    siteName: SITE_CONFIG.name,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.name} — High-Precision Geographic Tools`,
    description: SITE_CONFIG.description,
    creator: SITE_CONFIG.twitterHandle,
    images: [OG_IMAGE.url],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteSchema = generateSiteJsonLd();

  return (
    <html lang="en-US" className={inter.variable}>
      <head>
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-1GTRYQ05CC" />
        <script
          dangerouslySetInnerHTML={{
            // Consent Mode: everything denied by default BEFORE config.
            // A previously stored choice (ConsentBanner) is re-applied
            // synchronously so returning visitors keep their setting.
            // Advertising (Adsterra) is consent-gated the same way.
            __html: [
              'window.dataLayer = window.dataLayer || [];',
              'function gtag(){dataLayer.push(arguments);}',
              "gtag('consent', 'default', {",
              "  ad_storage: 'denied',",
              "  ad_user_data: 'denied',",
              "  ad_personalization: 'denied',",
              "  analytics_storage: 'denied',",
              '  wait_for_update: 500,',
              '});',
              'try {',
              "  if (window.localStorage.getItem('gms-consent-v2') === 'granted') {",
              "    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });",
              "  } else if (window.localStorage.getItem('gms-analytics-consent') === 'granted') {",
              "    gtag('consent', 'update', { analytics_storage: 'granted' });",
              '  }',
              '} catch (e) {}',
              "gtag('js', new Date());",
              "gtag('config', 'G-1GTRYQ05CC');",
            ].join('\n'),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-[#fcfbf9] text-[#1a1a18] antialiased selection:bg-[#7c6a4f] selection:text-white">
        <GlobalErrorHandler />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <AdsterraPopunder />
        <ConsentBanner />
      </body>
    </html>
  );
}
