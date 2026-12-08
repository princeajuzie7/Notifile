"use client";

import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Panel, Segmented, ToolGrid, writeQuery } from "../ui";

const SCENES = [
  { id: "work", label: "Deep work" },
  { id: "sleep", label: "Sleep" },
  { id: "meeting", label: "A meeting" },
  { id: "present", label: "Presenting" },
  { id: "driving", label: "Driving" },
] as const;
type Scene = (typeof SCENES)[number]["id"];

type Row = { what: string; dnd: string; focus: string };
type Plan = { pick: "dnd" | "focus"; why: string; rows: Row[] };

const PLANS: Record<Scene, Plan> = {
  work: {
    pick: "focus",
    why: "A Work Focus lets your team and calendar through and holds back everything else, every weekday, without you touching it.",
    rows: [
      { what: "Who gets through", dnd: "Only people and apps you add to it", focus: "Your own list, e.g. your team and Slack" },
      { what: "Turns on by itself", dnd: "Only with a schedule you add", focus: "On a schedule, at a place, or when you open an app" },
      { what: "Focus filters", dnd: "Rarely worth it", focus: "Show only work calendars, mail accounts or Safari tab groups" },
    ],
  },
  sleep: {
    pick: "focus",
    why: "The Sleep Focus runs on your sleep schedule, and you can still let a few people reach you if something is urgent.",
    rows: [
      { what: "Who gets through", dnd: "Only people and apps you add", focus: "Family, or nobody" },
      { what: "Schedule", dnd: "One you add yourself", focus: "Built around your sleep times" },
      { what: "Lock Screen", dnd: "Dims notifications on iPhone if you choose", focus: "Dims the Lock Screen on iPhone" },
    ],
  },
  meeting: {
    pick: "dnd",
    why: "For one meeting, Do Not Disturb for an hour is the fastest switch. Nothing to set up.",
    rows: [
      { what: "How quick", dnd: "Two clicks in Control Center, for 1 hour or until this evening", focus: "Same, once you've made it" },
      { what: "Who gets through", dnd: "Only people and apps you add", focus: "Your own list" },
      { what: "Others see it", dnd: "Focus status, if you share it", focus: "Focus status, if you share it" },
    ],
  },
  present: {
    pick: "dnd",
    why: "Do Not Disturb plus the setting that hides notifications while mirroring keeps your screen clean in front of people.",
    rows: [
      { what: "Banners on screen", dnd: "Silenced", focus: "Silenced, except what you allow" },
      { what: "Mirroring setting", dnd: "Notifications › When mirroring or sharing the display, off", focus: "Same setting applies" },
      { what: "Time Sensitive alerts", dnd: "Only if you allow them", focus: "Only if you allow them" },
    ],
  },
  driving: {
    pick: "focus",
    why: "The Driving Focus is an iPhone Focus. It can turn on when your iPhone connects to your car and can auto-reply to messages.",
    rows: [
      { what: "Where it exists", dnd: "Mac and iPhone", focus: "Driving is iPhone only" },
      { what: "Turns on by itself", dnd: "No", focus: "When connected to car Bluetooth or CarPlay, or when motion is detected" },
      { what: "Auto-reply", dnd: "No", focus: "Can reply to people you choose" },
    ],
  },
};

