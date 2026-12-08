import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, Shell } from "@/components/seo";
import { PARTS } from "@/components/tools/registry";
import { SITE } from "@/lib/site";
import { GROUPS, TOOLS } from "@/lib/tools";

const LIVE = TOOLS.filter((t) => PARTS[t.slug]);
const title = "Free Notification Tools for Mac, iPhone & WhatsApp";
const description = `${LIVE.length} free tools: find old Mac notifications, check deleted WhatsApp messages, spot fake code texts, see what notifications cost you and preview your own. No sign-up.`;

export const metadata: Metadata = {
  title: { absolute: `${title} | Notifile` },
  description,
  alternates: { canonical: "/tools" },
  openGraph: { title, description, url: "/tools", siteName: SITE.name, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ToolsIndex() {
  return (
    <Shell>
      <JsonLd
        graph={[
          {
            "@type": "CollectionPage",
            "@id": `${SITE.url}/tools#page`,
            name: title,
            url: `${SITE.url}/tools`,
            description,
            isPartOf: { "@id": `${SITE.url}/#website` },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: LIVE.length,
              itemListElement: LIVE.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE.url}/tools/${t.slug}` })),
            },
          },
        ]}
      />
      <header className="max-w-3xl pt-16">
        <p className="flex flex-wrap items-center gap-2.5 font-mono text-[12.5px]">
          <span className="font-semibold tracking-[0.14em] text-ember-text uppercase">Free tools</span>
          <span className="h-px w-6 bg-line-strong/50" />
          <span className="text-ink-muted">No sign-up · Nothing leaves your browser</span>
        </p>
        <h1 className="mt-5 font-display text-[44px] leading-[1.02] font-bold tracking-[-0.045em] text-balance text-ink sm:text-[64px]">
          Free tools for <span className="text-ink-muted/80">every notification you get.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-[17.5px] leading-relaxed text-ink-muted">
          {LIVE.length} tools from the people who make Notifile. Find notifications your Mac already deleted, check whether a deleted WhatsApp message can still be read,
          spot a fake verification code, see what interruptions cost you, and preview the notifications your own app sends.
        </p>
      </header>

      <nav aria-label="Tool categories" className="sticky top-16 z-10 -mx-4 mt-12 flex gap-1.5 overflow-x-auto bg-surface/80 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        {GROUPS.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="h-8 shrink-0 rounded-full bg-raised px-3.5 text-[13px] leading-8 font-medium text-ink-muted transition-colors hover:text-ink">
            {g.title}
            <span className="ml-1.5 font-mono text-[11px] text-ink-faint">{LIVE.filter((t) => t.group === g.id).length}</span>
          </a>
        ))}
      </nav>

      {GROUPS.map((g) => {
        const tools = LIVE.filter((t) => t.group === g.id);
        if (!tools.length) return null;
        return (
          <section key={g.id} id={g.id} className="scroll-mt-32 pt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
              <h2 className="font-display text-[26px] font-bold tracking-[-0.03em] text-ink">{g.title}</h2>
              <p className="text-[14.5px] text-ink-muted">{g.text}</p>
            </div>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {tools.map((t) => {
                const Preview = PARTS[t.slug].Preview;
                return (
                  <li key={t.slug}>
                    <Link href={`/tools/${t.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-raised transition-colors hover:bg-well">
                      <div className="flex h-[200px] items-center justify-center overflow-hidden border-b border-line px-6" aria-hidden>
                        <Preview />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">{t.name}</h3>
                        <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{t.short}</p>
                        <p className="mt-6 font-mono text-[12px] text-ember-text transition-transform group-hover:translate-x-0.5">Open the tool →</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Shell>
  );
}
