"use client";

import Link from "next/link";
import { Answer } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Digest, MenuPath, Panel, Segmented, Steps, ToolGrid, writeQuery } from "../ui";

type Day = "wd" | "we";
const DEFAULTS: Record<Day, string> = { wd: hoursMask([9, 10, 11, 14, 15]), we: hoursMask([]) };

function hoursMask(hours: number[]) {
  return Array.from({ length: 24 }, (_, h) => (hours.includes(h) ? "1" : "0")).join("");
}
function parseMask(raw: string | null, fallback: string) {
  return raw && /^[01]{24}$/.test(raw) ? raw : fallback;
}

/** Contiguous loud hours, with gaps of one hour or less closed, as [start, endExclusive]. */
export function blocks(mask: string): [number, number][] {
  const out: [number, number][] = [];
  for (let h = 0; h < 24; h++) {
    if (mask[h] !== "1") continue;
    const last = out[out.length - 1];
    if (last && h - last[1] <= 1) last[1] = h + 1;
    else out.push([h, h + 1]);
  }
  return out;
}

export const clock = (h: number) => {
  const H = h % 24;
  return `${H === 0 ? 12 : H > 12 ? H - 12 : H}:00 ${H < 12 ? "AM" : "PM"}`;
};
const short = (h: number) => {
  const H = h % 24;
  return `${H === 0 ? 12 : H > 12 ? H - 12 : H}${H < 12 ? "a" : "p"}`;
};

