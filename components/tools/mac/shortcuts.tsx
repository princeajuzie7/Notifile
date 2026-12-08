"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { MenuPath, Panel, ToolGrid, writeQuery } from "../ui";

type Way = { task: string; how: React.ReactNode; keys?: string[]; when?: string; text: string };

const WAYS: Way[] = [
  { task: "Open Notification Center", how: "Click the date and time in the menu bar", text: "open notification center click date time menu bar", when: "Big Sur and later" },
  { task: "Open Notification Center", how: "Swipe left with two fingers from the right edge of the trackpad", text: "open notification center swipe trackpad gesture" },
  { task: "Open Notification Center", how: "Press Globe (fn) and N", keys: ["fn", "N"], text: "open notification center keyboard shortcut globe fn n", when: "Monterey and later" },
  { task: "Close Notification Center", how: "Click anywhere outside it, or press Escape", keys: ["esc"], text: "close notification center escape" },
  { task: "Clear one notification", how: "Hover over it and click the ✕ in its corner", text: "clear dismiss one notification close x" },
  { task: "Clear a whole group", how: "Hover over the stack and click Clear All", text: "clear all group stack notifications" },
  { task: "Clear a whole group", how: "Hold Option while hovering, then click the ✕", keys: ["⌥"], text: "clear all option hover", when: "Varies by version" },
  { task: "Expand a stack", how: "Click the stack to see every notification in it", text: "expand stack group show more" },
  { task: "Act on a notification", how: "Hover, then click Options or the arrow for replies and actions", text: "reply options actions notification" },
  { task: "Turn on Do Not Disturb", how: <MenuPath parts={["Control Center", "Focus", "Do Not Disturb"]} />, text: "do not disturb turn on control center focus" },
  { task: "Turn on Do Not Disturb", how: "Option-click the date and time in the menu bar", keys: ["⌥", "click"], text: "do not disturb option click clock", when: "Varies by version" },
  { task: "Set your own shortcut", how: <MenuPath parts={["System Settings", "Keyboard", "Keyboard Shortcuts", "Mission Control"]} />, text: "set keyboard shortcut notification center do not disturb mission control", when: "Ventura and later" },
  { task: "Change notification settings", how: <MenuPath parts={["System Settings", "Notifications"]} />, text: "notification settings preferences" },
];

export function Shortcuts() {
  const q = new URLSearchParams(useSearch());
  const find = q.get("q") ?? "";
  const words = find.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = WAYS.filter((w) => words.every((x) => `${w.task} ${w.text}`.toLowerCase().includes(x)));

  return (
    <ToolGrid>
      <Panel>
        <label className="flex h-12 items-center gap-3 rounded-[12px] bg-surface px-4 shadow-[0_0_0_1px_var(--line)] focus-within:shadow-[0_0_0_2px_var(--ember)]">
          <Search className="size-4 text-ink-muted" />
          <input
            value={find}
            onChange={(e) => writeQuery({ q: e.target.value || undefined })}
            aria-label="Search shortcuts"
            placeholder="Search, like “clear all” or “do not disturb”"
            className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-faint"
          />
        </label>

        <ul className="mt-6 divide-y divide-line">
          {shown.map((w, i) => (
            <li key={i} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[200px_1fr_auto] sm:items-center">
              <span className="text-[14.5px] font-semibold text-ink">{w.task}</span>
              <span className="text-[14px] leading-relaxed text-ink-muted">
                {w.how}
                {w.when && <span className="ml-2 inline-block rounded-full bg-well px-2 py-0.5 align-middle text-[11px] text-ink-muted">{w.when}</span>}
              </span>
              {w.keys ? (
                <span className="flex gap-1">
                  {w.keys.map((k) => (
                    <kbd key={k} className="min-w-8 rounded-[7px] bg-surface px-2 py-1 text-center font-mono text-[12px] text-ink shadow-[0_0_0_1px_var(--line),inset_0_-2px_0_var(--line)]">
                      {k}
                    </kbd>
                  ))}
                </span>
              ) : (
                <span className="hidden sm:block" />
              )}
            </li>
          ))}
          {shown.length === 0 && <li className="py-6 text-[14.5px] text-ink-muted">Nothing matches “{find}”. Try “clear”, “open” or “focus”.</li>}
        </ul>
        <p className="mt-5 text-[12.5px] leading-relaxed text-ink-muted">Items marked with a version work there; the rest work on any recent macOS. Menu names may differ slightly on older Macs.</p>
      </Panel>
    </ToolGrid>
  );
}

