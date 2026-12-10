import type { Metadata } from 'next';
import './globals.css';
import '@/components/chengdu-scroll.css';
import ChengduScroll from '@/components/ChengduScroll';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://wanlintu.github.io/maggie-portfolio/'),
  title: { default: 'Maggie Tu — Applied AI engineer', template: '%s | Maggie Tu' },
  description: 'Maggie Tu builds LLM systems that are allowed to touch facts, and makes sure they cannot invent them.',
  openGraph: { title: 'Maggie Tu — Applied AI engineer', description: 'AI systems that cannot make things up.', type: 'website' },
  robots: { index: Boolean(process.env.NEXT_PUBLIC_SITE_URL), follow: Boolean(process.env.NEXT_PUBLIC_SITE_URL) },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><div className="site-content"><a href="#main" className="skip-link">Skip to content</a>{children}</div><ChengduScroll /></body></html>;
}
