import type { Metadata, Viewport } from "next";
import { Fraunces, Source_Sans_3, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import { AuthModal } from "@/components/AuthModal";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Ticker } from "@/components/Ticker";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

// Display: Fraunces (expressive, high-contrast serif). Reading: Source Serif 4. UI: Source Sans 3.
const display = Fraunces({ subsets: ["latin", "latin-ext"], variable: "--nf-display", display: "swap", axes: ["opsz", "SOFT"] });
const serif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  variable: "--nf-serif",
  display: "swap",
  style: ["normal", "italic"],
  axes: ["opsz"],
});
const ui = Source_Sans_3({ subsets: ["latin", "latin-ext"], variable: "--nf-ui", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/", types: { "application/rss+xml": `${SITE_URL}/rss/` } },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title: `${SITE_NAME} | ${SITE_TAGLINE}`, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", site: "@ether_world", creator: "@ether_world" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a09" },
  ],
};

// Runs before first paint so a saved theme never flashes the wrong palette.
const themeInit = `try{
var t=localStorage.getItem('ew-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;
var s=localStorage.getItem('ew-text-size');if(['sm','md','lg','xl'].indexOf(s)>-1)document.documentElement.dataset.textSize=s;
}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${ui.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          Skip to content
        </a>
        <Header />
        <Ticker />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <AuthModal />
        {/* Analytics & Monetization: Umami + Google Analytics 4 + AdSense */}
        {process.env.NODE_ENV === "production" && (
          <>
            <Script
              strategy="lazyOnload"
              src="https://analytics.eipsinsight.com/script.js"
              data-website-id="12f24e3f-73c6-4685-bc47-2904b7b17c32"
            />
            <Script strategy="lazyOnload" src="https://www.googletagmanager.com/gtag/js?id=G-LSLZRYEW38" />
            <Script id="ga4-init" strategy="lazyOnload">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-LSLZRYEW38');`}
            </Script>
            <Script
              strategy="lazyOnload"
              crossOrigin="anonymous"
              src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1430925999720527"
            />
          </>
        )}
      </body>
    </html>
  );
}
