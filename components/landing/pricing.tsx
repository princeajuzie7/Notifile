"use client";

import NumberFlow from "@number-flow/react";
import { CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { setMacs, useMacs } from "@/lib/macs";
import { FEATURES, MAC_OPTIONS, PRICING, SITE, currentTier } from "@/lib/site";
import { cn } from "@/lib/utils";
import { BuyButton, SPIN } from "./buy-button";

export function Pricing() {
  const { index, tier, next, left } = currentTier();
  const regular = PRICING.tiers[PRICING.tiers.length - 1].price;
  const save = Math.round((1 - tier.price / regular) * 100);
  const macs = useMacs();
  const total = tier.price * macs;

  return (
    <section id="pricing" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-32 sm:px-6 sm:pt-40">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-[12.5px] font-semibold tracking-wider text-ember-text">15</p>
        <h2 className="mt-5 font-display text-[44px] leading-[1.03] font-bold tracking-[-0.04em] text-ink sm:text-[58px]">
          Pay once.
          <br />
          <span className="text-ink-muted/80">Keep every notification.</span>
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-ink-muted">
          ${tier.price} for the first {tier.seats ?? ""} people, then it goes up. No subscription, no account, and every update is included. ${regular} is the regular price.
        </p>
      </div>

      <div className="mx-auto mt-14 grid max-w-[1000px] items-center gap-12 lg:grid-cols-[1.15fr_1fr] [&>*]:min-w-0">
        <div className="rounded-[28px] bg-raised p-2">
          <div className="rounded-[22px] bg-surface p-5 shadow-[0_0_0_1px_var(--line)] sm:p-7">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-semibold text-ink">Notifile for Mac</span>
              <span className="text-[13px] text-ink-muted">One-time payment</span>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <span className="text-[14px] text-ink-muted">Macs</span>
              <div className="flex rounded-full bg-well p-1" role="radiogroup" aria-label="How many Macs">
                {MAC_OPTIONS.map((n) => (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={macs === n}
                    onClick={() => setMacs(n)}
                    className={cn("relative h-8 min-w-10 rounded-full px-3 font-mono text-[13.5px] font-medium tabular transition-colors", macs === n ? "text-on-ember" : "text-ink-muted hover:text-ink")}
                  >
                    {macs === n && <motion.span layoutId="macs-pill" className="absolute inset-0 rounded-full bg-ember" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                    <span className="relative">{n}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-end justify-between">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-[60px] leading-none font-bold tracking-[-0.05em] text-ink tabular">
                    <NumberFlow value={total} prefix="$" spinTiming={SPIN} />
                  </span>
                  {/* NumberFlow renders in shadow DOM, so text-decoration can't reach it; draw the strike. */}
                  <span className="relative font-mono text-[17px] text-ink-muted">
                    <NumberFlow value={regular * macs} prefix="$" spinTiming={SPIN} />
                    <span aria-hidden className="pointer-events-none absolute inset-x-[-2px] top-1/2 h-[1.5px] -translate-y-1/2 rounded-full bg-current" />
                    <span className="sr-only">regular price</span>
                  </span>
                </div>
                <p className="mt-2 text-[14px] text-ink-muted">{macs > 1 ? `${macs} Macs at $${tier.price} each` : "for one Mac, yours to keep"}</p>
              </div>
              {save > 0 && <span className="rounded-full bg-ember-soft px-2.5 py-1 font-mono text-[12px] font-semibold text-ember-text">Save {save}%</span>}
            </div>

            <p className="mt-7 text-[13.5px] font-medium text-ember-text">
              {left !== undefined && left < (tier.seats ?? 0) ? `${left} of ${tier.seats} left at $${tier.price}` : `$${tier.price} for the first ${tier.seats}`}
              {next && `, then $${next.price}`}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {PRICING.tiers.map((t, i) => {
                const done = i < index;
                const now = i === index;
                const filled = t.seats ? Math.min(1, (t.sold ?? 0) / t.seats) : 0;
                return (
                  <div key={t.price}>
                    <div className="h-[5px] overflow-hidden rounded-full bg-well">
                      <div className={cn("h-full rounded-full", done ? "bg-line-strong/50" : "bg-ember")} style={{ width: done ? "100%" : now ? `${Math.max(filled * 100, 4)}%` : "0%" }} />
                    </div>
                    <p className={cn("mt-2.5 font-mono text-[15px] font-semibold tabular", done ? "text-ink-muted line-through" : "text-ink")}>${t.price}</p>
                    <p className={cn("text-[12px]", now ? "font-medium text-ember-text" : "text-ink-muted")}>
                      {done ? "Sold out" : now ? `First ${t.seats}, now` : t.seats ? `Next ${t.seats}` : "Regular"}
                    </p>
                  </div>
                );
              })}
            </div>

            <BuyButton className="mt-8 w-full" />
            <p className="mt-3 text-center text-[12.5px] leading-relaxed text-ink-muted">
              Licence key by email straight away.{" "}
              <a href="/terms#refunds" className="text-ink underline decoration-line-strong underline-offset-2 hover:decoration-ink">
                All sales final
              </a>
              , so check the{" "}
              <a href="/terms#requirements" className="text-ink underline decoration-line-strong underline-offset-2 hover:decoration-ink">
                requirements
              </a>
              .
            </p>

            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[14px] text-ink">
                  <CheckCircle2 className="mt-px size-[17px] shrink-0 text-ember-text" />
                  {f}
                </li>
              ))}
            </ul>
            <p className="mt-7 border-t border-line pt-5 font-mono text-[11.5px] text-ink-muted">{SITE.minOS} · Apple silicon and Intel · No account</p>
          </div>
        </div>

        {/* The receipt is a notification, stacked like the icon's cards. */}
        <div className="relative mx-auto w-full max-w-[380px] pt-6 pb-10">
          <div className="absolute inset-x-6 top-0 h-full rounded-[22px] bg-glass rim" style={{ transform: "translateY(-22px) scale(0.9)" }} />
          <div className="absolute inset-x-3 top-0 h-full rounded-[22px] bg-glass rim" style={{ transform: "translateY(-11px) scale(0.95)" }} />
          <div className="frost relative rounded-[22px] p-5">
            <div className="flex items-center gap-3">
              <Image src="/logo.png" unoptimized alt="" width={40} height={40} />
              <div className="flex-1">
                <p className="text-[14px] font-semibold text-ink">Notifile</p>
                <p className="text-[12px] text-ink-muted">Licence · now</p>
              </div>
              <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-ember-soft px-2 text-[11.5px] font-semibold text-ember-text">
                <span className="size-1.5 rounded-full bg-ember" /> Matters
              </span>
            </div>
            <div className="mt-5 space-y-2 font-mono text-[12.5px] text-ink">
              {[
                [macs > 1 ? `Notifile × ${macs} Macs` : "Notifile × 1 Mac", <NumberFlow key="t" value={total} prefix="$" format={{ minimumFractionDigits: 2 }} spinTiming={SPIN} />],
                ["Updates", "Included"],
                ["Account", "None"],
                ["Cloud", "None"],
              ].map(([l, r], i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-ink-muted">{l}</span>
                  <span>{r}</span>
                </div>
              ))}
            </div>
            <div className="my-4 border-t border-dashed border-line-strong/40" />
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[12.5px] font-semibold text-ink">Total, once</span>
              <NumberFlow value={total} prefix="$" format={{ minimumFractionDigits: 2 }} spinTiming={SPIN} className="font-display text-[28px] font-bold tracking-[-0.03em] text-ink" />
            </div>
            <p className="mt-4 rounded-[10px] bg-well px-3 py-2 text-[12px] text-ink-muted">Filed under Money. Kept forever, like everything else.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
