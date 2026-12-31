import type { Metadata } from 'next';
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

export const metadata: Metadata = {
  title: 'Compastian Marketfront | Marketplace Ecosystem & Digital Products',
  description:
    'Portal katalog dan marketplace Compastian Group — terhubung ke NestJS Catalog API & MongoDB. Jelajahi D-Slim, TVKu, Ketuk2x, MyNotes, dan layanan digital.',
  icons: { icon: '/brand/favicon-512.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-[family-name:var(--font-body)] min-h-screen">{children}</body>
    </html>
  );
}
