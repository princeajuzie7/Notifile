"use client";

import Link from "next/link";
import { Answer, Source, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Digest, Figures, NumberField, Panel, readNum, ToolGrid, writeQuery } from "../ui";

/**
 * Kinds of notification and what a "few / some / lots" day looks like for each. These are the steps of the input, chosen so
 * a typical answer lands in the 60–150 range studies report; they aren't measurements.
 */
const ROWS = [
  { id: "c", label: "Messages from people", hint: "WhatsApp, iMessage, Telegram, direct messages", steps: [0, 10, 30, 70] },
  { id: "g", label: "Group chats", hint: "Family, friends and community groups", steps: [0, 10, 40, 100] },
  { id: "w", label: "Work chat", hint: "Slack, Teams, Discord servers", steps: [0, 10, 30, 70] },
  { id: "m", label: "Email", hint: "Mail apps that notify for new mail", steps: [0, 5, 15, 40] },
  { id: "s", label: "Social and video", hint: "Likes, follows, recommendations", steps: [0, 5, 15, 40] },
  { id: "n", label: "News, shopping, deliveries", hint: "Headlines, orders, deals", steps: [0, 3, 8, 20] },
  { id: "t", label: "Calendar, reminders, codes", hint: "Meetings, to-dos, sign-in codes", steps: [0, 3, 8, 15] },
  { id: "d", label: "Builds and tools", hint: "GitHub, deploys, coding agents", steps: [0, 3, 10, 30] },
] as const;
const LEVELS = ["None", "A few", "Some", "Lots"];
export const RANGE = { low: 60, high: 150 } as const;

