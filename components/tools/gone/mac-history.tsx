"use client";

import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { MenuPath, Panel, Segmented, Steps, ToolGrid, Verdict, writeQuery } from "../ui";

const VERSIONS = [
  { id: "14", label: "Sonoma 14" },
  { id: "15", label: "Sequoia 15" },
  { id: "26", label: "Tahoe 26" },
] as const;

const CASES = [
  { id: "still", label: "It's still in Notification Center" },
  { id: "cleared", label: "I cleared it" },
  { id: "vanished", label: "It disappeared on its own" },
  { id: "missed", label: "I never saw it" },
] as const;
type Case = (typeof CASES)[number]["id"];

const DB = "~/Library/Group Containers/group.com.apple.usernoted/db2/db";

function answer(c: Case) {
  switch (c) {
    case "still":
      return {
        tone: "safe" as const,
        title: "You can still read it.",
        text: "It's in Notification Center for now. macOS trims older notifications and deletes anything you clear, so read or copy what you need soon.",
        steps: [
          <>Click the date and time at the right end of the menu bar, or swipe left with two fingers from the right edge of the trackpad.</>,
          <>Scroll down past the widgets. Notifications are grouped by app; click a stack to expand it.</>,
          <>Click the notification to open it in its app. That&apos;s the most reliable copy: the message itself is still in WhatsApp, Mail, Messages and so on.</>,
        ],
      };
    case "cleared":
      return {
        tone: "danger" as const,
        title: "macOS no longer has it.",
        text: "Clearing a notification deletes it from Notification Center straight away. macOS has no notification history and no undo. The content may still be inside the app that sent it.",
        steps: [
          <>Open the app that sent it. A message, email or payment usually still lives there, even though the alert is gone.</>,
          <>If the sender deleted the message too, the app won&apos;t have it either. Nothing in macOS can bring the alert back.</>,
          <>For next time: an app that keeps notifications, like <Link href="/">Notifile</Link>, copies each one out the moment it arrives, so clearing it doesn&apos;t lose it.</>,
        ],
      };
    case "vanished":
      return {
        tone: "warn" as const,
        title: "It was probably trimmed or withdrawn.",
        text: "Notification Center doesn't keep everything forever. Older notifications are removed over time, and an app can also withdraw its own notification, for example when you read the message on another device.",
        steps: [
          <>Check Notification Center once more: click the date and time in the menu bar and expand each app&apos;s stack.</>,
          <>Open the app that sent it. If you read the message on your iPhone, the app withdraws the Mac notification, but the message is still in the chat.</>,
          <>If the sender deleted it, both the message and its alert are gone. Only an app that saved the notification beforehand still has the text.</>,
        ],
      };
    case "missed":
      return {
        tone: "info" as const,
        title: "It may never have been shown.",
        text: "A Focus, Do Not Disturb, or the app's own notification settings can stop a banner appearing. Some of those still deliver silently to Notification Center; others don't deliver at all.",
        steps: [
          <>Look in Notification Center first. Silenced notifications are often delivered there quietly.</>,
          <>Check <MenuPath parts={["System Settings", "Notifications"]} />, pick the app, and make sure Allow notifications is on.</>,
          <>Check <MenuPath parts={["System Settings", "Focus"]} /> for a Focus that was on at the time.</>,
        ],
      };
  }
}

