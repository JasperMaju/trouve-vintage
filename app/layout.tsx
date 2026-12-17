import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';

const display = Cormorant_Garamond({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});
const sans = Inter({ variable: '--font-sans', subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://trouvevintage.co'),
  openGraph: {
    title: 'Trouvé Vintage',
    description: 'A considered collection of rare and enduring vintage pieces.',
    images: ['/images/trouve-hillside.jpg'],
  },
  title: 'Trouvé — Luxury vintage, found again',
  description: 'A considered collection of rare and enduring vintage pieces.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable}`}>{children}</body>
    </html>
  );
}
