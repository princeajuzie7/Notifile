"use client";

import Link from "next/link";
import { Source, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { Digest, Figures, Label, NumberField, Panel, readNum, Segmented, ToolGrid, writeQuery } from "../ui";

// Research behind the defaults. Each figure is editable; none is a law of nature.
// - About 80 notifications a day on average (studies range from roughly 60 to over 150).
// - A notification costs a few seconds even when ignored (a ~7 second slowdown in processing has been measured).
// - Real interruptions take on average 23 minutes 15 seconds to get back to the task (Gloria Mark, UC Irvine).
export const COST = { perDay: 80, glanceSecs: 7, backMins: 23, interruptShare: 4, workdays: 250 } as const;

const PRESETS = [
  { id: "light", label: "Light", n: 40 },
  { id: "average", label: "Average", n: 80 },
  { id: "heavy", label: "Heavy", n: 150 },
] as const;

const dur = (min: number) => {
  const m = Math.round(min);
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m}m`;
};
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function NotificationCost() {
  const q = new URLSearchParams(useSearch());
  const perDay = readNum(q, "n", 0, 1000, COST.perDay);
  const share = readNum(q, "pull", 0, 100, COST.interruptShare);
  const back = readNum(q, "back", 1, 60, COST.backMins);
  const pay = readNum(q, "pay", 0, 2000, 0);
  const set = (next: Record<string, number>) => writeQuery({ n: perDay, pull: share, back, pay: pay || undefined, ...next });

  const interruptions = Math.round((perDay * share) / 100);
  const glances = perDay - interruptions;
  const day = Math.min(16 * 60, (glances * COST.glanceSecs) / 60 + interruptions * back);
  const year = (day * COST.workdays) / 60; // hours
  const weeks = year / 40;
  const preset = PRESETS.find((p) => p.n === perDay)?.id ?? "custom";

  return (
    <ToolGrid
      side={
        <Digest
          file="notification-bill.png"
          data={{
            label: "Your notification bill",
            headline: dur(day),
            rest: "a workday.",
            rows: [
              ["Notifications a day", String(perDay)],
              ["That pull you out of work", String(interruptions)],
              ["A year, at 250 workdays", `${Math.round(year).toLocaleString("en-US")} hours`],
              ["In 40-hour weeks", weeks.toFixed(1)],
              ...(pay > 0 ? ([["What that time is worth", usd(year * pay)]] as [string, string][]) : []),
            ],
            tag: { text: day >= 120 ? "Worth fixing" : day >= 45 ? "Adds up" : "Under control", ember: day >= 45 },
            note: "Estimate from averages",
          }}
        />
      }
    >
      <Panel>
        <Label
          text="Notifications a day"
          hint="Not sure? Most people get somewhere between 60 and 150. Notifile counts your real number."
        >
          <div className="flex flex-wrap items-center gap-3">
            <Segmented
              label="Preset"
              options={[...PRESETS.map((p) => ({ id: p.id, label: `${p.label} · ${p.n}` })), ...(preset === "custom" ? [{ id: "custom", label: "Custom" }] : [])]}
              value={preset}
              onChange={(id) => {
                const p = PRESETS.find((x) => x.id === id);
                if (p) set({ n: p.n });
              }}
            />
            <div className="w-28">
              <NumberField label="Notifications a day" value={perDay} max={1000} onChange={(n) => set({ n })} />
            </div>
          </div>
        </Label>

        <div className="mt-8 grid gap-7 sm:grid-cols-3">
          <Label text="Share that pull you out" hint="The ones you stop to open and deal with.">
            <NumberField label="Share that pull you out" value={share} max={100} suffix="%" onChange={(pull) => set({ pull })} />
          </Label>
          <Label text="Minutes to get back" hint="23 is the average measured at UC Irvine.">
            <NumberField label="Minutes to get back" value={back} min={1} max={60} suffix="min" onChange={(b) => set({ back: b })} />
          </Label>
          <Label text="Your pay (optional)" hint="To put a price on it.">
            <NumberField label="Hourly pay" value={pay} max={2000} prefix="$" suffix="/h" onChange={(p) => set({ pay: p })} />
          </Label>
        </div>

        <div className="mt-9">
          <Figures
            items={[
              { label: "Lost a workday", value: dur(day), ember: true },
              { label: "Lost a year", value: `${Math.round(year)}h`, note: `${weeks.toFixed(1)} work weeks` },
              { label: "Real interruptions", value: interruptions, note: `${glances} quick glances` },
            ]}
          />
        </div>

        {/* the day, split: working, glancing, getting back */}
        <div className="mt-5">
          <div className="flex h-3 overflow-hidden rounded-full bg-well" aria-hidden>
            <span className="h-full bg-ink-muted/40" style={{ width: `${Math.max(0, 100 - (day / 480) * 100)}%` }} />
            <span className="h-full bg-cat-codes" style={{ width: `${Math.min(100, ((glances * COST.glanceSecs) / 60 / 480) * 100)}%` }} />
            <span className="h-full bg-ember" style={{ width: `${Math.min(100, ((interruptions * back) / 480) * 100)}%` }} />
          </div>
          <p className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-ink-muted">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-ink-muted/40" /> Working</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-cat-codes" /> Glancing, {dur((glances * COST.glanceSecs) / 60)}</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-ember" /> Getting back, {dur(interruptions * back)}</span>
          </p>
        </div>
        <p className="mt-5 text-[12.5px] leading-relaxed text-ink-muted">Out of an 8-hour day. An estimate built from published averages, not a measurement of you.</p>
      </Panel>
    </ToolGrid>
  );
}

export function NotificationCostGuide() {
  return (
    <>
      <h2>How much time do notifications cost?</h2>
      <p>
        Two ways. Most notifications cost seconds: you glance, read the first line and look away, but your attention takes a moment to come back. A few cost much more:
        the ones you stop to deal with. Getting back into the work you left takes, on average, <strong>23 minutes and 15 seconds</strong>, according to Gloria
        Mark&apos;s research at the University of California, Irvine.
      </p>
      <p>The calculator adds the two up: quick glances at a few seconds each, plus real interruptions at the time it takes to get back.</p>

      <h2>What different days cost</h2>
      <p>Assuming 1 in 25 notifications (4%) pulls you out of what you were doing, 23 minutes to get back, and an 8-hour workday.</p>
      <Table
        head={["Notifications a day", "Lost a day", "Lost a year"]}
        rows={[40, 80, 120, 150].map((n) => {
          const i = Math.round((n * COST.interruptShare) / 100);
          const d = Math.min(960, ((n - i) * COST.glanceSecs) / 60 + i * COST.backMins);
          return [String(n), dur(d), `${Math.round((d * 250) / 60)} hours`];
        })}
      />
      <Source>Gloria Mark, University of California, Irvine, on time to resume an interrupted task. Notification counts vary by study, from about 60 to over 150 a day.</Source>

      <h2>Which notifications cost the most</h2>
      <p>
        Not all notifications are equal. The expensive ones arrive while you&apos;re in the middle of something and look like they might need you: a message from a
        colleague, a calendar alert, a build that failed. You stop, deal with it, and the work you left has to be rebuilt in your head.
      </p>
      <p>
        The cheap ones are easy to ignore: a like, a sale, an app update. They still cost a few seconds each, and because they come in the hundreds they add up, but
        they rarely pull you out completely. The problem is that both kinds arrive the same way, with the same sound and the same banner, so you can&apos;t tell them
        apart without looking.
      </p>
      <p>
        That&apos;s why cutting the noise matters even when you never open it. Every notification you don&apos;t need is one more moment you have to decide it
        doesn&apos;t matter.
      </p>

      <h2>How to get the time back</h2>
      <ul>
        <li>Find your loudest apps first. A handful usually send most of what you get.</li>
        <li>Turn off notifications for apps that never need you now, like stores, games and social feeds.</li>
        <li>Put a Focus schedule on your busiest hours, so only people and time-sensitive alerts get through.</li>
        <li>
          Let the rest wait. <Link href="/">Notifile</Link> keeps every notification and shows the few that matter, so muting an app doesn&apos;t mean missing it.
        </li>
      </ul>
    </>
  );
}

export function NotificationCostPreview() {
  return (
    <div className="w-[230px]">
      <p className="text-[11px] text-ink-muted">Your notification bill</p>
      <p className="mt-1 font-display text-[40px] leading-none font-bold tracking-[-0.04em] text-ink">1h 18m</p>
      <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-well">
        <span className="w-[72%] bg-ink-muted/40" />
        <span className="w-[6%] bg-cat-codes" />
        <span className="w-[22%] bg-ember" />
      </div>
      <p className="mt-2 text-[11px] text-ink-muted">a workday · 325 hours a year</p>
    </div>
  );
}