export function FocusPlanner() {
  const q = new URLSearchParams(useSearch());
  const masks: Record<Day, string> = { wd: parseMask(q.get("wd"), DEFAULTS.wd), we: parseMask(q.get("we"), DEFAULTS.we) };
  const day: Day = q.get("day") === "we" ? "we" : "wd";
  const mask = masks[day];
  const set = (next: Partial<Record<Day, string>> & { day?: Day }) => writeQuery({ wd: next.wd ?? masks.wd, we: next.we ?? masks.we, day: (next.day ?? day) === "we" ? "we" : undefined });
  const toggle = (h: number) => set({ [day]: mask.slice(0, h) + (mask[h] === "1" ? "0" : "1") + mask.slice(h + 1) });

  const wd = blocks(masks.wd);
  const we = blocks(masks.we);
  const schedules = [...wd.map((b) => ({ b, days: "Monday to Friday" })), ...we.map((b) => ({ b, days: "Saturday and Sunday" }))];
  const hours = [...wd, ...we].reduce((s, [a, b]) => s + (b - a), 0);

  return (
    <ToolGrid
      side={
        schedules.length ? (
          <Digest
            file="focus-schedule.png"
            data={{
              label: "My Focus schedule",
              headline: String(schedules.length),
              rest: schedules.length === 1 ? "schedule." : "schedules.",
              rows: schedules.map(({ b, days }) => [days === "Monday to Friday" ? "Weekdays" : "Weekends", `${clock(b[0])} to ${clock(b[1])}`] as [string, string]),
              tag: { text: `${wd.reduce((s, [a, b]) => s + (b - a), 0) * 5 + we.reduce((s, [a, b]) => s + (b - a), 0) * 2} protected hours a week`, ember: true },
              note: "Set in System Settings › Focus",
            }}
          />
        ) : null
      }
    >
      <Panel
        title="Your loudest hours"
        aside={
          <Segmented
            label="Days"
            options={[
              { id: "wd", label: "Weekdays" },
              { id: "we", label: "Weekends" },
            ]}
            value={day}
            onChange={(d) => set({ day: d })}
          />
        }
      >
        <p className="text-[14.5px] leading-relaxed text-ink-muted">
          Tap the hours when notifications interrupt you most{day === "we" ? " on weekends" : " on weekdays"}. Neighbouring hours join into one schedule.
        </p>
        <div className="mt-5 grid grid-cols-12 gap-1 sm:grid-cols-24">
          {Array.from({ length: 24 }, (_, h) => (
            <button
              key={h}
              type="button"
              aria-pressed={mask[h] === "1"}
              aria-label={`${clock(h)} to ${clock(h + 1)}`}
              onClick={() => toggle(h)}
              className={cn(
                "flex h-14 flex-col items-center justify-end rounded-[8px] pb-1.5 font-mono text-[10px] tabular transition-colors",
                mask[h] === "1" ? "bg-ember text-on-ember" : "bg-surface text-ink-faint shadow-[0_0_0_1px_var(--line)] hover:text-ink",
              )}
            >
              {short(h)}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-[12.5px]">
          <span className="text-ink-muted">Quick fill:</span>
          {[
            ["Mornings", [9, 10, 11]],
            ["Afternoons", [13, 14, 15, 16]],
            ["Work day", [9, 10, 11, 12, 13, 14, 15, 16]],
            ["Clear", []],
          ].map(([l, hs]) => (
            <button key={l as string} type="button" onClick={() => set({ [day]: hoursMask(hs as number[]) })} className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
              {l as string}
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Suggested schedule">
        {schedules.length === 0 ? (
          <p className="text-[15px] text-ink-muted">Pick at least one hour above to get a schedule.</p>
        ) : (
          <>
            <DayBar label="Weekdays" mask={masks.wd} />
            <div className="mt-3">
              <DayBar label="Weekends" mask={masks.we} />
            </div>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {schedules.map(({ b, days }, i) => (
                <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                  <span className="text-[14.5px] text-ink-muted">{days}</span>
                  <span className="font-mono text-[15px] font-semibold text-ink tabular">
                    {clock(b[0])} to {clock(b[1])}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12.5px] text-ink-muted">
              {hours} hour{hours === 1 ? "" : "s"} picked. Each line is one schedule to add in Focus.
            </p>

            <h3 className="mt-8 text-[16px] font-semibold text-ink">On your Mac</h3>
            <div className="mt-3">
              <Steps
                items={[
                  <>
                    Open <MenuPath parts={["Apple menu", "System Settings", "Focus"]} />.
                  </>,
                  <>Click Work, or click Add Focus to make a new one.</>,
                  <>Under Allowed Notifications, pick the people and apps that may still reach you.</>,
                  <>
                    Under Set a Schedule, click <strong className="font-semibold text-ink">Add Schedule…</strong>, then choose <strong className="font-semibold text-ink">Time</strong>.
                  </>,
                  <>
                    Set the times and days from each line above
                    {schedules.length === 2 ? ", then click Add Schedule… again for the second line" : schedules.length > 2 ? ", clicking Add Schedule… again for each line" : ""}.
                  </>,
                ]}
              />
            </div>
            <h3 className="mt-8 text-[16px] font-semibold text-ink">On your iPhone</h3>
            <div className="mt-3">
              <Steps
                items={[
                  <>
                    Open <MenuPath parts={["Settings", "Focus", "Work"]} />.
                  </>,
                  <>Under Set a Schedule, tap Add Schedule, then Time.</>,
                  <>Set the same times and days, and turn the schedule on.</>,
                ]}
              />
            </div>
            <p className="mt-5 text-[12.5px] leading-relaxed text-ink-muted">
              With Share Across Devices on in Focus settings, a Focus you turn on one device turns on the others too.
            </p>
          </>
        )}
      </Panel>
    </ToolGrid>
  );
}

function DayBar({ label, mask }: { label: string; mask: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-[12.5px] text-ink-muted">{label}</span>
      <div className="flex-1">
        <div className="flex h-3 gap-px overflow-hidden rounded-full bg-well">
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} className={cn("flex-1", mask[h] === "1" ? "bg-ember" : "bg-transparent")} />
          ))}
        </div>
        <div className="mt-1 flex justify-between font-mono text-[9.5px] text-ink-faint">
          {["12a", "6a", "12p", "6p", "12a"].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FocusPlannerGuide() {
  return (
    <>
      <Answer q="How do I schedule Focus on a Mac?">
        Open System Settings › Focus, pick a Focus such as Work, then under Set a Schedule click Add Schedule… and choose Time. Set the start, the end and the days.
        The best hours to protect are the ones when notifications interrupt you most, which is what this planner helps you find.
      </Answer>

      <h2>Why schedule a Focus instead of turning it on</h2>
      <p>
        A Focus only helps if it&apos;s on, and the hours you most need it are the hours you&apos;re too busy to remember. A schedule turns it on and off by itself
        every day. On a Mac, Focus decides which people and apps may still notify you; everything else is held quietly in Notification Center until the Focus ends.
      </p>
      <p>
        That matters because interruptions are expensive. In Gloria Mark&apos;s research at the University of California, Irvine, people took on average 23 minutes
        and 15 seconds to get back to an interrupted task. Protecting even two busy hours a day removes a lot of those.
      </p>

      <h2>How to pick the hours</h2>
      <ul>
        <li>
          <strong>Start with the loud hours, not the ideal ones.</strong> If messages pile up between 10 and noon, that&apos;s the window to protect, even if you&apos;d
          rather work deeply after lunch.
        </li>
        <li>
          <strong>Keep blocks long enough to matter.</strong> One hour is a start; two or three is where deep work happens. The planner joins hours that are one hour
          apart, so a short break doesn&apos;t split your schedule in two.
        </li>
        <li>
          <strong>Leave gaps to catch up.</strong> A Focus that runs all day tends to get switched off. Leave an hour between blocks to go through what came in.
        </li>
        <li>
          <strong>Do weekends separately.</strong> Weekend noise usually comes from different apps and different hours.
        </li>
      </ul>

      <h2>What to allow through</h2>
      <p>
        In the Focus settings, add the few people who may need you now, like family or your manager, and the apps that are truly time-sensitive, such as your calendar.
        Turn on Time Sensitive notifications if you want urgent alerts from other apps to break through. Leave group chats, mail and social apps off the list.
      </p>

      <h2>Finding your loudest hours</h2>
      <p>
        macOS doesn&apos;t keep a history of notifications, so it can&apos;t show you when they arrive. <Link href="/">Notifile</Link> keeps every notification on your
        Mac and shows a week-by-hour heat map of when they come in, then suggests the hours to protect from the last two weeks of weekdays.
      </p>
    </>
  );
}

export function FocusPlannerPreview() {
  const on = [9, 10, 11, 14, 15];
  return (
    <div className="w-[230px]">
      <p className="text-[11px] text-ink-muted">My Focus schedule</p>
      <div className="mt-3 flex h-8 gap-px overflow-hidden rounded-[8px] bg-well">
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h} className={cn("flex-1", on.includes(h) ? "bg-ember" : "bg-transparent")} />
        ))}
      </div>
      <div className="mt-3 space-y-1 font-mono text-[11px] text-ink">
        <p className="flex justify-between">
          <span className="text-ink-muted">Weekdays</span> 9:00 AM to 12:00 PM
        </p>
        <p className="flex justify-between">
          <span className="text-ink-muted">Weekdays</span> 2:00 PM to 4:00 PM
        </p>
      </div>
    </div>
  );
}
