import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/landing/footer";
import { FamilyBar, Nav } from "@/components/landing/nav";
import { SITE } from "@/lib/site";

const title = "Terms of Sale";
const description = "Notifile's terms of sale: all sales are final, what to check before you buy, and how to get help if something isn't working.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <>
      <FamilyBar />
      <Nav />
      <main className="mx-auto max-w-[720px] px-6 pt-20">
        <p className="font-mono text-[12.5px] font-semibold tracking-wider text-ember-text">TERMS OF SALE</p>
        <h1 className="mt-5 font-display text-[46px] leading-[1.04] font-bold tracking-[-0.04em] text-ink">
          All sales are <span className="text-ember-text">final.</span>
        </h1>
        <p className="mt-4 text-[17px] text-ink-muted">Please read this before you buy.</p>

        <div className="mt-14 space-y-12 text-[16px] leading-relaxed text-ink-muted [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_h2]:font-display [&_h2]:text-[24px] [&_h2]:font-bold [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_p]:mt-3">
          <section>
            <h2 id="refunds" className="scroll-mt-24">Refunds</h2>
            <p>
              All sales are final. Notifile is a digital product delivered instantly, with a licence key that can&apos;t be taken back once it&apos;s issued. We therefore do not
              offer refunds, returns or exchanges. That includes a change of mind, an unused licence, a Mac or setup that doesn&apos;t meet the requirements below, and features
              that work differently from what you expected.
            </p>
          </section>
          <section>
            <h2 id="requirements" className="scroll-mt-24">Before you buy</h2>
            <p>
              Notifile needs {SITE.minOS}, on Apple silicon or Intel, and Full Disk Access to read Notification Center&apos;s database. Ask, thread summaries and the written
              daily summary need macOS 26 with Apple Intelligence turned on; without it, Ask falls back to plain search. Notifile files notifications after they arrive; it
              can&apos;t stop or change banners. Please check the <Link href="/#faq">FAQ</Link> before you buy.
            </p>
          </section>
          <section>
            <h2>If something isn&apos;t working</h2>
            <p>
              Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Most problems are a macOS setting, usually Full Disk Access, and are quick to fix. We&apos;ll help you get
              it working.
            </p>
            <p>Nothing here limits rights you have under mandatory consumer law where you live.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
