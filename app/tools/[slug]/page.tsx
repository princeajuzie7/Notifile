import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbLd, FaqSection, faqLd, Hero, JsonLd, LinkGrid, Shell, WithAside } from "@/components/seo";
import { PARTS } from "@/components/tools/registry";
import { SITE } from "@/lib/site";
import { TOOLS, toolBySlug } from "@/lib/tools";

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map((t) => ({ slug: t.slug }));

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const tool = toolBySlug((await params).slug);
  if (!tool) return {};
  const url = `/tools/${tool.slug}`;
  return {
    title: { absolute: `${tool.title} | Notifile` },
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: url },
    openGraph: { title: tool.title, description: tool.description, url, siteName: SITE.name, type: "website" },
    twitter: { card: "summary_large_image", title: tool.title, description: tool.description },
  };
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const tool = toolBySlug((await params).slug);
  if (!tool || !PARTS[tool.slug]) notFound();
  const { Tool, Guide } = PARTS[tool.slug];
  const url = `${SITE.url}/tools/${tool.slug}`;
  const crumbs = [
    { href: "/tools", label: "Free tools" },
    { href: `/tools/${tool.slug}`, label: tool.name },
  ];
  const related = TOOLS.filter((t) => t.slug !== tool.slug && PARTS[t.slug])
    .sort((a, b) => Number(b.group === tool.group) - Number(a.group === tool.group))
    .slice(0, 8);

  return (
    <Shell>
      <JsonLd
        graph={[
          {
            "@type": "WebPage",
            "@id": `${url}#page`,
            name: tool.title,
            url,
            description: tool.description,
            isAccessibleForFree: true,
            inLanguage: "en",
            isPartOf: { "@id": `${SITE.url}/#website` },
            publisher: { "@id": `${SITE.url}/#org` },
            about: { "@id": `${url}#app` },
            // The lead and the FAQ are the parts written to be read aloud or quoted.
            speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "#lead"] },
          },
          {
            "@type": "WebApplication",
            "@id": `${url}#app`,
            name: tool.name,
            url,
            description: tool.short,
            applicationCategory: tool.category ?? "UtilitiesApplication",
            operatingSystem: "Any",
            browserRequirements: "Requires JavaScript",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            publisher: { "@id": `${SITE.url}/#org` },
          },
          breadcrumbLd(crumbs),
          faqLd(tool.faq),
        ]}
      />
      <Hero crumbs={crumbs} kicker="Free tool" note="No sign-up · Runs in your browser" title={tool.h1} lead={<p id="lead">{tool.lead}</p>} />
      <section aria-label={tool.name} className="mt-12">
        <Tool />
      </section>
      <WithAside aside={tool.aside}>
        <Guide />
      </WithAside>
      <FaqSection title={tool.name} faq={tool.faq} />
      <LinkGrid label="More free tools" items={related.map((t) => ({ href: `/tools/${t.slug}`, title: t.name, text: t.short }))} />
    </Shell>
  );
}
