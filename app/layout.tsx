import type { Metadata, Viewport } from 'next';
import { Frank_Ruhl_Libre } from 'next/font/google';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { META, SITE } from '@/content/head';
import structuredData from '@/content/structured-data.json';
import { BootScripts } from '@/components/boot/BootScripts';
import './globals.css';
import './design.css';

// Applies a saved light or dark choice before first paint. Reads localStorage only. Writes nothing.
const THEME_SCRIPT =
  '(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();';

// Self-hosted at build time by next/font. No requests to Google at runtime.
// Fraunces, Source Serif 4 and Source Sans 3 are subset to the characters the site renders by
// scripts/font-subset.mjs (prebuild), from the upstream variable fonts in fonts/. The same weights
// as before; scripts/check-font-coverage.mjs fails the build if the text ever outgrows a subset.
const fraunces = localFont({
  src: [
    { path: './fonts/fraunces-normal.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/fraunces-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-fraunces',
  display: 'swap',
  // next/font/local would measure the file's default instance (Black, wght 900) and size the fallback
  // too wide. 'Fraunces Fallback' in app/design.css keeps the metrics next/font/google used before.
  adjustFontFallback: false,
  fallback: ['Fraunces Fallback'],
});
// Body and UI faces: Source Serif 4 and Source Sans 3, subset the same way. Their licence reserves
// the name "Source" for unmodified fonts, so the subsets are renamed "Article Serif" and "Article Sans"
// (scripts/font-subset.mjs). The licence texts ship in public/fonts/.
// Both are preloaded: the hero subtitle (serif italic), the first section (serif) and the eyebrow,
// timeline labels and reading time (sans) are on the first screen.
const articleSerif = localFont({
  src: [
    { path: './fonts/article-serif-normal.woff2', weight: '400 600', style: 'normal' },
    { path: './fonts/article-serif-italic.woff2', weight: '400 600', style: 'italic' },
  ],
  variable: '--font-article-serif',
  display: 'swap',
  // Metric-matched fallbacks live in app/design.css, with the values next/font/google generated.
  adjustFontFallback: false,
  fallback: ['Article Serif Fallback'],
});
const articleSans = localFont({
  // Two separate weights, as before: a request for 500 still resolves to the 400 face.
  src: [
    { path: './fonts/article-sans-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/article-sans-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-article-sans',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Article Sans Fallback'],
});
const frankRuhl = Frank_Ruhl_Libre({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500'],
  variable: '--font-frank-ruhl',
  display: 'swap',
  // Hebrew only: lazy, never preloaded.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.canonical),
  title: SITE.title,
  description: META.description,
  authors: [{ name: META.author }],
  // Strings, so the output is byte-for-byte the original value (Next would reorder the robots directives).
  robots: META.robots,
  icons: {
    icon: SITE.icons.map((icon) => ({ url: icon.href, sizes: icon.sizes })),
    apple: SITE.appleIcon,
  },
  openGraph: {
    type: 'article',
    siteName: META['og:site_name'],
    title: META['og:title'],
    description: META['og:description'],
    locale: META['og:locale'],
    images: [
      {
        url: META['og:image'],
        type: META['og:image:type'],
        width: Number(META['og:image:width']),
        height: Number(META['og:image:height']),
        alt: META['og:image:alt'],
      },
    ],
    publishedTime: META['article:published_time'],
    modifiedTime: META['article:modified_time'],
    authors: [META['article:author']],
  },
  twitter: {
    card: 'summary_large_image',
    title: META['twitter:title'],
    description: META['twitter:description'],
    images: [{ url: META['twitter:image'], alt: META['twitter:image:alt'] }],
  },
};

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${articleSerif.variable} ${articleSans.variable} ${frankRuhl.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Next drops the trailing slash on the site root, so these two are written by hand to match the original. */}
        <link rel="canonical" href={SITE.canonical} />
        <meta property="og:url" content={META['og:url']} />
        {/* Structured data, word for word from the original (content/structured-data.json). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <BootScripts />
      </head>
      <body>{children}</body>
    </html>
  );
}
