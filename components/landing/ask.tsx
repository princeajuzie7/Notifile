"use client";

import { ArrowUp, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSeen } from "@/lib/use-scale";
import { cn } from "@/lib/utils";
import { AppMark, Chapter, Section } from "./primitives";

type Source = { mark: string; who: string; body: string; when: string };
const QA: { q: string; read: number; a: string; sources: Source[] }[] = [
  {
    q: "What was the last code Chase sent?",
    read: 4,
    a: "482 915, from Chase in Messages just now. Codes like this usually expire within 10 minutes.",
    sources: [{ mark: "messages", who: "Chase", body: "Your Chase sign-in code is 482915. Don't share it with anyone.", when: "now" }],
  },
  {
    q: "What did I miss since 8 PM?",
    read: 23,
    a: "Tolu asked if you're still on for Saturday at 6, and PayPal says Ada Obi sent you $240.00. Claude Code is waiting for your input. The other 19 were group chat, likes and promotions.",
    sources: [
      { mark: "whatsapp", who: "Tolu", body: "Are we still on for Saturday at 6? I'll book the table", when: "3m ago" },
      { mark: "paypal", who: "PayPal", body: "You received $240.00 USD from Ada Obi", when: "8:56 PM" },
      { mark: "claude", who: "Claude Code", body: "Claude is waiting for your input", when: "5m ago" },
    ],
  },
  {
    q: "Any money in or out today?",
    read: 5,
    a: "Two in and one out. $240.00 from Ada Obi on PayPal, a $1,284.50 Stripe payout on its way, and an $84.20 debit card purchase at Whole Foods on your Bank of America card.",
    sources: [
      { mark: "paypal", who: "PayPal", body: "You received $240.00 USD from Ada Obi", when: "8:56 PM" },
      { mark: "stripe", who: "Stripe", body: "Payout of $1,284.50 is on its way to your bank", when: "7:30 AM" },
      { mark: "bankofamerica", who: "Bank of America", body: "Debit card purchase of $84.20 at WHOLE FOODS MARKET", when: "9:28 PM" },
    ],
  },
  {
    q: "What did Tolu say?",
    read: 5,
    a: "Tolu asked whether you're still on for Saturday at 6 and offered to book the table. One earlier message was unsent, and Notifile kept it.",
    sources: [{ mark: "whatsapp", who: "Tolu", body: "Are we still on for Saturday at 6? I'll book the table", when: "3m ago" }],
  },
];

/** Ask Notifile: questions about anything you were sent, answered on the Mac, pointing back to the notifications behind the answer. */
export function Ask() {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"idle" | "reading" | "writing" | "done">("idle");
  const [len, setLen] = useState(0);
  const { ref, seen } = useSeen<HTMLDivElement>(0.4);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const qa = QA[i];

  const ask = (n: number) => {
    if (timer.current) clearInterval(timer.current);
    setI(n);
    setLen(0);
    setPhase("reading");
    setTimeout(() => {
      setPhase("writing");
      let k = 0;
      const text = QA[n].a;
      timer.current = setInterval(() => {
        k += 3;
        setLen(Math.min(k, text.length));
        if (k >= text.length) {
          if (timer.current) clearInterval(timer.current);
          setPhase("done");
        }
      }, 22);
    }, 900);
  };

  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => ask(0), 250);
    return () => clearTimeout(t);
  }, [seen]);
  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  return (
    <Section id="ask">
      <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:sticky lg:top-28">
          <Chapter n="06" kicker="Ask Notifile" title="Ask about anything" soft="you were sent.">
            <p>
              &ldquo;What was the last code Chase sent?&rdquo; &ldquo;What did I miss since 8 PM?&rdquo; Ask in plain English, and the answer is written on your Mac from your own
              notifications, with the ones it used right underneath.
            </p>
            <p>Busy threads get a one-line gist too. Press ⌘K from any screen.</p>
          </Chapter>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-[13px] text-ink-muted">
            <span className="inline-flex h-9 items-center gap-2 rounded-full bg-raised pr-3.5 pl-1.5 rim">
              <Image src="/brands/apple-intelligence.webp" alt="" width={24} height={24} className="size-6" />
              Apple Intelligence, on-device
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-full bg-raised px-3.5 rim">
              <Search className="size-3.5" /> Plain search without it
            </span>
          </div>
        </div>

        <div ref={ref} className="overflow-hidden rounded-[28px] border border-line bg-raised">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <Image src="/logo.png" unoptimized alt="" width={22} height={22} />
              <span className="text-[13.5px] font-semibold text-ink">Ask Notifile</span>
            </div>
            <span className="font-mono text-[11px] text-ink-faint">⌘K</span>
          </div>

          <div className="min-h-[400px] space-y-5 p-5 sm:p-6">
            <div className="flex justify-end">
              <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-[85%] rounded-[18px] rounded-br-[6px] bg-well px-4 py-2.5 text-[15px] text-ink">
                {qa.q}
              </motion.p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-[13px]">
                <Image src="/logo.png" unoptimized alt="" width={18} height={18} />
                <span className="font-semibold text-ink">Notifile</span>
                <span className="text-ink-faint">{phase === "reading" ? `Reading ${qa.read} notifications…` : phase === "idle" ? "" : `Read ${qa.read} notifications`}</span>
              </div>
              <p className="mt-2.5 min-h-[78px] text-[16.5px] leading-relaxed text-ink">
                {qa.a.slice(0, len)}
                {(phase === "writing" || phase === "reading") && <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-[caret_1s_steps(1)_infinite] bg-ember" />}
              </p>
              <AnimatePresence>
                {phase === "done" && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-1.5">
                    <p className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-ink-faint uppercase">From</p>
                    {qa.sources.map((s, k) => (
                      <motion.div
                        key={s.who + k}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0, transition: { delay: k * 0.08 } }}
                        className="flex items-center gap-2.5 rounded-[12px] bg-surface px-3 py-2 rim"
                      >
                        <AppMark mark={s.mark || undefined} name={s.who} size={24} />
                        <span className="shrink-0 text-[13px] font-semibold text-ink">{s.who}</span>
                        <span className="min-w-0 flex-1 truncate text-[13px] text-ink-muted">{s.body}</span>
                        <span className="shrink-0 text-[11px] text-ink-faint">{s.when}</span>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="border-t border-line p-4 sm:p-5">
            <div className="flex flex-wrap gap-1.5">
              {QA.map((x, n) => (
                <button
                  key={x.q}
                  onClick={() => ask(n)}
                  className={cn("h-8 rounded-full px-3 text-[13px] transition-colors", n === i ? "bg-ink text-surface" : "bg-well text-ink hover:bg-line")}
                >
                  {x.q}
                </button>
              ))}
            </div>
            <div className="mt-3 flex h-12 items-center gap-3 rounded-[14px] bg-surface pr-2 pl-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--ember)_55%,transparent)]">
              <span className="flex-1 text-[14.5px] text-ink-faint">Ask about anything you were sent</span>
              <span className="flex size-8 items-center justify-center rounded-full bg-well text-ink-muted">
                <ArrowUp className="size-4" />
              </span>
            </div>
            <p className="mt-2.5 px-1 text-[11.5px] text-ink-faint">
              Answered on this Mac by Apple Intelligence. Nothing leaves it.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
