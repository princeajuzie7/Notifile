"use client";

import { Check, Copy, CornerDownRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { KIND_ORDER, KINDS } from "@/lib/categories";
import { file } from "@/lib/classifier";
import { cn } from "@/lib/utils";
import { AppMark, Chapter, MattersDot, Section } from "./primitives";

const PRESETS = [
  { app: "Messages", mark: "messages", text: "Your Chase sign-in code is 482915. Don't share it with anyone." },
  { app: "GTBank", text: "Debit: NGN 25,000.00 at SHOPRITE LEKKI on card ending 4411" },
  { app: "WhatsApp", mark: "whatsapp", text: "Tolu: Are we still on for Saturday at 6?" },
  { app: "Slack", mark: "slack", text: "Ifeoma · #launch: pushed the new pricing copy" },
  { app: "Calendar", mark: "calendar", text: "Design review starts in 10 minutes" },
  { app: "Claude Code", mark: "claude", text: "Claude is waiting for your input" },
  { app: "Amazon", mark: "amazon", text: "Your package is out for delivery" },
  { app: "Gmail", mark: "gmail", text: "50% off Figma Professional this week only" },
  { app: "Instagram", mark: "instagram", text: "kemi.designs and 12 others liked your post" },
];

const LADDER = [
  { id: "code", label: "A code near a code word" },
  { id: "money", label: "An amount and a money word" },
  { id: "delivery", label: "Parcels and couriers" },
  { id: "time", label: "Meetings, reminders, deadlines" },
  { id: "builds", label: "Builds, deploys, agents" },
  { id: "promo", label: "Promotions and reactions" },
  { id: "people", label: "A person writing to you" },
  { id: "noisy", label: "An app that's mostly noise" },
];

/** The filing desk: pick a notification or write one, and watch the same rules the app runs decide where it goes. */
export function Filing() {
  const [app, setApp] = useState(PRESETS[0].app);
  const [text, setText] = useState(PRESETS[0].text);
  const [copied, setCopied] = useState(false);
  const r = useMemo(() => file(app, text), [app, text]);
  const K = KINDS[r.kind];
  const Ico = K.icon;
  const mark = PRESETS.find((p) => p.app === app)?.mark;
  const stopped = r.steps.length - 1;

  return (
    <Section id="filing">
      <Chapter n="03" kicker="Smart categories" title="Filed the moment it lands." soft="Codes, Money, People and five more.">
        <p>
          Each notification goes through the same short list of rules, in order. A bank&apos;s sign-in code is a Code before it&apos;s Money. A group chat is People, but
          it can wait. Try one below, or write your own.
        </p>
      </Chapter>

      <div className="mt-14 grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        {/* the input */}
        <div className="rounded-[28px] border border-line bg-raised p-4 sm:p-6">
          <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">Pick one</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.app}
                onClick={() => {
                  setApp(p.app);
                  setText(p.text);
                }}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full pr-3 pl-1 text-[13px] transition-colors",
                  app === p.app && text === p.text ? "bg-ink text-surface" : "bg-well text-ink hover:bg-line",
                )}
              >
                <AppMark mark={p.mark} name={p.app} size={22} className="!rounded-full" />
                {p.app}
              </button>
            ))}
          </div>

          <p className="mt-7 font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">Or write your own</p>
          <div className="mt-3 overflow-hidden rounded-[18px] bg-surface rim focus-within:ring-2 focus-within:ring-ember/50">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-2.5">
              <AppMark mark={mark} name={app} size={24} />
              <input
                value={app}
                onChange={(e) => setApp(e.target.value)}
                aria-label="App name"
                className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-ink outline-none placeholder:text-ink-faint"
                placeholder="App"
              />
              <span className="text-[11.5px] text-ink-faint">now</span>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              aria-label="Notification text"
              className="block w-full resize-none bg-transparent px-4 py-3 text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-faint"
              placeholder="Type a notification…"
            />
          </div>

          {/* the result, as the inbox shows it */}
          <div className="mt-5 flex gap-3 rounded-[18px] bg-surface p-4 shadow-[var(--shadow-card)] rim">
            <span className="w-[3px] shrink-0 self-stretch rounded-full transition-colors" style={{ background: K.color }} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-glass px-2.5 text-[13px] font-semibold text-ink rim">
                  <Ico className="size-3.5" style={{ color: K.color }} />
                  {K.title}
                </span>
                {r.matters ? (
                  <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-ember-soft px-2.5 text-[12.5px] font-semibold text-ember-text">
                    <MattersDot className="size-1.5" /> Matters
                  </span>
                ) : (
                  <span className="inline-flex h-7 items-center rounded-full bg-well px-2.5 text-[12.5px] text-ink-muted">Can wait</span>
                )}
              </div>
              <p className="mt-2.5 text-[14px] text-ink-muted">{r.reason}</p>
              {r.code && (
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(r.code!.replace(" ", ""));
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1400);
                  }}
                  className="mt-3 inline-flex h-11 items-center gap-3 rounded-[10px] bg-well px-4 font-mono text-[20px] font-semibold tracking-[2px] text-ink tabular"
                >
                  {r.code}
                  {copied ? <Check className="size-4 text-ember-text" /> : <Copy className="size-4 text-ink-muted" />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* the rules, in order */}
        <div className="rounded-[28px] border border-line bg-raised p-4 sm:p-6">
          <div className="flex items-baseline justify-between">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">The rules, in order</p>
            <p className="text-[12px] text-ink-faint">first match wins</p>
          </div>
          <div className="mt-4 rounded-[14px] bg-surface px-4 py-3 text-[13px] text-ink-muted rim">
            <span className="font-medium text-ink">Your rules first.</span> &ldquo;Always file WhatsApp as People&rdquo; beats everything below.
          </div>
          <ol className="relative mt-3 space-y-1">
            {LADDER.map((s, i) => {
              const checked = i <= stopped && r.steps[i]?.id === s.id;
              const hit = checked && r.steps[i].hit;
              const passed = checked && !hit;
              return (
                <li
                  key={s.id}
                  className={cn("flex h-11 items-center gap-3 rounded-[12px] px-3.5 text-[14px] transition-all duration-300", hit ? "bg-surface text-ink shadow-[var(--shadow-card)] rim" : passed ? "text-ink-muted" : "text-ink-faint")}
                >
                  <span
                    className={cn(
                      "flex size-5 items-center justify-center rounded-full font-mono text-[10px] transition-colors",
                      hit ? "text-on-ember" : passed ? "bg-well text-ink-muted" : "text-ink-faint rim",
                    )}
                    style={hit ? { background: K.color } : undefined}
                  >
                    {hit ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={cn("flex-1", passed && "line-through decoration-line-strong/50")}>{s.label}</span>
                  <AnimatePresence>
                    {hit && (
                      <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1 text-[12.5px] font-medium" style={{ color: K.color }}>
                        <CornerDownRight className="size-3.5" />
                        {K.title}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            <li className={cn("flex h-11 items-center gap-3 rounded-[12px] px-3.5 text-[14px]", r.kind === "other" ? "bg-surface text-ink rim" : "text-ink-faint")}>
              <span className="flex size-5 items-center justify-center rounded-full font-mono text-[10px] rim">∗</span>
              <span className="flex-1">Nothing matched: Everything else</span>
            </li>
          </ol>
        </div>
      </div>

      {/* every category */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {KIND_ORDER.map((k) => {
          const C = KINDS[k];
          const I = C.icon;
          return (
            <div key={k} className={cn("group rounded-[20px] border bg-raised p-4 transition-colors", r.kind === k ? "border-line-strong/60" : "border-line")}>
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-[10px]" style={{ background: `color-mix(in srgb, ${C.color} 14%, transparent)` }}>
                  <I className="size-[18px]" style={{ color: C.color }} />
                </span>
                {C.matters && <span className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ember-text uppercase">Matters</span>}
              </div>
              <p className="mt-3 text-[15px] font-semibold text-ink">{C.title}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-ink-muted">{C.blurb}</p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
