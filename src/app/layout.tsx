import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Mona_Sans, Mr_Dafoe } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { CustomCursor } from "@/components/CustomCursor";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeScript } from "@/components/ThemeScript";
import { site, siteUrl } from "@/data/site";

// Heavy condensed caps and body text (variable weight and width)
const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

// Serif capitals for emphasis words
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Brush script for the lime handwritten words and signature
const dafoe = Mr_Dafoe({
  variable: "--font-dafoe",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} · ${site.title}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.name, url: site.links.github }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} · ${site.title}`,
    description: site.description,
    url: "/",
  },
  twitter: {
    card: "summary",
    creator: site.xHandle,
    title: `${site.name} · ${site.title}`,
    description: site.description,
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: "#f4f4ed",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${mona.variable} ${instrument.variable} ${dafoe.variable}`}
    >
      <head>
        <ThemeScript />
        {/* Without JavaScript, show content that would otherwise wait for its reveal animation */}
        <noscript>
          <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh bg-bg font-sans text-fg antialiased">
        <a
          href="#main"
          className="sr-only z-[300] rounded-md bg-accent px-4 py-2 font-bold uppercase text-accent-contrast focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Providers>
          <SiteHeader />
          <main id="main" className="overflow-x-clip">
            {children}
          </main>
          <SiteFooter />
          <CustomCursor />
        </Providers>
      </body>
    </html>
  );
}
