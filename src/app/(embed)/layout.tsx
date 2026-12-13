import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css';

/**
 * Embed root layout — deliberately bare.
 *
 * No header/footer, no Google Analytics, no consent banner, no Adsterra
 * popunder, no ads: embed iframes must load zero cookies/trackers so they
 * are safe on school and classroom sites. Keep it that way.
 */

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'GeoMap Suite Embed',
  robots: { index: false, follow: true },
};

export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={inter.variable}>
      <body className="bg-white text-[#1a1a18] antialiased">{children}</body>
    </html>
  );
}
