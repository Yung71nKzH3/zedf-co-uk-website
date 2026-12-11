import type { Metadata } from 'next';
import { Inter, Lora, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

const lora = Lora({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-quote',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://fons.zedf.co.uk'),
  title: {
    default: 'Fons | Bespoke Open Source Build Studio — fons.zedf.co.uk',
    template: 'Fons | %s',
  },
  description:
    'Bespoke apps, sites, and tools built for free with full source ownership. Self-host for free or choose simple managed hosting & upkeep.',
  keywords: [
    'Fons',
    'ZEDF',
    'Bespoke App',
    'Free App Build',
    'Open Source Studio',
    'Managed Hosting',
    'Next.js',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: 'https://fons.zedf.co.uk',
    title: 'Fons | Bespoke Open Source Build Studio',
    description:
      'Bespoke apps built for free—you own the code. Self-host anytime or let us handle hosting and updates.',
    siteName: 'Fons by ZEDF',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Fons',
  alternateName: 'Fons by ZEDF',
  url: 'https://fons.zedf.co.uk',
  description:
    'Bespoke apps, sites, and tools built for free with full source ownership. Self-host for free or choose simple managed hosting & upkeep.',
  email: 'contact@zedf.co.uk',
  areaServed: 'Worldwide',
  priceRange: '£0',
  parentOrganization: {
    '@type': 'Organization',
    name: 'ZEDF',
    url: 'https://www.zedf.co.uk',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${lora.variable}`}>
      <body
        className="font-sans antialiased bg-[#0c1422] text-slate-100 custom-scrollbar selection:bg-cyan-500/30 selection:text-cyan-200"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-cyan-400 focus:text-slate-950 focus:font-mono focus:font-bold focus:text-sm focus:rounded-lg focus:shadow-[0_0_20px_rgba(6,182,212,0.8)] focus:outline-none focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
