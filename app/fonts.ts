import localFont from 'next/font/local';

/** Display serif for headings. Self-hosted, Latin subset; Chinese text falls back to the system Song typeface. */
export const display = localFont({
  src: './fonts/newsreader-latin.woff2',
  variable: '--font-display',
  weight: '200 800',
  display: 'swap',
});
