import { Inter, Plus_Jakarta_Sans } from 'next/font/google';

/** Body text: Inter, highly legible at small sizes and in data-heavy UIs. */
export const fontSans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

/**
 * Headings: Plus Jakarta Sans, a friendly geometric sans. Exposed as
 * `font-display` and also behind the legacy `font-serif` class, so the
 * ~160 existing headings pick it up without per-file edits.
 */
export const fontDisplay = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

export const fontVariables = `${fontSans.variable} ${fontDisplay.variable}`;
