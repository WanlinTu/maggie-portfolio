import type { Metadata } from 'next';
import './globals.css';
import PlayfulAtmosphere from '@/components/PlayfulAtmosphere';

export const metadata: Metadata = {
  metadataBase: new URL('https://maggie-tu-applied-ai-portfolio.cosmicgoby11.chatgpt.site'),
  title: { default: 'Maggie Tu — Applied AI & Data Science', template: '%s | Maggie Tu' },
  description: 'Maggie Tu connects applied AI research, data engineering, and business analytics to turn complex information into clearer decisions.',
  openGraph: { title: 'Maggie Tu — Applied AI & Data Science', description: 'Technical curiosity. Business perspective. Thoughtful AI.', type: 'website' },
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><PlayfulAtmosphere/><div className="site-content"><a href="#main" className="skip-link">Skip to content</a>{children}</div></body></html>;
}
