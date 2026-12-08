import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BuyButton } from "@/components/landing/buy-button";
import { Footer } from "@/components/landing/footer";
import { FamilyBar, Nav } from "@/components/landing/nav";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

type QA = { readonly q: string; readonly a: string };
type Crumb = { href: string; label: string };

/** Long-form guide styling: headings, lists, tables and links in the site's voice. */
export const PROSE =
  "max-w-[720px] text-[16.5px] leading-[1.75] text-ink-muted [&_a]:text-ink [&_a]:underline [&_a]:decoration-line-strong [&_a]:underline-offset-4 hover:[&_a]:decoration-ink [&_h2]:mt-16 [&_h2]:font-display [&_h2]:text-[30px] [&_h2]:leading-[1.15] [&_h2]:font-bold [&_h2]:tracking-[-0.03em] [&_h2]:text-ink [&_h2:first-child]:mt-0 [&_h3]:mt-8 [&_h3]:text-[19px] [&_h3]:font-semibold [&_h3]:text-ink [&_li]:pl-1.5 [&_ol]:mt-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_p]:mt-4 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:mt-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_:not(pre)>code]:rounded-[6px] [&_:not(pre)>code]:bg-well [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.86em] [&_:not(pre)>code]:text-ink [&_:not(pre)>code]:[overflow-wrap:anywhere]";

export const faqLd = (faq: readonly QA[]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const breadcrumbLd = (crumbs: Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ href: "/", label: SITE.name }, ...crumbs].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${SITE.url}${c.href === "/" ? "" : c.href}` })),
});

export function JsonLd({ graph }: { graph: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }}
    />
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="contents print:hidden">
        <FamilyBar />
        <Nav />
      </div>
      <main className="relative">
        <div className="dot-field pointer-events-none absolute inset-x-0 top-0 h-[520px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_0%,black_15%,transparent_75%)] print:hidden" />
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">{children}</div>
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </>
  );
}

export function Hero({ crumbs, kicker, note, title, lead }: { crumbs: Crumb[]; kicker: string; note: string; title: React.ReactNode; lead: React.ReactNode }) {
  return (
    <header className="max-w-3xl pt-14 print:hidden">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-ink-muted">
          {crumbs.map((c, i) => (
            <li key={c.href} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {i === crumbs.length - 1 ? (
                <span className="text-ink" aria-current="page">
                  {c.label}
                </span>
              ) : (
                <Link href={c.href} className="transition-colors hover:text-ink">
                  {c.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <p className="mt-8 flex flex-wrap items-center gap-2.5 font-mono text-[12.5px]">
        <span className="font-semibold tracking-[0.14em] text-ember-text uppercase">{kicker}</span>
        <span className="h-px w-6 bg-line-strong/50" />
        <span className="text-ink-muted">{note}</span>
      </p>
      <h1 className="mt-5 font-display text-[44px] leading-[1.02] font-bold tracking-[-0.045em] text-balance text-ink sm:text-[62px]">{title}</h1>
      <div className="mt-6 max-w-2xl text-[17.5px] leading-relaxed text-pretty text-ink-muted">{lead}</div>
    </header>
  );
}

/** The guide, with the Notifile card beside it. */
export function WithAside({ children, aside }: { children: React.ReactNode; aside: { title: string; text: string; href: string; label: string } }) {
  return (
    <div className="mt-32 grid gap-16 print:hidden lg:grid-cols-[1fr_320px]">
      <article className={cn(PROSE, "min-w-0")}>{children}</article>
      <aside className="min-w-0 lg:pt-2">
        <div className="rounded-[24px] bg-raised p-6 lg:sticky lg:top-24">
          <Image src="/logo.png" unoptimized alt="" width={52} height={52} className="drop-shadow-[0_8px_20px_rgba(252,132,27,.3)]" />
          <p className="mt-5 text-[19px] leading-snug font-semibold tracking-[-0.02em] text-ink">{aside.title}</p>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-muted">{aside.text}</p>
          <BuyButton compact className="mt-5" />
          <Link href={aside.href} className="mt-1.5 block py-1.5 text-[13.5px] text-ink-muted transition-colors hover:text-ink">
            {aside.label}
          </Link>
        </div>
      </aside>
    </div>
  );
}

export function FaqSection({ title, faq }: { title: string; faq: readonly QA[] }) {
  return (
    <section className="mt-32 grid gap-12 print:hidden lg:grid-cols-[0.8fr_1.2fr]" aria-label="Questions">
      <h2 className="font-display text-[38px] leading-[1.05] font-bold tracking-[-0.04em] text-ink">
        {title}
        <br />
        <span className="text-ink-muted/80">questions</span>
      </h2>
      <div className="space-y-2">
        {faq.map((it) => (
          <details key={it.q} className="group rounded-[14px] bg-raised px-5 open:pb-1">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 py-4 text-left text-[15.5px] font-medium text-ink marker:content-none [&::-webkit-details-marker]:hidden">
              <span>{it.q}</span>
              <ChevronDown aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-5 text-[14.5px] leading-relaxed text-ink-muted">{it.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function LinkGrid({ label, items }: { label: string; items: { href: string; title: string; text: string }[] }) {
  return (
    <section className="mt-32 print:hidden">
      <p className="font-mono text-[12px] font-semibold tracking-[0.12em] text-ink-muted uppercase">{label}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((t) => (
          <Link key={t.href} href={t.href} className="group rounded-[20px] bg-raised p-6 transition-colors hover:bg-well">
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-ink">{t.title}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{t.text}</p>
            <p className="mt-5 font-mono text-[12px] text-ember-text transition-transform group-hover:translate-x-0.5">Open →</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* Guide helpers */

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-[18px] bg-raised">
      <table className="w-full text-[14px]">
        <thead>
          <tr className="font-mono text-[10.5px] tracking-[0.14em] text-ink-muted uppercase">
            {head.map((h, i) => (
              <th key={h} className={i ? "px-5 py-3 text-right font-semibold" : "px-5 py-3 text-left font-semibold"}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line">
              {r.map((c, j) => (
                <td key={j} className={j ? "px-5 py-3 text-right text-ink tabular" : "px-5 py-3 text-ink"}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Source({ children }: { children: React.ReactNode }) {
  return <p className="!mt-3 font-mono !text-[11.5px] !text-ink-muted">Source: {children}</p>;
}

/** A short, quotable answer box at the top of a guide (for AI overviews and featured snippets). */
export function Answer({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[18px] bg-raised px-6 py-5 not-prose">
      <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ember-text uppercase">Short answer</p>
      <p className="mt-2 text-[17px] leading-relaxed font-medium text-ink">
        <span className="sr-only">{q} </span>
        {children}
      </p>
    </div>
  );
}
