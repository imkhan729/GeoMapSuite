import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { getAllTools } from '@/lib/tools/registry';
import { BLANK_MAP_COUNT } from '@/data/maps/blank-map-count';
import { NotFoundContent } from '@/components/layout/NotFoundContent';

/**
 * Global 404 for unmatched URLs. Required because the app has multiple
 * root layouts ((site) with chrome/analytics, (embed) bare), so there is
 * no single layout to compose a 404 from. No analytics/ads here.
 */

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: '404 — Geographic Coordinate Not Found | GeoMap Suite',
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-US" className={inter.variable}>
      <body className="flex min-h-dvh flex-col bg-[#fcfbf9] text-[#1a1a18] antialiased">
        <Header toolCount={getAllTools().length} blankMapCount={BLANK_MAP_COUNT} />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <NotFoundContent />
        </main>
        <Footer />
      </body>
    </html>
  );
}
