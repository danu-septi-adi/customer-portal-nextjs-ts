import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['500', '600', '700', '800'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '600'],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://market.compastian.com';

export const viewport: Viewport = {
  themeColor: '#07090D',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Compastian Marketfront — Marketplace Produk Digital & Jasa Aplikasi',
    template: '%s | Compastian Marketfront',
  },
  description:
    'Marketplace multi-toko Compastian Group: 10 toko & 200+ produk digital, aplikasi gratis bebas iklan (D-Slim, TVKu, Ketuk2x, MyNotes), jasa pembuatan web & aplikasi, rekomendasi AI, dan chat nego 2 arah.',
  keywords: [
    'Compastian Group',
    'Compastian Marketfront',
    'marketplace produk digital',
    'jasa pembuatan website Surabaya',
    'jasa pembuatan aplikasi Android',
    'D-Slim',
    'TVKu',
    'Ketuk2x',
    'Next.js 16',
    'NestJS MongoDB',
  ],
  authors: [{ name: 'Compastian Group', url: SITE_URL }],
  creator: 'Compastian Group',
  publisher: 'Compastian Group',
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/brand/favicon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    alternateLocale: ['en_US'],
    url: SITE_URL,
    siteName: 'Compastian Marketfront',
    title: 'Compastian Marketfront — 10 Toko & 200+ Solusi Digital',
    description:
      'Aplikasi gratis bebas iklan, jasa pembuatan website/aplikasi/bot, rekomendasi AI, dan chat nego 2 arah langsung dengan toko.',
    images: [
      {
        url: '/brand/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Compastian Marketfront — Marketplace Produk Digital & Jasa Aplikasi',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Compastian Marketfront — 10 Toko & 200+ Solusi Digital',
    description:
      'Aplikasi gratis bebas iklan, jasa pembuatan sistem, rekomendasi AI & chat nego 2 arah.',
    images: ['/brand/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  other: {
    'geo.region': 'ID-JI',
    'geo.placename': 'Surabaya',
    'geo.position': '-7.2575;112.7521',
    ICBM: '-7.2575, 112.7521',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Compastian Group',
      url: SITE_URL,
      logo: `${SITE_URL}/brand/favicon-512.png`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Surabaya',
        addressRegion: 'Jawa Timur',
        addressCountry: 'ID',
      },
    },
    {
      '@type': 'WebSite',
      name: 'Compastian Marketfront',
      url: SITE_URL,
      inLanguage: 'id-ID',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-[family-name:var(--font-body)] min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