export function ShortcutsGuide() {
  return (
    <>
      <Answer q="How do I open Notification Center on a Mac?">
        Click the date and time at the right of the menu bar, or swipe left with two fingers from the right edge of your trackpad. On macOS Monterey and later
        you can also press Globe (fn) and N.
      </Answer>

      <h2>Give Notification Center its own shortcut</h2>
      <p>macOS lists Notification Center and Do Not Disturb among its keyboard shortcuts, without a key assigned. To add one:</p>
      <ol>
        <li>Open System Settings › Keyboard and click Keyboard Shortcuts.</li>
        <li>Choose Mission Control on the left.</li>
        <li>Switch on Show Notification Center, or Turn Do Not Disturb On/Off, then double-click the empty shortcut and press the keys you want.</li>
      </ol>

      <h2>Clearing notifications</h2>
      <Table
        head={["To clear", "Do this"]}
        rows={[
          ["One notification", "Hover, then click ✕"],
          ["A group", "Hover the stack, then Clear All"],
          ["Everything", "Clear each group; there is no single Clear All for every app"],
        ]}
      />

      <h2>Gestures worth knowing</h2>
      <p>
        On a trackpad, two fingers swiping left from the very right edge opens Notification Center, and swiping right closes it. In the panel, you can swipe a
        single notification to the right to reveal its options, or two-finger click it for the same menu. If the edge swipe does nothing, check System Settings
        › Trackpad › More Gestures, where Notification Center has its own switch.
      </p>

      <h2>Acting on a notification</h2>
      <p>
        Hovering over a banner shows its actions. Messages and many chat apps let you reply in place, calendars offer to snooze, and every app has Options with
        settings like Mute for 1 hour or Turn Off. Clicking the notification itself opens the app at that message or event.
      </p>

      <h2>Do Not Disturb from the menu bar</h2>
      <p>
        Control Center, the switch icon in the menu bar, has a Focus button. Click it for Do Not Disturb and any other Focus you have set up, each with options to
        turn it on for an hour, until this evening, or until you leave a place. Dragging Focus out of Control Center onto the menu bar gives it its own icon, one
        click away.
      </p>

      <h2>Cleared means gone</h2>
      <p>
        When you clear a notification on a Mac, macOS deletes it. There is no history to scroll back through, and even the ones you leave alone are removed
        after a while. <Link href="/">Notifile</Link> keeps a copy of every notification before that happens, so clearing your screen no longer means losing
        the code, the message or the payment alert.
      </p>
    </>
  );
}

export function ShortcutsPreview() {
  return (
    <div className="w-[230px] space-y-2.5 text-[12px]">
      {[
        ["Notification Center", ["fn", "N"]],
        ["Clear a group", ["⌥", "✕"]],
        ["Do Not Disturb", ["⌥", "click"]],
      ].map(([t, keys]) => (
        <div key={t as string} className="flex items-center justify-between text-ink">
          <span>{t}</span>
          <span className="flex gap-1">
            {(keys as string[]).map((k) => (
              <kbd key={k} className="rounded-[6px] bg-surface px-1.5 py-0.5 font-mono text-[11px] shadow-[0_0_0_1px_var(--line),inset_0_-2px_0_var(--line)]">
                {k}
              </kbd>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}
