"use client";

import { Database, Globe, Laptop } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useEffect, useRef, useState } from "react";
import { NOTES } from "@/lib/categories";
import { useVisible } from "@/lib/use-scale";
import { SPIN } from "./buy-button";
import { AppMark, Chapter, Section } from "./primitives";

const LEDGER: [string, string][] = [
  ["Reads", "Notification Center's database, read-only"],
  ["Writes", "One SQLite file in Application Support"],
  ["Filing", "Rules on your Mac. No model, no network"],
  ["Ask and summaries", "Apple Intelligence, on-device"],
  ["Account", "None"],
  ["Analytics on your notifications", "None"],
  ["History", "Kept as long as you choose"],
  ["Deleting", "Any notification, app or time range, with Undo"],
  ["Leaving", "Export to CSV, or delete everything in one click"],
];

export function Privacy() {
  const { ref, visible } = useVisible<HTMLDivElement>(0.3);
  const [events, setEvents] = useState<{ id: number; i: number }[]>([]);
  const [stored, setStored] = useState(9527);
  const n = useRef(0);

  useEffect(() => {
    if (!visible) return;
    const t = setInterval(() => {
      const id = n.current++;
      setEvents((e) => [...e.slice(-4), { id, i: id % NOTES.length }]);
      setTimeout(() => setStored((s) => s + 1), 1400);
    }, 1100);
    return () => clearInterval(t);
  }, [visible]);

  return (
    <Section id="privacy">
      <Chapter n="13" kicker="Privacy" title="Your notifications are the most private thing on your Mac." soft="They stay on it.">
        <p>
          Codes, bank alerts, messages from people you love. Notifile reads them on your Mac, files them on your Mac, and keeps them in one file on your Mac. There&apos;s no
          account to make and no cloud to sync to.
        </p>
      </Chapter>

      <div ref={ref} className="relative mt-12 grid overflow-hidden rounded-[28px] border border-line sm:h-[380px] sm:grid-cols-[1.25fr_1fr]">
        {/* This Mac */}
        <div className="relative h-[390px] bg-raised sm:h-auto">
          <p className="absolute top-5 left-5 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted sm:left-6">
            <Laptop className="size-3.5" /> THIS MAC
          </p>
          <div className="absolute inset-y-0 left-5 flex w-[62%] flex-col justify-center gap-2 sm:left-6 sm:w-[260px]">
            <AnimatePresence initial={false}>
              {events.map((e) => {
                const ev = NOTES[e.i];
                return (
                  <motion.div
                    key={e.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 170, scale: 0.6, transition: { duration: 0.6, ease: [0.4, 0, 1, 1] } }}
                    className="flex h-9 w-fit max-w-full items-center gap-2 rounded-full bg-surface py-1 pr-3.5 pl-1.5 text-[12px] whitespace-nowrap text-ink rim"
                  >
                    <AppMark mark={ev.mark} size={22} className="!rounded-full" />
                    <span className="font-medium">{ev.title}</span>
                    <span className="truncate text-ink-muted">{ev.body}</span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          <div className="absolute top-1/2 right-5 flex -translate-y-1/2 flex-col items-center sm:right-10">
            <div className="relative">
              <span className="absolute -inset-6 animate-[breathe_1.1s_ease-in-out_infinite] rounded-full bg-ember/20 blur-2xl" />
              <div className="relative flex h-[92px] w-[76px] flex-col justify-between rounded-[12px] bg-surface p-3 shadow-[var(--shadow-card)] rim sm:h-[104px] sm:w-[86px]">
                <Database className="size-5 text-ember-text" />
                <div>
                  <p className="font-mono text-[9.5px] font-semibold text-ink">notifile</p>
                  <p className="font-mono text-[9.5px] text-ink-muted">.sqlite</p>
                </div>
              </div>
            </div>
            <p className="mt-4 font-mono text-[11px] text-ink-muted tabular">
              <NumberFlow value={stored} spinTiming={SPIN} /> filed
            </p>
            <p className="hidden font-mono text-[10px] text-ink-faint sm:block">~/Library/Application Support</p>
          </div>
        </div>

        {/* the border */}
        <div className="pointer-events-none absolute inset-y-0 left-[55.5%] hidden w-px border-l-2 border-dashed border-line-strong/40 sm:block" />
        <span className="absolute top-1/2 left-[55.5%] z-10 hidden -translate-x-1/2 -translate-y-1/2 rotate-90 bg-surface px-2 font-mono text-[10px] font-semibold tracking-[0.2em] whitespace-nowrap text-ink-muted sm:block">
          NOTHING CROSSES THIS LINE
        </span>

        {/* The internet */}
        <div className="relative flex h-[300px] flex-col items-center justify-center border-t-2 border-dashed border-line-strong/40 bg-surface sm:h-auto sm:border-t-0">
          <p className="absolute top-5 right-6 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted">
            THE INTERNET <Globe className="size-3.5" />
          </p>
          <p className="font-display text-[110px] leading-none font-bold tracking-[-0.06em] text-ink tabular sm:text-[132px]">0</p>
          <p className="mt-3 font-mono text-[12px] font-semibold tracking-[0.18em] text-ember-text">NOTIFICATIONS UPLOADED</p>
        </div>
      </div>

      <div className="mt-4 grid gap-x-12 rounded-[28px] border border-line px-5 py-6 font-mono text-[12.5px] sm:grid-cols-2 sm:px-8">
        {LEDGER.map(([l, r]) => (
          <div key={l} className="flex min-h-10 items-center gap-2 py-1.5 text-ink">
            <span className="shrink-0 text-ink-muted">{l}</span>
            <span className="flex-1 translate-y-[3px] border-b border-dotted border-line-strong/50" />
            <span className="text-right font-semibold">{r}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}
