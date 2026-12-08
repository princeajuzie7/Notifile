"use client";

import NumberFlow from "@number-flow/react";
import { BellOff, Moon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Segmented } from "./away";
import { SPIN } from "./buy-button";
import { AppMark, Chapter, Section } from "./primitives";

const RANGES = [
  { label: "Today", n: 62, matters: 15, quiet: "1h 07m", busiest: "8 PM", vs: "vs yesterday", delta: 18 },
  { label: "7 days", n: 412, matters: 109, quiet: "2h 41m", busiest: "10 AM", vs: "vs last week", delta: -34 },
  { label: "30 days", n: 1688, matters: 441, quiet: "3h 12m", busiest: "10 AM", vs: "vs last month", delta: -120 },
];

const SENDERS = [
  { mark: "whatsapp", name: "WhatsApp", n: [21, 146, 602], hours: [9, 10, 12, 13, 19, 20, 21, 22] },
  { mark: "slack", name: "Slack", n: [14, 98, 391], hours: [9, 10, 11, 14, 15, 16, 17] },
  { mark: "", name: "App Store", n: [10, 41, 170], hours: [3, 4, 12] },
  { mark: "instagram", name: "Instagram", n: [6, 33, 140], hours: [8, 13, 21, 22, 23] },
  { mark: "github", name: "GitHub", n: [5, 31, 122], hours: [10, 11, 15, 16] },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// A week, hour by hour: busy working hours and evenings, quiet nights, a lighter weekend. Fixed so it draws the same every time.
function heat() {
  let x = 11;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  return DAYS.map((_, d) =>
    Array.from({ length: 24 }, (_, h) => {
      const work = h >= 9 && h <= 18 ? 1 : h >= 19 && h <= 22 ? 0.75 : h >= 7 ? 0.35 : 0.04;
      const weekend = d >= 5 ? 0.55 : 1;
      const peak = (h === 10 || h === 11) && d < 5 ? 1.5 : 1;
      return Math.round(work * weekend * peak * (2 + r() * 6));
    }),
  );
}

const GRID = heat();

export function Attention() {
  const [range, setRange] = useState(0);
  const [hover, setHover] = useState<{ d: number; h: number } | null>(null);
  const grid = GRID;
  const max = Math.max(...grid.flat());
  const R = RANGES[range];
  const pct = Math.round((R.matters / R.n) * 100);

  return (
    <Section id="attention">
      <Chapter n="07" kicker="Attention" title="See who interrupts you," soft="when, and out of what.">
        <p>
          Every notification is a moment someone took your attention. Notifile counts them, shows which apps take the most, which hours are loudest, and what you were in
          the middle of when they landed. Then it tells you what to quiet first.
        </p>
      </Chapter>

      <div className="mt-14 overflow-hidden rounded-[28px] border border-line bg-raised">
        <div className="flex flex-wrap items-end justify-between gap-5 p-5 sm:p-7">
          <p className="max-w-[720px] font-display text-[26px] leading-[1.15] font-bold tracking-[-0.025em] text-ink sm:text-[34px]">
            You were interrupted <NumberFlow value={R.n} spinTiming={SPIN} /> times {range === 0 ? "today" : `in ${R.label}`}.{" "}
            <span className="text-ink-muted/80">
              <NumberFlow value={R.matters} spinTiming={SPIN} /> mattered. The other <NumberFlow value={R.n - R.matters} spinTiming={SPIN} /> could have waited.
            </span>
          </p>
          <Segmented options={RANGES.map((r) => r.label)} value={range} onChange={setRange} />
        </div>

        {/* four figures in one row, split by hairlines */}
        <div className="grid grid-cols-2 border-y border-line sm:grid-cols-4">
          {[
            { l: "Interruptions", v: <NumberFlow value={R.n} spinTiming={SPIN} />, s: <Delta n={R.delta} good={R.delta < 0} suffix={R.vs} /> },
            { l: "Mattered", v: <NumberFlow value={pct} suffix="%" spinTiming={SPIN} />, s: <span className="text-ink-muted">of everything</span>, ember: true },
            { l: "Longest quiet", v: R.quiet, s: <span className="text-ink-muted">without a ping</span> },
            { l: "Busiest hour", v: R.busiest, s: <span className="text-ink-muted">{range === 0 ? "7 in one hour" : "on average"}</span> },
          ].map((x, i) => (
            <div key={x.l} className={cn("p-5 sm:p-6", i % 2 === 1 && "border-l border-line", i >= 2 && "border-t border-line sm:border-t-0", i === 2 && "sm:border-l")}>
              <p className="text-[13px] font-medium text-ink-muted">{x.l}</p>
              <p className={cn("mt-1.5 font-display text-[34px] leading-none font-bold tracking-[-0.03em] tabular", x.ember ? "text-ember-text" : "text-ink")}>{x.v}</p>
              <p className="mt-2 text-[12.5px]">{x.s}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1.25fr_1fr]">
          {/* heatmap */}
          <div className="p-5 sm:p-7 lg:border-r lg:border-line">
            <div className="flex items-baseline justify-between">
              <p className="text-[16px] font-semibold text-ink">Your week, hour by hour</p>
              <p className="font-mono text-[11.5px] text-ink-muted tabular">
                {hover ? `${DAYS[hover.d]} ${fmtHour(hover.h)} · ${grid[hover.d][hover.h]} notifications` : "Darker means more"}
              </p>
            </div>
            <div className="mt-5 overflow-x-auto">
              <div className="min-w-[480px]">
                {grid.map((row, d) => (
                  <div key={d} className="flex items-center gap-2">
                    <span className="w-8 shrink-0 font-mono text-[10.5px] text-ink-muted">{DAYS[d]}</span>
                    <div className="grid flex-1 grid-cols-24 gap-[3px] py-[1.5px]" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                      {row.map((v, h) => (
                        <span
                          key={h}
                          onMouseEnter={() => setHover({ d, h })}
                          onMouseLeave={() => setHover(null)}
                          className={cn("aspect-square rounded-[3px] transition-transform", hover?.d === d && hover.h === h && "scale-125 ring-1 ring-ink")}
                          style={{ background: v === 0 ? "var(--surface-well)" : `color-mix(in srgb, var(--ember) ${Math.round(15 + (v / max) * 85)}%, var(--surface-well))` }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
                <div className="mt-2 ml-10 flex justify-between font-mono text-[10px] text-ink-faint">
                  {["12 AM", "6 AM", "12 PM", "6 PM", "11 PM"].map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-7 flex gap-3.5 rounded-[18px] bg-surface p-4 rim">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ember-soft">
                <Moon className="size-[18px] text-ember-text" />
              </span>
              <div>
                <p className="text-[14.5px] font-semibold text-ink">You&apos;re interrupted most 10 AM to 12 PM.</p>
                <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-muted">
                  From the last two weeks of weekdays. A Focus schedule there would have held back 58 notifications, and only 6 of them mattered.
                </p>
              </div>
            </div>
          </div>

          {/* who */}
          <div className="border-t border-line p-5 sm:p-7 lg:border-t-0">
            <p className="text-[16px] font-semibold text-ink">Who interrupts you</p>
            <p className="text-[13px] text-ink-muted">Ranked by count. The strip shows the hours they ping.</p>
            <div className="mt-5 space-y-3.5">
              {SENDERS.map((s) => (
                <div key={s.name} className="flex items-center gap-3">
                  <AppMark mark={s.mark || undefined} name={s.name} size={30} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[13.5px] font-medium text-ink">{s.name}</span>
                      <span className="font-mono text-[12px] text-ink-muted tabular">
                        <NumberFlow value={s.n[range]} spinTiming={SPIN} />
                      </span>
                    </div>
                    <div className="mt-1.5 flex gap-[2px]">
                      {Array.from({ length: 24 }, (_, h) => (
                        <span key={h} className={cn("h-3 flex-1 rounded-[1.5px]", s.hours.includes(h) ? "bg-ink-muted/70" : "bg-well")} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 text-[16px] font-semibold text-ink">Quiet these</p>
            <p className="text-[13px] text-ink-muted">Apps that send a lot and never matter.</p>
            <div className="mt-4 space-y-2">
              {[
                { name: "App Store", mark: "", n: SENDERS[2].n[range] },
                { name: "Instagram", mark: "instagram", n: SENDERS[3].n[range] },
              ].map((q) => (
                <div key={q.name} className="flex items-center gap-3 rounded-[14px] bg-surface px-3.5 py-3 rim">
                  <AppMark mark={q.mark || undefined} name={q.name} size={26} />
                  <p className="flex-1 text-[13.5px] text-ink">
                    <span className="font-semibold">{q.name}</span> sent <span className="tabular">{q.n}</span>. None mattered.
                  </p>
                  <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-well px-2.5 text-[12px] text-ink-muted">
                    <BellOff className="size-3.5" /> Quiet
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Delta({ n, good, suffix }: { n: number; good: boolean; suffix: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("font-semibold tabular", good ? "text-cat-money" : "text-cat-urgent")}>
        {n > 0 ? "▲" : "▼"} {Math.abs(n)}
      </span>
      <span className="text-ink-muted">{suffix}</span>
    </span>
  );
}

const fmtHour = (h: number) => (h === 0 ? "12 AM" : h < 12 ? `${h} AM` : h === 12 ? "12 PM" : `${h - 12} PM`);
