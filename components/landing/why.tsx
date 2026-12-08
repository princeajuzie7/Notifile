"use client";

import NumberFlow from "@number-flow/react";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { KIND_ORDER, KINDS } from "@/lib/categories";
import { useVisible } from "@/lib/use-scale";
import { cn } from "@/lib/utils";
import { SPIN } from "./buy-button";
import { AppMark, Chapter, Section } from "./primitives";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PER_DAY = [42, 58, 37, 61, 49, 23, 30];
const KEEP_DAYS = 3; // what Notification Center still shows, roughly

// A fixed week of notifications, so the grid draws the same every time.
function week() {
  let x = 7;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  return PER_DAY.map((n) =>
    Array.from({ length: n }, () => {
      const v = r();
      const kind = KIND_ORDER[v < 0.22 ? 0 : v < 0.27 ? 1 : v < 0.34 ? 2 : v < 0.37 ? 3 : v < 0.43 ? 4 : v < 0.53 ? 5 : v < 0.85 ? 6 : 7];
      return { kind, cleared: r() < 0.32 };
    }),
  );
}

const WEEK = week();

export function Why() {
  const data = WEEK;
  const [day, setDay] = useState(0);
  const [playing, setPlaying] = useState(true);
  const { ref, visible } = useVisible<HTMLDivElement>(0.35);

  useEffect(() => {
    if (!visible || !playing) return;
    const t = setInterval(() => setDay((d) => (d + 1) % DAYS.length), 1500);
    return () => clearInterval(t);
  }, [visible, playing]);

  const inMac = (d: number, cleared: boolean) => d <= day && day - d < KEEP_DAYS && !(cleared && d < day);
  const held = data.reduce((s, list, d) => s + list.filter((n) => inMac(d, n.cleared)).length, 0);
  const kept = data.slice(0, day + 1).reduce((s, l) => s + l.length, 0);

  return (
    <Section id="why">
      <Chapter n="01" kicker="The problem" title="macOS forgets." soft="Notifile doesn't.">
        <p>
          Notification Center keeps a few days at most, and anything you clear is deleted on the spot. The sign-in code from this morning, the payment alert from
          Tuesday, the message you swiped away by accident: gone, with no way to get it back.
        </p>
        <p>Notifile copies every notification out before macOS lets go, and keeps it for as long as you choose.</p>
      </Chapter>

      <div ref={ref} className="mt-14 overflow-hidden rounded-[28px] border border-line bg-raised">
        {/* the week scrubber */}
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-4 sm:px-6">
          <button
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? "Pause the week" : "Play the week"}
            className="flex size-9 items-center justify-center rounded-full bg-well text-ink transition-colors hover:bg-line"
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </button>
          <div className="flex flex-1 gap-1 rounded-full bg-well p-1" role="radiogroup" aria-label="Day of the week">
            {DAYS.map((d, i) => (
              <button
                key={d}
                role="radio"
                aria-checked={day === i}
                onClick={() => {
                  setPlaying(false);
                  setDay(i);
                }}
                className={cn(
                  "relative h-8 flex-1 rounded-full font-mono text-[12.5px] font-medium transition-colors",
                  i === day ? "bg-surface text-ink shadow-[0_1px_3px_rgb(0_0_0/0.2)]" : i < day ? "text-ink" : "text-ink-faint",
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2">
          <Column
            title="Notification Center"
            note="macOS"
            count={held}
            caption={day === 0 ? "Everything is still here. For now." : `Only the last few days, minus anything you cleared.`}
            muted
          >
            {data.map((list, d) => (
              <DayBlock key={d} label={DAYS[d]} future={d > day}>
                {list.map((n, i) => (
                  <Dot key={i} color={KINDS[n.kind].color} on={inMac(d, n.cleared)} gone={d <= day && !inMac(d, n.cleared)} />
                ))}
              </DayBlock>
            ))}
          </Column>
          <Column title="Notifile" note="This Mac" count={kept} caption="Every one, filed. Outlined squares are the ones macOS has already deleted." ember>
            {data.map((list, d) => (
              <DayBlock key={d} label={DAYS[d]} future={d > day}>
                {list.map((n, i) => (
                  <Dot key={i} color={KINDS[n.kind].color} on={d <= day} ring={d <= day && !inMac(d, n.cleared)} />
                ))}
              </DayBlock>
            ))}
          </Column>
        </div>

        {/* what that looks like for one message */}
        <div className="grid gap-4 border-t border-line p-4 sm:p-6 md:grid-cols-3">
          {[
            { mark: "whatsapp", who: "Tolu", what: "Are we still on for Saturday at 6?", tag: "Swiped away on Tuesday", kept: "Kept in People" },
            { mark: "messages", who: "Chase", what: "Your sign-in code is 482 915", tag: "Gone from macOS by Friday", kept: "Kept in Codes" },
            { mark: "paypal", who: "PayPal", what: "You received $240.00 from Ada Obi", tag: "Cleared with Clear All", kept: "Kept in Money" },
          ].map((c) => (
            <div key={c.who} className="flex gap-3 rounded-[16px] bg-surface p-4 rim">
              <AppMark mark={c.mark} size={34} />
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-ink">{c.who}</p>
                <p className="truncate text-[13.5px] text-ink-muted">{c.what}</p>
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
                  <span className="text-ink-faint line-through decoration-ink-faint/60">{c.tag}</span>
                  <span className="font-medium text-ember-text">{c.kept}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Column({
  title,
  note,
  count,
  caption,
  muted,
  ember,
  children,
}: {
  title: string;
  note: string;
  count: number;
  caption: string;
  muted?: boolean;
  ember?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("p-4 sm:p-6", muted && "border-b border-line md:border-r md:border-b-0")}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">{note}</p>
          <p className="mt-1 text-[17px] font-semibold text-ink">{title}</p>
        </div>
        <p className={cn("font-display text-[44px] leading-none font-bold tracking-[-0.04em] tabular", ember ? "text-ember-text" : "text-ink-muted")}>
          <NumberFlow value={count} spinTiming={SPIN} />
        </p>
      </div>
      <div className="mt-6 grid grid-cols-7 gap-1.5 sm:gap-2.5">{children}</div>
      <p className="mt-5 min-h-10 text-[13.5px] leading-relaxed text-ink-muted">{caption}</p>
    </div>
  );
}

function DayBlock({ label, future, children }: { label: string; future: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <div className="flex min-h-[132px] flex-wrap content-end gap-[3px] sm:min-h-[150px]">{children}</div>
      <p className={cn("mt-2 text-center font-mono text-[10.5px]", future ? "text-ink-faint/60" : "text-ink-muted")}>{label}</p>
    </div>
  );
}

function Dot({ color, on, gone, ring }: { color: string; on: boolean; gone?: boolean; ring?: boolean }) {
  return (
    <span
      className={cn("size-[5px] rounded-[1.5px] transition-all duration-500 sm:size-[7px] sm:rounded-[2px]", on ? "scale-100" : gone ? "scale-50" : "scale-75")}
      style={{
        background: on && !ring ? color : "transparent",
        boxShadow: ring ? `inset 0 0 0 1.2px ${color}` : on ? undefined : "inset 0 0 0 1px var(--line)",
        opacity: on ? 1 : gone ? 0.35 : 0.5,
      }}
    />
  );
}
