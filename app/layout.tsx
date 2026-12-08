import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { DEVELOPER, SITE } from "@/lib/site";
import "./globals.css";

// System fonts first (SF Pro, SF Pro Rounded, SF Mono, as the design system asks); these cover everything else.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Runs before first paint, so the theme never flashes. Dark is the primary theme: light only when chosen.
// ?theme=light|dark overrides, handy for previews and screenshots.
const themeScript = `(function(){try{var q=new URLSearchParams(location.search).get('theme');var t=q||localStorage.getItem('theme');if(t!=='light')document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}})()`;

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: "Notifile for Mac",
    alternateName: ["Notifile", "Notifile Mac app", "notifile.app"],
    url: SITE.url,
    publisher: { "@id": `${SITE.url}/#org` },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#org`,
    name: "Notifile",
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    email: SITE.email,
    founder: { "@type": "Person", name: DEVELOPER.name, sameAs: DEVELOPER.socials.map((s) => s.url) },
    sameAs: DEVELOPER.socials.map((s) => s.url),
  },
];

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s | Notifile" },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: DEVELOPER.name, url: DEVELOPER.socials[0].url }],
  creator: DEVELOPER.name,
  keywords: [
    "notification history Mac",
    "see old notifications Mac",
    "recover deleted notifications Mac",
    "Notification Center history",
    "notification manager macOS",
    "notification inbox Mac",
    "missed notifications Mac",
    "2FA code history Mac",
    "deleted WhatsApp messages Mac",
    "notification log Mac",
  ],
  category: "productivity",
  alternates: { canonical: "/" },
  openGraph: { title: SITE.title, description: SITE.description, url: SITE.url, siteName: SITE.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description, creator: DEVELOPER.socials[0].handle },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f15" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </head>
      <body className="min-h-full overflow-x-clip">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
