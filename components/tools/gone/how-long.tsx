"use client";

import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Label, NumberField, Panel, readNum, Segmented, ToolGrid, Verdict, writeQuery } from "../ui";

// Apple doesn't publish a retention period. These bands are a cautious reading of how Notification Center behaves:
// recent notifications stay until cleared; older ones get trimmed, usually within a few days. They are estimates.
const SAFE_H = 24;
const FADE_H = 72;
const SPAN_H = 7 * 24;

const UNITS = [
  { id: "min", label: "Minutes", h: 1 / 60, max: 600 },
  { id: "hours", label: "Hours", h: 1, max: 500 },
  { id: "days", label: "Days", h: 24, max: 60 },
] as const;
const YESNO = [
  { id: "no", label: "No" },
  { id: "yes", label: "Yes" },
] as const;

const ago = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`);

export function HowLong() {
  const q = new URLSearchParams(useSearch());
  const unit = UNITS.find((u) => u.id === q.get("unit")) ?? UNITS[1];
  const n = readNum(q, "n", 0, unit.max, 6);
  const cleared = q.get("cleared") === "yes";
  const opened = q.get("opened") === "yes";
  const set = (next: Record<string, string | number>) => writeQuery({ n, unit: unit.id, cleared: cleared ? "yes" : undefined, opened: opened ? "yes" : undefined, ...next });

  const hours = n * unit.h;
  const pos = Math.min(100, (hours / SPAN_H) * 100);

  const v = cleared
    ? { tone: "danger" as const, title: "Deleted when you cleared it.", text: "Clearing removes a notification from Notification Center straight away. macOS doesn't keep a copy." }
    : opened
      ? {
          tone: "warn" as const,
          title: "Probably withdrawn.",
          text: "Many apps remove their own notifications once you read the message in the app, on this Mac or another device. If it's not in Notification Center, that's why.",
        }
      : hours <= SAFE_H
        ? { tone: "safe" as const, title: "Most likely still there.", text: "A notification this recent is usually still in Notification Center, as long as you haven't cleared it." }
        : hours <= FADE_H
          ? { tone: "warn" as const, title: "It may still be there.", text: "After a day or two, Notification Center starts trimming older notifications. Check now; it may already be gone." }
          : { tone: "danger" as const, title: "Most likely gone.", text: "Notifications this old are usually trimmed from Notification Center. macOS keeps no history beyond that." };

  return (
    <ToolGrid>
      <Panel>
        <div className="grid gap-7 sm:grid-cols-[1fr_auto]">
          <Label text="When did it arrive?" hint="Roughly is fine.">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-28">
                <NumberField label="How long ago" value={n} max={unit.max} onChange={(x) => set({ n: x })} />
              </div>
              <Segmented label="Unit" options={UNITS.map((u) => ({ id: u.id, label: u.label }))} value={unit.id} onChange={(u) => set({ unit: u })} />
              <span className="text-[14px] text-ink-muted">ago</span>
            </div>
          </Label>
        </div>
        <div className="mt-7 grid gap-7 sm:grid-cols-2">
          <div>
            <p className="text-[15px] font-medium text-ink">Did you clear it?</p>
            <div className="mt-2.5">
              <Segmented label="Cleared" options={[...YESNO]} value={cleared ? "yes" : "no"} onChange={(x) => set({ cleared: x === "yes" ? "yes" : "" })} />
            </div>
          </div>
          <div>
            <p className="text-[15px] font-medium text-ink">Did you read it in the app?</p>
            <div className="mt-2.5">
              <Segmented label="Opened" options={[...YESNO]} value={opened ? "yes" : "no"} onChange={(x) => set({ opened: x === "yes" ? "yes" : "" })} />
            </div>
          </div>
        </div>

        {/* the timeline */}
        <div className="mt-10">
          <div className="relative h-14">
            <div className="absolute inset-x-0 top-5 flex h-3 overflow-hidden rounded-full" aria-hidden>
              <span className="h-full bg-cat-money/70" style={{ width: `${(SAFE_H / SPAN_H) * 100}%` }} />
              <span className="h-full bg-cat-codes/60" style={{ width: `${((FADE_H - SAFE_H) / SPAN_H) * 100}%` }} />
              <span className="h-full flex-1 bg-well" />
            </div>
            <div className="absolute top-0 -translate-x-1/2 transition-[left] duration-300" style={{ left: `${pos}%` }}>
              <span className={cn("block size-3.5 translate-y-[17px] rounded-full ring-4 ring-raised", cleared ? "bg-cat-urgent" : "bg-ember")} />
            </div>
          </div>
          <div className="flex justify-between font-mono text-[11px] text-ink-faint">
            <span>Arrived</span>
            <span>1 day</span>
            <span>3 days</span>
            <span>7 days+</span>
          </div>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-ink-muted">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-cat-money/70" /> Usually still there</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-cat-codes/60" /> May be trimmed</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-well shadow-[0_0_0_1px_var(--line)]" /> Usually gone</span>
          </p>
        </div>

        <div className="mt-9 border-t border-line pt-8">
          <Verdict tone={v.tone} title={v.title}>
            {v.text} It arrived {ago(hours)} ago.
          </Verdict>
        </div>
        <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">
          Apple doesn&apos;t publish how long Notification Center keeps notifications. These bands are an estimate from how it behaves, not an official rule.
        </p>
      </Panel>
    </ToolGrid>
  );
}

export function HowLongGuide() {
  return (
    <>
      <Answer q="How long does a Mac keep notifications?">
        Usually a few days at most, and only until you clear them. Apple doesn&apos;t publish an exact period, and macOS keeps no notification history once a
        notification is gone.
      </Answer>

      <h2>Three ways a notification leaves your Mac</h2>
      <ul>
        <li>
          <strong>You clear it.</strong> Clicking the close button or Clear All deletes it at once.
        </li>
        <li>
          <strong>The app withdraws it.</strong> Read the message in WhatsApp, Mail or Messages, here or on your iPhone, and the app often removes its notification.
          A sender deleting a message does the same.
        </li>
        <li>
          <strong>It ages out.</strong> Notification Center trims older notifications. In practice that tends to be within a few days.
        </li>
      </ul>

      <h2>Rough guide</h2>
      <Table
        head={["Arrived", "Not cleared", "Cleared"]}
        rows={[
          ["Minutes ago", "Almost certainly there", "Gone"],
          ["Today", "Usually there", "Gone"],
          ["2 to 3 days ago", "May be trimmed", "Gone"],
          ["A week ago", "Usually gone", "Gone"],
        ]}
      />
      <p>These are estimates from how Notification Center behaves, not a rule Apple has published.</p>

      <h2>Find it before it&apos;s gone</h2>
      <p>
        If a notification matters, check Notification Center as soon as you can. Click the date and time in the menu bar, scroll past the widgets, and expand the
        app&apos;s stack: macOS groups notifications by app, so an older one can sit under a newer one from the same sender.
      </p>
      <p>
        If it&apos;s not there, go to the app. The alert is only a pointer: the message, email or payment usually still lives inside the app that sent it, even after
        the notification has been cleared or withdrawn.
      </p>

      <h2>Make important notifications stay on screen</h2>
      <p>
        In <strong>System Settings › Notifications</strong>, pick an app and set its style to <strong>Alerts</strong>. Alerts stay on screen until you dismiss them,
        instead of sliding away after a few seconds like banners. It&apos;s worth doing for your bank, calendar and the people you most need to hear from.
      </p>

      <h2>Why a Focus can make it look shorter</h2>
      <p>
        When a Focus or Do Not Disturb is on, many notifications are delivered silently, straight to Notification Center, with no banner. You never saw them arrive,
        so by the time you look they may already have been withdrawn or trimmed. If you use a Focus schedule, check Notification Center when it ends.
      </p>

      <h2>Keeping notifications for longer</h2>
      <p>
        There&apos;s no setting in macOS to keep notifications longer. <Link href="/">Notifile</Link> keeps each one the moment it arrives, for as long as you like,
        and shows the ones macOS has already deleted.
      </p>
    </>
  );
}

export function HowLongPreview() {
  return (
    <div className="w-[230px]">
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-3 flex h-2.5 overflow-hidden rounded-full">
          <span className="w-[14%] bg-cat-money/70" />
          <span className="w-[29%] bg-cat-codes/60" />
          <span className="flex-1 bg-well" />
        </div>
        <span className="absolute top-[7px] left-[30%] size-3 rounded-full bg-ember ring-4 ring-raised" />
      </div>
      <div className="flex justify-between font-mono text-[10px] text-ink-faint">
        <span>Arrived</span>
        <span>3 days</span>
        <span>7 days+</span>
      </div>
      <p className="mt-3 text-[12.5px] font-semibold text-ink">It may still be there.</p>
    </div>
  );
}
