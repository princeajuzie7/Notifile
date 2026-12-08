"use client";

import { Check, ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Chapter, MacWindow, Section } from "./primitives";

/** The weekly report and the year in notifications, plus the card "Copy as Image" puts on the pasteboard. */
export function Recap() {
  const [copied, setCopied] = useState(false);
  return (
    <Section id="recap">
      <Chapter n="08" kicker="Recap" title="Your week and your year," soft="in notifications.">
        <p>
          Every week, how it compared with the last one and which apps got louder or quieter. Every year, a day-by-day calendar of everything you were sent, your busiest day,
          your loudest app, and the person who mattered most. Copy any of it as an image to share.
        </p>
      </Chapter>

      <div className="mt-14 grid items-center gap-6 lg:grid-cols-[1.45fr_1fr]">
        <MacWindow name="year" alt="Notifile's Recap for 2026: pinged 9,555 times, 2,644 mattered, with a calendar of every day" />

        <div className="flex flex-col items-center">
          <ShareCard />
          <button
            onClick={() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-well px-4 text-[14px] font-medium text-ink transition-colors hover:bg-line"
          >
            {copied ? <Check className="size-4 text-ember-text" /> : <ImageIcon className="size-4" />}
            {copied ? "Copied. Paste it anywhere." : "Copy as Image"}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {[
          { k: "This week", v: "412 notifications.", s: "8% fewer than last week by now." },
          { k: "Biggest change", v: "Slack, up 41.", s: "Instagram went quiet: down 22." },
          { k: "Mattered most", v: "Tolu.", s: "325 messages that mattered this year." },
        ].map((x) => (
          <div key={x.k} className="rounded-[20px] border border-line bg-raised p-5">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">{x.k}</p>
            <p className="mt-2 font-display text-[22px] font-bold tracking-[-0.02em] text-ink">{x.v}</p>
            <p className="mt-0.5 text-[13.5px] text-ink-muted">{x.s}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/** The shareable card: wallpaper, the number, the shape of the year. */
function ShareCard() {
  const cells = CELLS;
  return <Card cells={cells} />;
}

// A year of days as a contribution calendar, ember by volume. Fixed so it draws the same every time.
const CELLS = (() => {
    let x = 5;
    const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
    return Array.from({ length: 53 * 7 }, (_, i) => {
      const w = Math.floor(i / 7);
      const quiet = w >= 30 && w <= 34; // August
      const late = w >= 46 ? 1.3 : 1;
      return Math.min(1, (quiet ? 0.25 : 0.55) * late * (0.4 + r() * 0.9));
    });
})();

function Card({ cells }: { cells: number[] }) {
  return (
    <div className="relative w-full max-w-[420px] rotate-[1.5deg] overflow-hidden rounded-[22px] p-6 text-white shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)]">
      <Image src="/wallpaper.webp" alt="" fill sizes="420px" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/40 to-black/10" />
      <div className="relative">
        <div className="flex items-center gap-2">
          <Image src="/logo.png" unoptimized alt="" width={22} height={22} />
          <span className="text-[13px] font-bold">Notifile</span>
          <span className="ml-auto font-mono text-[11px] text-white/60">2026</span>
        </div>
        <p className="mt-8 font-display text-[56px] leading-none font-bold tracking-[-0.04em] tabular">9,555</p>
        <p className="mt-2 text-[15px] text-white/80">notifications this year. 2,644 mattered.</p>
        <div className="mt-6 grid grid-flow-col grid-rows-7 gap-[2px]">
          {cells.map((v, i) => (
            <span key={i} className={cn("size-[5px] rounded-[1px]")} style={{ background: `rgb(252 132 27 / ${0.12 + v * 0.88})` }} />
          ))}
        </div>
        <p className="mt-5 text-[12px] text-white/55">Quietest month: August. Loudest app: WhatsApp.</p>
      </div>
    </div>
  );
}