export function FocusVsDnd() {
  const q = new URLSearchParams(useSearch());
  const scene = (SCENES.find((s) => s.id === q.get("for"))?.id ?? "work") as Scene;
  const plan = PLANS[scene];

  return (
    <ToolGrid>
      <Panel>
        <p className="text-[15px] font-medium text-ink">What are you doing?</p>
        <div className="mt-2.5">
          <Segmented label="Scenario" options={[...SCENES]} value={scene} onChange={(s) => writeQuery({ for: s })} />
        </div>

        <div className="mt-9 border-t border-line pt-7">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-ink-muted uppercase">Use this</p>
          <p className="mt-2 font-display text-[30px] leading-tight font-bold tracking-[-0.03em] text-ink">
            {plan.pick === "dnd" ? "Do Not Disturb" : scene === "sleep" ? "The Sleep Focus" : scene === "driving" ? "The Driving Focus" : "A Work Focus"}
          </p>
          <p className="mt-2 max-w-[620px] text-[15px] leading-relaxed text-ink-muted">{plan.why}</p>

          <div className="mt-7 overflow-x-auto">
            <table className="w-full min-w-[520px] text-[14px]">
              <thead>
                <tr className="font-mono text-[10.5px] tracking-[0.14em] text-ink-muted uppercase">
                  <th className="pb-3 text-left font-semibold" />
                  <th className={cn("pb-3 text-left font-semibold", plan.pick === "dnd" && "text-ember-text")}>Do Not Disturb</th>
                  <th className={cn("pb-3 text-left font-semibold", plan.pick === "focus" && "text-ember-text")}>Custom Focus</th>
                </tr>
              </thead>
              <tbody>
                {plan.rows.map((r) => (
                  <tr key={r.what} className="border-t border-line align-top">
                    <td className="py-3 pr-4 text-ink-muted">{r.what}</td>
                    <td className={cn("py-3 pr-4", plan.pick === "dnd" ? "text-ink" : "text-ink-muted")}>{r.dnd}</td>
                    <td className={cn("py-3", plan.pick === "focus" ? "text-ink" : "text-ink-muted")}>{r.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Panel>
    </ToolGrid>
  );
}

export function FocusVsDndGuide() {
  return (
    <>
      <Answer q="What's the difference between Focus and Do Not Disturb?">
        Do Not Disturb is one of the Focus modes. It silences everything except the people and apps you allow. Other Focus modes, like Work or Sleep, do the
        same job with their own allowed lists, schedules and filters, so each part of your day can let through something different.
      </Answer>

      <h2>Do Not Disturb is a Focus</h2>
      <p>
        Since macOS Monterey and iOS 15, Do Not Disturb lives inside Focus, next to Sleep, Personal, Work and any you create. They all work the same way:
        notifications from anyone not on the allowed list are delivered silently to Notification Center instead of appearing on screen. Nothing is lost; it
        just waits.
      </p>

      <h2>Side by side</h2>
      <Table
        head={["", "Do Not Disturb", "Custom Focus"]}
        rows={[
          ["Allowed people and apps", "Yes", "Yes"],
          ["Time Sensitive notifications", "You choose", "You choose"],
          ["Schedules", "Yes", "Yes"],
          ["Focus filters", "Yes", "Yes, the main reason to make one"],
          ["Share Focus status", "Yes", "Yes"],
          ["Share across devices", "Yes", "Yes"],
        ]}
      />
      <p>
        Repeated calls (letting a second call from the same person within three minutes through) is set in a Focus on iPhone, under its People settings. Share
        across devices sits at the bottom of the Focus settings on Mac and iPhone.
      </p>

      <h2>What Time Sensitive means</h2>
      <p>
        Apps can mark a notification as Time Sensitive: a delivery at the door, a security alert, a reminder that is due. If you allow Time Sensitive
        notifications in a Focus, those break through; everything else waits.
      </p>

      <h2>Setting up a Focus that works</h2>
      <ol>
        <li>Open System Settings › Focus and click Add Focus, or pick Work, Personal or Sleep.</li>
        <li>Under Allowed Notifications, add the few people and apps who should still reach you.</li>
        <li>Decide whether Time Sensitive notifications may break through.</li>
        <li>Add a schedule, so the Focus turns on by itself at the right time.</li>
        <li>Optionally add Focus filters, to show only work calendars or a single mail account while it is on.</li>
      </ol>

      <h2>What you missed is still there</h2>
      <p>
        When a Focus ends, the notifications it held back sit in Notification Center until macOS clears them. <Link href="/">Notifile</Link> keeps every one
        and shows the few that mattered when you come back, so a long Focus never costs you a message.
      </p>
    </>
  );
}

export function FocusVsDndPreview() {
  return (
    <div className="w-[230px] font-mono text-[11px]">
      <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-2 text-ink-muted">
        <span />
        <span>DND</span>
        <span className="text-ember-text">FOCUS</span>
        {[
          ["Allowed people", "✓", "✓"],
          ["Schedules", "✓", "✓"],
          ["Filters", "✓", "✓"],
          ["Driving", "–", "iPhone"],
        ].map(([a, b, c]) => (
          <span key={a} className="contents">
            <span className="text-ink">{a}</span>
            <span>{b}</span>
            <span className="text-ink">{c}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
