import { ChevronDown } from "lucide-react";
import { FAQ, SITE } from "@/lib/site";

/** Native details so every question and answer is in the HTML for crawlers. */
export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-32 sm:px-6 sm:pt-40">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="font-mono text-[12.5px] font-semibold tracking-wider text-ember-text">15</p>
          <h2 className="mt-5 font-display text-[42px] leading-[1.05] font-bold tracking-[-0.04em] text-ink">
            Questions,
            <br />
            <span className="text-ink-muted/80">answered.</span>
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-muted">
            Something else? Email{" "}
            <a href={`mailto:${SITE.email}`} className="text-ink underline decoration-line-strong underline-offset-4">
              {SITE.email}
            </a>
            . A person answers.
          </p>
        </div>

        <div className="space-y-10">
          {FAQ.map((g) => (
            <div key={g.group}>
              <p className="mb-3 font-mono text-[12px] font-semibold tracking-[0.12em] text-ink-muted uppercase">{g.group}</p>
              <div className="space-y-2">
                {g.items.map((it) => (
                  <details key={it.q} className="group rounded-[14px] bg-raised px-5 open:pb-1">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 py-4 text-left text-[15.5px] font-medium text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                      <span>{it.q}</span>
                      <ChevronDown aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="pb-5 text-[14.5px] leading-relaxed text-ink-muted">{it.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
