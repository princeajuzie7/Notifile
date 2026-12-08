import { Ask } from "@/components/landing/ask";
import { Attention } from "@/components/landing/attention";
import { Away } from "@/components/landing/away";
import { Bento } from "@/components/landing/bento";
import { Brief } from "@/components/landing/brief";
import { Faq } from "@/components/landing/faq";
import { Filing } from "@/components/landing/filing";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { How } from "@/components/landing/how";
import { Marquee } from "@/components/landing/marquee";
import { MenuBarSection } from "@/components/landing/menubar";
import { FamilyBar, Nav } from "@/components/landing/nav";
import { Peek } from "@/components/landing/peek";
import { Pricing } from "@/components/landing/pricing";
import { Privacy } from "@/components/landing/privacy";
import { Recap } from "@/components/landing/recap";
import { Unsent } from "@/components/landing/unsent";
import { Why } from "@/components/landing/why";
import { FAQ, FEATURES, SITE, checkoutUrl, currentTier } from "@/lib/site";

export default function Page() {
  const { tier } = currentTier();
  // Server-rendered so a plain HTML fetch sees SoftwareApplication + FAQPage (answers included).
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE.url}/#app`,
        name: SITE.name,
        alternateName: ["Notifile for Mac", "Notifile Mac"],
        publisher: { "@id": `${SITE.url}/#org` },
        url: SITE.url,
        description: SITE.description,
        operatingSystem: SITE.minOS,
        applicationCategory: "UtilitiesApplication",
        softwareVersion: SITE.version,
        downloadUrl: `${SITE.url}${SITE.download}`,
        image: `${SITE.url}/logo.png`,
        screenshot: ["brief", "inbox", "attention", "year"].map((s) => `${SITE.url}/screens/${s}-dark.webp`),
        featureList: FEATURES,
        offers: { "@type": "Offer", price: String(tier.price), priceCurrency: "USD", url: `${SITE.url}${checkoutUrl()}`, availability: "https://schema.org/InStock" },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}/#faq`,
        mainEntity: FAQ.flatMap((g) => g.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } }))),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
      <FamilyBar />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Why />
        <How />
        <Filing />
        <Brief />
        <Away />
        <Ask />
        <Attention />
        <Recap />
        <Peek />
        <Unsent />
        <MenuBarSection />
        <Privacy />
        <Bento />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
