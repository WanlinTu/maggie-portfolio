import type { Metadata } from 'next';
import './globals.css';

const description = 'Maggie Tu is an applied AI engineer and founder of Qian Logic. She builds AI products with an eye on what customers value and what it costs to deliver.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://wanlintu.github.io/maggie-portfolio/'),
  title: { default: 'Maggie Tu — Applied AI engineer', template: '%s | Maggie Tu' },
  description,
  openGraph: { title: 'Maggie Tu — Applied AI engineer', description, type: 'website' },
  robots: { index: Boolean(process.env.NEXT_PUBLIC_SITE_URL), follow: Boolean(process.env.NEXT_PUBLIC_SITE_URL) },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><div className="site-content"><a href="#main" className="skip-link">Skip to content</a>{children}</div></body></html>;
}
