"use client";

import NumberFlow from "@number-flow/react";
import { Moon, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { SPIN } from "./buy-button";
import { AppMark, Chapter, Section } from "./primitives";

const AWAY = [
  { min: 10, matters: 1, noise: 4 },
  { min: 20, matters: 2, noise: 11 },
  { min: 30, matters: 3, noise: 19 },
  { min: 60, matters: 4, noise: 36 },
];
const ITEMS = [
  { mark: "messages", who: "Chase", body: "Sign-in code 482 915", color: "var(--cat-codes)" },
  { mark: "whatsapp", who: "Tolu", body: "Are we still on for Saturday at 6?", color: "var(--cat-people)" },
  { mark: "calendar", who: "Design review", body: "Starts in 10 minutes", color: "var(--cat-urgent)" },
  { mark: "paypal", who: "PayPal", body: "You received $240.00 from Ada Obi", color: "var(--cat-money)" },
];
const TIMES = ["5:00 PM", "6:00 PM", "7:00 PM", "9:00 PM"];

export function Away() {
  const [a, setA] = useState(2);
  const [time, setTime] = useState(1);
  const [shown, setShown] = useState(true);
  const s = AWAY[a];

  return (
    <Section id="away">
      <Chapter n="05" kicker="Away and end of day" title="Step away. Come back to a summary," soft="not a pile.">
        <p>
          Leave your Mac for a while and come back to one glass card: what matters on top, the noise counted below. At the end of the day, one notification sums the whole
          thing up, and quiet days send nothing.
        </p>
      </Chapter>

      <div className="mt-14 grid gap-4 lg:grid-cols-2">
        {/* While you were away */}
        <div className="overflow-hidden rounded-[28px] border border-line bg-raised">
          <div className="relative h-[440px] overflow-hidden">
            <Image src="/wallpaper.webp" alt="" fill sizes="600px" className="object-cover opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/10" />
            <AnimatePresence mode="wait">
              {shown && (
                <motion.div
                  key={a}
                  // Glass never fades: Safari can leave a backdrop-filter element stuck at opacity 0. It slides in, clipped by the wallpaper.
                  initial={{ x: 420 }}
                  animate={{ x: 0 }}
                  exit={{ x: 420, transition: { duration: 0.22, ease: "easeIn" } }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="banner-glass absolute top-5 right-5 left-5 rounded-[22px] p-5 sm:left-auto sm:w-[340px]"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-medium text-white/60">While you were away · {s.min < 60 ? `${s.min} min` : "1 hour"}</p>
                    <button onClick={() => setShown(false)} aria-label="Dismiss" className="flex size-6 items-center justify-center rounded-full bg-white/10">
                      <X className="size-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 font-display text-[26px] leading-tight font-bold tracking-[-0.02em]">
                    {s.matters} thing{s.matters === 1 ? "" : "s"} matter.
                  </p>
                  <div className="mt-4 space-y-2">
                    {ITEMS.slice(0, s.matters).map((it) => (
                      <div key={it.who} className="flex items-center gap-2.5 rounded-[12px] bg-white/[0.06] px-2.5 py-2">
                        <AppMark mark={it.mark} size={26} />
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-semibold">{it.who}</p>
                          <p className="truncate text-[12px] text-white/65">{it.body}</p>
                        </div>
                        <span className="ml-auto size-1.5 shrink-0 rounded-full" style={{ background: it.color }} />
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 border-t border-white/10 pt-3 text-[12.5px] text-white/55">
                    <span className="font-semibold text-white/80 tabular">{s.noise}</span> more were noise. Filed, not lost.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            {!shown && (
              <button onClick={() => setShown(true)} className="banner-glass absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-4 py-2 text-[13px]">
                Come back to the Mac
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
            <div>
              <p className="text-[15px] font-semibold text-ink">While you were away</p>
              <p className="text-[13px] text-ink-muted">How long counts as away is yours to pick.</p>
            </div>
            <Segmented
              options={AWAY.map((x) => (x.min < 60 ? `${x.min}m` : "1h"))}
              value={a}
              onChange={(i) => {
                setA(i);
                setShown(true);
              }}
            />
          </div>
        </div>

        {/* End-of-day summary */}
        <div className="overflow-hidden rounded-[28px] border border-line bg-raised">
          <div className="dot-field relative h-[440px] overflow-hidden bg-surface p-5">
            <motion.div
              key={time}
              initial={{ y: -120 }}
              animate={{ y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="frost flex gap-3 rounded-[18px] p-3.5"
            >
              <Image src="/logo.png" unoptimized alt="" width={38} height={38} className="size-[38px]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-[13.5px] font-semibold text-ink">Your day: 2 still need you</span>
                  <span className="text-[11px] text-ink-faint">{TIMES[time]}</span>
                </div>
                <p className="line-clamp-2 text-[13px] leading-snug text-ink-muted">
                  62 came in, 32% above usual. A code from Chase and a message from Tolu are still waiting.
                </p>
              </div>
            </motion.div>

            <div className="mt-4 rounded-[20px] bg-raised p-5 shadow-[var(--shadow-card)] rim">
              <div className="flex items-center gap-2 text-[13.5px]">
                <Moon className="size-4 text-ink-muted" />
                <span className="font-semibold text-ink">Your day</span>
                <span className="text-ink-faint">· {TIMES[time]}</span>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink">
                You have a code from Chase and a message from Tolu waiting. A payment from Ada Obi and a payout from Stripe came in. The rest was group chat and promotions.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 sm:grid-cols-4">
                {[
                  { v: 62, l: "today, 32% above usual", ember: false },
                  { v: 2, l: "still need you", ember: true },
                  { t: "1h 07m", l: "longest quiet" },
                  { t: "App Store", l: "loudest, 10×" },
                ].map((x) => (
                  <div key={x.l}>
                    <p className={cn("font-display text-[22px] font-bold tracking-[-0.02em] tabular", x.ember ? "text-ember-text" : "text-ink")}>
                      {x.v !== undefined ? <NumberFlow value={x.v} spinTiming={SPIN} /> : x.t}
                    </p>
                    <p className="text-[11.5px] leading-snug text-ink-muted">{x.l}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11.5px] text-ink-faint">Written on this Mac by Apple Intelligence.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
            <div>
              <p className="text-[15px] font-semibold text-ink">End-of-day summary</p>
              <p className="text-[13px] text-ink-muted">Off by default. Days under 5 notifications send nothing.</p>
            </div>
            <Segmented options={TIMES.map((t) => t.replace(":00", ""))} value={time} onChange={setTime} />
          </div>
        </div>
      </div>
    </Section>
  );
}

export function Segmented({ options, value, onChange }: { options: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <div className="flex rounded-full bg-well p-1" role="radiogroup">
      {options.map((o, i) => (
        <button
          key={o}
          role="radio"
          aria-checked={value === i}
          onClick={() => onChange(i)}
          className={cn("relative h-7 min-w-11 rounded-full px-2.5 font-mono text-[12px] font-medium transition-colors", value === i ? "text-ink" : "text-ink-muted hover:text-ink")}
        >
          {value === i && <motion.span layoutId={`seg-${options.join()}`} className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_3px_rgb(0_0_0/0.2)]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative">{o}</span>
        </button>
      ))}
    </div>
  );
}