export function MacHistory() {
  const q = new URLSearchParams(useSearch());
  const version = (VERSIONS.find((v) => v.id === q.get("macos"))?.id ?? "15") as string;
  const c = (CASES.find((x) => x.id === q.get("case"))?.id ?? "cleared") as Case;
  const set = (next: Record<string, string>) => writeQuery({ macos: version, case: c, ...next });
  const a = answer(c);
  const vLabel = VERSIONS.find((v) => v.id === version)!.label;

  return (
    <ToolGrid>
      <Panel>
        <div className="grid gap-8 lg:grid-cols-[auto_1fr]">
          <div>
            <p className="text-[15px] font-medium text-ink">Your macOS</p>
            <div className="mt-2.5">
              <Segmented label="macOS version" options={[...VERSIONS]} value={version} onChange={(macos) => set({ macos })} />
            </div>
          </div>
          <div>
            <p className="text-[15px] font-medium text-ink">What happened to the notification?</p>
            <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
              {CASES.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => set({ case: x.id })}
                  aria-pressed={c === x.id}
                  className={
                    c === x.id
                      ? "rounded-[12px] bg-ink px-4 py-3 text-left text-[14px] font-medium text-surface"
                      : "rounded-[12px] bg-surface px-4 py-3 text-left text-[14px] text-ink-muted shadow-[0_0_0_1px_var(--line)] transition-colors hover:text-ink"
                  }
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-line pt-8">
          <Verdict tone={a.tone} title={a.title}>
            {a.text}
          </Verdict>
          <div className="mt-7 pl-6">
            <Steps items={a.steps} />
          </div>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-[16px] bg-line sm:grid-cols-3">
          {[
            { k: "Notification history", v: "None built in" },
            { k: "Cleared notifications", v: "Deleted at once" },
            { k: `On ${vLabel}`, v: "Same rules" },
          ].map((x) => (
            <div key={x.k} className="bg-surface px-5 py-4">
              <p className="text-[12.5px] text-ink-muted">{x.k}</p>
              <p className="mt-1 text-[16px] font-semibold text-ink">{x.v}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          macOS keeps what Notification Center shows in a database at <span className="font-mono text-[11.5px] text-ink">{DB}</span>. Only apps with Full Disk
          Access can read it, and it holds the same limited set you see.
        </p>
      </Panel>
    </ToolGrid>
  );
}

export function MacHistoryGuide() {
  return (
    <>
      <Answer q="Can I see old notifications on a Mac?">
        Only the ones still in Notification Center. macOS has no notification history: a notification you clear is deleted, and older ones are trimmed over time.
      </Answer>

      <h2>Where macOS keeps notifications</h2>
      <p>
        Everything you see in Notification Center lives in a small database that macOS manages, at <code>{DB}</code>. It&apos;s protected: only apps you&apos;ve given
        Full Disk Access can open it. It isn&apos;t a history. It holds the notifications Notification Center is currently showing, and macOS removes them as you clear
        them or as they age out.
      </p>

      <h2>How to see recent notifications</h2>
      <ol>
        <li>Click the date and time at the right of the menu bar, or swipe left from the right edge of the trackpad with two fingers.</li>
        <li>Scroll past the widgets to the notifications. Click an app&apos;s stack to expand it.</li>
        <li>Click a notification to open it in the app that sent it.</li>
      </ol>

      <h2>What each situation means</h2>
      <Table
        head={["What happened", "Still in macOS?", "Where to look"]}
        rows={[
          ["Still in Notification Center", "Yes", "Notification Center"],
          ["You cleared it", "No", "The app that sent it"],
          ["It disappeared on its own", "Usually no", "The app that sent it"],
          ["Silenced by a Focus", "Often yes", "Notification Center"],
        ]}
      />

      <h2>How to stop missing notifications</h2>
      <p>
        Most lost notifications are banners that slid away while you weren&apos;t looking. macOS lets you choose, app by app, how long a notification stays on
        screen. Open <strong>System Settings › Notifications</strong>, pick an app, and change its style:
      </p>
      <ul>
        <li>
          <strong>Banners</strong> appear for a few seconds and then move to Notification Center.
        </li>
        <li>
          <strong>Alerts</strong> stay on screen until you deal with them. Use these for the few apps that really matter, like your bank or calendar.
        </li>
      </ul>
      <p>
        In the same place, set <strong>Show previews</strong> to Always if you want the message text, not just the app name. And check{" "}
        <strong>System Settings › Focus</strong>: a Focus that turns on by schedule is the most common reason a notification never appears at all.
      </p>

      <h2>Keeping every notification from now on</h2>
      <p>
        macOS can&apos;t recover a notification once it&apos;s gone, but an app can copy each one out while it still exists. <Link href="/">Notifile</Link> reads
        that database every few seconds, read-only, and keeps every notification on your Mac, sorted into categories and searchable. Nothing is uploaded.
      </p>
    </>
  );
}

export function MacHistoryPreview() {
  return (
    <div className="w-[230px] space-y-1.5">
      {[
        { t: "In Notification Center", s: "Readable", c: "var(--cat-money)" },
        { t: "Cleared", s: "Deleted", c: "var(--cat-urgent)" },
        { t: "Trimmed with age", s: "Gone", c: "var(--cat-codes)" },
      ].map((x) => (
        <div key={x.t} className="flex items-center gap-2.5 rounded-[10px] bg-surface px-3 py-2 text-[12px] shadow-[0_0_0_1px_var(--line)]">
          <span className="size-2 rounded-full" style={{ background: x.c }} />
          <span className="flex-1 text-ink">{x.t}</span>
          <span className="text-ink-muted">{x.s}</span>
        </div>
      ))}
    </div>
  );
}
