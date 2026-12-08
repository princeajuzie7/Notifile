"use client";

import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { AppMark, Chapter, MacWindow, Section } from "./primitives";

// Spots on the Brief screenshot (percent of the window), each with what it is.
const PINS = [
  { x: 33.5, y: 13.5, title: "Your day", body: "At the end of the day, two or three sentences on what came in, written on your Mac." },
  { x: 31.5, y: 50.5, title: "What needs you", body: "One line: how many things need you, and how many came in that can wait." },
  { x: 54, y: 63, title: "The day as a ribbon", body: "Every notification a tick, ember where it mattered. The longest quiet stretch is shaded." },
  { x: 31.5, y: 81, title: "Tick it off", body: "Each thing that needs you, newest first. Copy a code in one click, or jump to the thread." },
  { x: 31.5, y: 93, title: "Ask about anything", body: "Questions about what you were sent, answered on your Mac with the notifications behind them." },
  { x: 6.5, y: 34, title: "Every category", body: "Inbox, Matters and each smart category, with today's count. ⌘1 to ⌘5 to move between screens." },
];

export function Brief() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <Section id="brief">
      <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <Chapter n="04" kicker="The Brief" title="Open your Mac to what needs you." soft="Not a mailbox.">
          <p>
            The Brief is home. Instead of a wall of banners, it shows the few things that need you today as a list you tick off, the day so far as one line, and a place to
            ask about anything you were sent.
          </p>
        </Chapter>
        <NeedsYou />
      </div>

      <div className="relative mt-14">
        <MacWindow name="brief" alt="Notifile's Brief: 10 things need you, 45 others came in today and can wait, with the day as a ribbon and a list to tick off" />
        {PINS.map((p, i) => (
          <button
            key={p.title}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            aria-label={p.title}
            className="absolute hidden -translate-x-1/2 -translate-y-1/2 sm:block"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <span className={cn("absolute inset-0 animate-ping rounded-full bg-ember/50", active !== null && active !== i && "hidden")} />
            <span
              className={cn(
                "relative flex size-7 items-center justify-center rounded-full font-mono text-[12px] font-bold shadow-[0_4px_14px_rgb(0_0_0/0.4)] transition-colors",
                active === i ? "bg-ember text-on-ember" : "bg-frost text-[#12131c]",
              )}
            >
              {i + 1}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PINS.map((p, i) => (
          <div
            key={p.title}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className={cn("flex gap-3.5 rounded-[18px] border p-4 transition-colors", active === i ? "border-ember/50 bg-ember-soft/40" : "border-line bg-raised")}
          >
            <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold", active === i ? "bg-ember text-on-ember" : "bg-well text-ink")}>
              {i + 1}
            </span>
            <div>
              <p className="text-[15px] font-semibold text-ink">{p.title}</p>
              <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-muted">{p.body}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

const NEEDS = [
  { id: "chase", mark: "messages", who: "Chase", kind: "Codes", color: "var(--cat-codes)", code: "482 915", when: "Just now" },
  { id: "tolu", mark: "whatsapp", who: "Tolu", kind: "People", color: "var(--cat-people)", body: "Are we still on for Saturday at 6?", when: "3 min ago" },
  { id: "gh", mark: "github", who: "GitHub Actions", kind: "Builds", color: "var(--cat-builds)", body: "Build failed on main", when: "3:05 PM" },
  { id: "pp", mark: "paypal", who: "PayPal", kind: "Money", color: "var(--cat-money)", body: "You received $240.00 from Ada Obi", when: "8:56 PM" },
];

/** A working copy of the Brief's list: tick things off, copy the code. */
function NeedsYou() {
  const [done, setDone] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const left = NEEDS.length - done.length;
  return (
    <div className="rounded-[24px] border border-line bg-raised p-4 sm:p-5">
      <div className="flex items-baseline justify-between px-1">
        <p className="font-display text-[22px] font-bold tracking-[-0.02em] text-ink">
          {left === 0 ? "You're clear." : left === 1 ? "One thing needs you." : `${left} things need you.`}
        </p>
        {done.length > 0 && (
          <button onClick={() => setDone([])} className="text-[12.5px] text-ink-muted hover:text-ink">
            Reset
          </button>
        )}
      </div>
      <div className="mt-3 space-y-1">
        <AnimatePresence initial={false}>
          {NEEDS.filter((n) => !done.includes(n.id)).map((n) => (
            <motion.div
              key={n.id}
              layout
              exit={{ opacity: 0, x: 30, transition: { duration: 0.25 } }}
              className="flex items-center gap-3 rounded-[14px] bg-surface px-3 py-2.5 rim"
            >
              <button
                onClick={() => setDone((d) => [...d, n.id])}
                aria-label={`Tick off ${n.who}`}
                className="group flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-line-strong/70 transition-colors hover:border-ember hover:bg-ember"
              >
                <Check className="size-3 text-on-ember opacity-0 group-hover:opacity-100" strokeWidth={3} />
              </button>
              <AppMark mark={n.mark} size={30} />
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline gap-2 text-[13.5px]">
                  <span className="font-semibold text-ink">{n.who}</span>
                  <span className="text-[12px] font-medium" style={{ color: n.color }}>
                    {n.kind}
                  </span>
                </p>
                {n.code ? (
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(n.code.replace(" ", ""));
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1400);
                    }}
                    className="mt-1 inline-flex items-center gap-2 rounded-[7px] bg-well px-2 py-0.5 font-mono text-[14px] font-semibold tracking-[1.5px] text-ink"
                  >
                    {n.code}
                    {copied ? <Check className="size-3 text-ember-text" /> : <Copy className="size-3 text-ink-muted" />}
                  </button>
                ) : (
                  <p className="truncate text-[13px] text-ink-muted">{n.body}</p>
                )}
              </div>
              <span className="hidden shrink-0 text-[11.5px] text-ink-faint sm:block">{n.when}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {left === 0 && <p className="px-1 py-6 text-center text-[14px] text-ink-muted">Nothing else needs you today. The rest is filed.</p>}
      </div>
    </div>
  );
}
