import type { Metadata } from 'next';
import Script from 'next/script';
import { Bricolage_Grotesque, Handjet, Kalam } from 'next/font/google';
import { site } from '@/data/site';
import './globals.css';

const sans = Bricolage_Grotesque({
  variable: '--font-sans',
  subsets: ['latin'],
  axes: ['opsz', 'wdth'],
});

const pixel = Handjet({
  variable: '--font-pixel',
  subsets: ['latin'],
});

const hand = Kalam({
  variable: '--font-hand',
  subsets: ['latin'],
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  title: `${site.name}, ${site.role.toLowerCase()}`,
  description: `${site.role} di ${site.city}.`,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${sans.variable} ${pixel.variable} ${hand.variable}`} suppressHydrationWarning>
      <body>
        {/* layar pembuka cuma sekali per sesi, dan ga muncul kalau user minta gerakan dikurangi */}
        <Script id="pembuka" strategy="beforeInteractive">
          {"try{if(sessionStorage.getItem('pembuka')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.pembuka='skip'}catch(e){}"}
        </Script>
        {children}
      </body>
    </html>
  );
}