export function PerDay() {
  const q = new URLSearchParams(useSearch());
  const raw = q.get("a") ?? "21211111";
  const levels = ROWS.map((_, i) => {
    const n = Number(raw[i]);
    return Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0;
  });
  const awake = readNum(q, "awake", 8, 20, 16);
  const set = (next: { a?: string; awake?: number }) => writeQuery({ a: next.a ?? levels.join(""), awake: (next.awake ?? awake) === 16 ? undefined : (next.awake ?? awake) });
  const choose = (i: number, v: number) => set({ a: levels.map((l, j) => (j === i ? v : l)).join("") });

  const perDay = ROWS.reduce((s, r, i) => s + r.steps[levels[i]], 0);
  const every = perDay ? (awake * 60) / perDay : 0;
  const year = perDay * 365;
  const where = perDay < RANGE.low ? "below" : perDay > RANGE.high ? "above" : "within";
  const biggest = ROWS.map((r, i) => ({ r, n: r.steps[levels[i]] })).sort((a, b) => b.n - a.n)[0];
  const scaleMax = Math.max(250, perDay * 1.1);

  return (
    <ToolGrid
      side={
        <Digest
          file="notifications-per-day.png"
          data={{
            label: "My notifications a day",
            headline: perDay.toLocaleString("en-US"),
            rest: "a day.",
            rows: [
              ["A year", year.toLocaleString("en-US")],
              ["One every", perDay ? `${every < 1 ? "<1" : Math.round(every)} minutes awake` : "Never"],
              ["Biggest source", biggest.n ? biggest.r.label : "None"],
              ["Typical range", `${RANGE.low} to ${RANGE.high} a day`],
            ],
            tag: { text: where === "above" ? "Above the typical range" : where === "below" ? "Below the typical range" : "In the typical range", ember: where === "above" },
            note: "Estimate from your answers",
          }}
        />
      }
    >
      <Panel title="A normal day">
        <ul className="divide-y divide-line">
          {ROWS.map((r, i) => (
            <li key={r.id} className="grid gap-3 py-4 first:pt-0 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <p className="text-[15px] font-medium text-ink">{r.label}</p>
                <p className="text-[12.5px] text-ink-muted">{r.hint}</p>
              </div>
              <div role="radiogroup" aria-label={r.label} className="inline-flex rounded-full bg-surface p-1 shadow-[0_0_0_1px_var(--line)]">
                {LEVELS.map((l, v) => (
                  <button
                    key={l}
                    type="button"
                    role="radio"
                    aria-checked={levels[i] === v}
                    onClick={() => choose(i, v)}
                    className={cn("h-8 rounded-full px-3 text-[12.5px] font-medium transition-colors", levels[i] === v ? "bg-ink text-surface" : "text-ink-muted hover:text-ink")}
                  >
                    {l}
                    {v > 0 && <span className={cn("ml-1 font-mono text-[10.5px]", levels[i] === v ? "text-surface/60" : "text-ink-faint")}>{r.steps[v]}</span>}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 max-w-[220px]">
          <p className="text-[15px] font-medium text-ink">Hours awake</p>
          <div className="mt-2.5">
            <NumberField label="Hours awake" value={awake} min={8} max={20} suffix="h" onChange={(n) => set({ awake: n })} />
          </div>
        </div>
      </Panel>

      <Panel title="Where you land">
        <Figures
          items={[
            { label: "A day", value: perDay.toLocaleString("en-US"), ember: true },
            { label: "A year", value: year.toLocaleString("en-US") },
            { label: "One every", value: perDay ? `${every < 1 ? "<1" : Math.round(every)}m` : "–", note: "of waking time" },
          ]}
        />
        {/* the typical range, with you on it */}
        <div className="relative mt-8 pb-8">
          <div className="relative h-2 rounded-full bg-well">
            <span
              className="absolute inset-y-0 rounded-full bg-ink-muted/30"
              style={{ left: `${(RANGE.low / scaleMax) * 100}%`, width: `${((RANGE.high - RANGE.low) / scaleMax) * 100}%` }}
            />
            <span
              className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-ember transition-[left] duration-300"
              style={{ left: `${Math.min(100, (perDay / scaleMax) * 100)}%` }}
            />
          </div>
          <span className="absolute top-4 font-mono text-[10.5px] text-ink-faint" style={{ left: `${(RANGE.low / scaleMax) * 100}%` }}>
            {RANGE.low}
          </span>
          <span className="absolute top-4 -translate-x-full font-mono text-[10.5px] text-ink-faint" style={{ left: `${(RANGE.high / scaleMax) * 100}%` }}>
            {RANGE.high}
          </span>
        </div>
        <p className="text-[14.5px] leading-relaxed text-ink-muted">
          {perDay === 0
            ? "Pick a few answers above."
            : `You're ${where} the ${RANGE.low} to ${RANGE.high} a day that studies of phone notifications report. ${biggest.n ? `Most of yours come from ${biggest.r.label.toLowerCase()}.` : ""}`}
        </p>
      </Panel>
    </ToolGrid>
  );
}

export function PerDayGuide() {
  return (
    <>
      <Answer q="How many notifications does the average person get a day?">
        Somewhere between about 60 and over 150 a day, depending on the study and the person. Around 80 is a common middle figure, which works out to roughly one
        notification every 12 minutes of waking time. Messaging and group chats usually make up the biggest share.
      </Answer>

      <h2>What the studies say</h2>
      <p>
        Counts vary because they measure different things: some only count phone notifications, some count every app, and heavy messaging users can get several hundred a
        day. Across published studies of smartphone notifications, typical daily averages fall in the range of roughly 60 to 150, with some participants recording well
        above that.
      </p>
      <Source>Published smartphone notification studies; daily averages range from about 60 to over 150 notifications.</Source>

      <h2>What different days add up to</h2>
      <Table
        head={["A day", "A year", "One every (16h awake)"]}
        rows={[40, 80, 120, 150, 250].map((n) => [String(n), (n * 365).toLocaleString("en-US"), `${Math.round((16 * 60) / n)} minutes`])}
      />

      <h2>How this estimate works</h2>
      <p>
        Eight kinds of notification, each with four answers from None to Lots. Each answer stands for a typical number for that kind: a busy group chat sends far more than
        a calendar. The numbers are added for a day, multiplied by 365 for a year, and divided into your waking hours for &ldquo;one every&rdquo;. They&apos;re there to
        give you a ballpark, not a measurement.
      </p>

      <h2>Why the number matters</h2>
      <p>
        Each notification costs a moment of attention even if you ignore it, and the ones you stop to deal with cost more: Gloria Mark&apos;s research at the University of
        California, Irvine, found people took on average 23 minutes and 15 seconds to get back to an interrupted task. The{" "}
        <Link href="/tools/notification-cost-calculator">notification cost calculator</Link> turns your number into hours.
      </p>

      <h2>Getting your real number</h2>
      <p>
        On an iPhone, Screen Time shows notifications per app for recent days. On a Mac there&apos;s no count at all: Notification Center keeps only a few days, and
        anything you clear disappears. <Link href="/">Notifile</Link> keeps every notification your Mac receives and counts them by app, by hour and by category, so you
        see the real figure instead of an estimate.
      </p>
    </>
  );
}

export function PerDayPreview() {
  return (
    <div className="w-[230px]">
      <p className="text-[11px] text-ink-muted">My notifications a day</p>
      <p className="mt-1 font-display text-[44px] leading-none font-bold tracking-[-0.04em] text-ink">96</p>
      <div className="relative mt-4 h-2 rounded-full bg-well">
        <span className="absolute inset-y-0 left-[24%] w-[36%] rounded-full bg-ink-muted/30" />
        <span className="absolute top-1/2 left-[38%] size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-raised bg-ember" />
      </div>
      <p className="mt-3 text-[11px] text-ink-muted">one every 10 minutes awake</p>
    </div>
  );
}
