"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { MenuPath, Panel, Toggle, ToolGrid, writeQuery } from "../ui";

const GOALS = [
  { id: "work", label: "Fewer interruptions while I work" },
  { id: "quiet", label: "No sounds" },
  { id: "codes", label: "Still see sign-in codes" },
  { id: "night", label: "Quiet at night" },
  { id: "private", label: "Hide message previews when locked" },
  { id: "screen", label: "Nothing pops up while I share my screen" },
  { id: "badges", label: "Fewer red badges on the Dock" },
] as const;
type GoalId = (typeof GOALS)[number]["id"];

type Item = { title: string; path: string[]; text: string };

const ITEMS: Record<GoalId, Item[]> = {
  work: [
    { title: "Turn off apps that never need you now", path: ["System Settings", "Notifications"], text: "Pick each store, game or social app and switch off Allow notifications. You can turn any of them back on later." },
    { title: "Make the rest disappear on their own", path: ["System Settings", "Notifications", "an app"], text: "Set the alert style to Banners, not Alerts. Banners slide away; Alerts stay until you click them." },
    { title: "Add a Work Focus on a schedule", path: ["System Settings", "Focus"], text: "Add a Work Focus, allow only the people and apps that matter, and add a schedule for your working hours." },
  ],
  quiet: [
    { title: "Switch off sounds app by app", path: ["System Settings", "Notifications", "an app"], text: "Turn off Play sound for notification. The notification still arrives, silently." },
    { title: "Or silence everything at once", path: ["Control Center", "Focus"], text: "Turn on Do Not Disturb. Notifications are still delivered to Notification Center, just without sound or banners." },
  ],
  codes: [
    { title: "Keep Messages allowed", path: ["System Settings", "Notifications", "Messages"], text: "Leave Allow notifications on, so codes texted to your iPhone appear on your Mac when Text Message Forwarding is on." },
    { title: "Let codes through your Focus", path: ["System Settings", "Focus", "a Focus"], text: "Add Messages, or the people and apps that send you codes, to the allowed list. Otherwise they wait until the Focus ends." },
    { title: "Allow previews while you're using the Mac", path: ["System Settings", "Notifications"], text: "Set Show previews to When Unlocked, so you can read a code without opening the app." },
  ],
  night: [
    { title: "Use the Sleep Focus on a schedule", path: ["System Settings", "Focus", "Sleep"], text: "Add a schedule for the hours you sleep. Allow only the people who might need you in an emergency." },
    { title: "Stop notifications on a sleeping display", path: ["System Settings", "Notifications"], text: "Turn off Allow notifications when the display is sleeping, so nothing wakes the screen." },
  ],
  private: [
    { title: "Hide previews when locked", path: ["System Settings", "Notifications"], text: "Set Show previews to When Unlocked, or Never. A locked Mac then shows only the app's name." },
    { title: "Or keep them off the lock screen", path: ["System Settings", "Notifications"], text: "Turn off Allow notifications when the screen is locked." },
    { title: "Hide previews for one app only", path: ["System Settings", "Notifications", "an app"], text: "Set that app's Show previews to Never, for banking or chat apps you want to keep private." },
  ],
  screen: [
    { title: "Block notifications while mirroring", path: ["System Settings", "Notifications"], text: "Turn off Allow notifications when mirroring or sharing the display. Nothing pops up in a presentation or a screen share." },
    { title: "Turn on Do Not Disturb before you present", path: ["Control Center", "Focus"], text: "A quick extra guard for calls and demos where you share a single window." },
  ],
  badges: [
    { title: "Switch off badges for noisy apps", path: ["System Settings", "Notifications", "an app"], text: "Turn off Badge application icon. The app still notifies, but stops showing a red count on its Dock icon." },
  ],
};

export function SettingsChecklist() {
  const q = new URLSearchParams(useSearch());
  const picked = (q.get("want")?.split(",") ?? ["work", "private"]).filter((g): g is GoalId => GOALS.some((x) => x.id === g));
  const done = new Set(q.get("done")?.split(",").filter(Boolean) ?? []);
  const set = (want: string[], d: Set<string>) => writeQuery({ want: want.join(",") || "none", done: [...d].join(",") || undefined });

  const items = picked.flatMap((g) => ITEMS[g].map((it, i) => ({ ...it, id: `${g}-${i}` })));
  const finished = items.filter((i) => done.has(i.id)).length;

  return (
    <ToolGrid>
      <Panel title="What do you want?">
        <div className="space-y-1">
          {GOALS.map((g) => {
            const on = picked.includes(g.id);
            return (
              <div key={g.id} className="flex items-center justify-between gap-4 py-2">
                <span className="text-[15px] text-ink">{g.label}</span>
                <Toggle label={g.label} on={on} onChange={(v) => set(v ? [...picked, g.id] : picked.filter((x) => x !== g.id), done)} />
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Your checklist" aside={items.length > 0 && <span className="font-mono text-[12px] text-ink-muted tabular">{finished} of {items.length} done</span>}>
        {items.length === 0 ? (
          <p className="text-[15px] text-ink-muted">Pick at least one thing above.</p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((it) => {
              const ok = done.has(it.id);
              return (
                <li key={it.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-label={ok ? `Mark "${it.title}" not done` : `Mark "${it.title}" done`}
                    aria-pressed={ok}
                    onClick={() => {
                      const d = new Set(done);
                      if (ok) d.delete(it.id);
                      else d.add(it.id);
                      set(picked, d);
                    }}
                    className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors", ok ? "bg-ember text-on-ember" : "shadow-[inset_0_0_0_1.5px_var(--line-strong)]")}
                  >
                    {ok && <Check className="size-3.5" strokeWidth={3} />}
                  </button>
                  <div className={cn("min-w-0", ok && "opacity-55")}>
                    <p className="text-[15.5px] font-semibold text-ink">{it.title}</p>
                    <p className="mt-1.5">
                      <MenuPath parts={it.path} />
                    </p>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{it.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">Setting names follow macOS Sonoma and later. Some wording differs slightly between versions.</p>
      </Panel>
    </ToolGrid>
  );
}

export function SettingsChecklistGuide() {
  return (
    <>
      <Answer q="How do I change notification settings on a Mac?">
        Open System Settings › Notifications. The top of the page controls previews and when notifications can appear; below it, each app has its own switch,
        alert style, sound, badge and preview settings.
      </Answer>

      <h2>The settings that matter</h2>
      <Table
        head={["Setting", "Where", "What it does"]}
        rows={[
          ["Allow notifications", "Each app", "Turns the app's notifications on or off"],
          ["Alert style", "Each app", "Banners slide away, Alerts stay until clicked"],
          ["Show previews", "Top, or each app", "Always, When Unlocked or Never"],
          ["Play sound", "Each app", "Sound on or off for that app"],
          ["Badge application icon", "Each app", "The red count on the Dock icon"],
          ["Notification grouping", "Each app", "Automatic, By App or Off"],
          ["When the display is sleeping", "Top", "Whether notifications wake the screen"],
          ["When mirroring or sharing", "Top", "Whether they appear in a screen share"],
        ]}
      />

      <h2>Banners or Alerts?</h2>
      <p>
        Banners appear in the corner and slide away after a few seconds. Alerts stay on screen until you click them. For almost every app, Banners are enough:
        keep Alerts for the few things you must act on, like a calendar reminder.
      </p>

      <h2>Previews and privacy</h2>
      <p>
        Show previews decides whether a notification shows its words or just the app&apos;s name. Always shows them everywhere, When Unlocked hides them on the
        lock screen, and Never hides them everywhere until you click. You can set it once for every app at the top of the Notifications page, then override it
        per app, so a banking app stays private while a calendar keeps its details.
      </p>

      <h2>Grouping, badges and sounds</h2>
      <p>
        Notification grouping stacks an app&apos;s notifications. Automatic groups by conversation or topic, By App puts everything from the app in one stack,
        and Off shows each one on its own. Badges are the red counts on Dock icons; turning them off for noisy apps removes a constant small pull to look.
        Sounds are worth keeping only for the few apps you need to hear from right away.
      </p>

      <h2>Turning notifications off doesn&apos;t mean missing them</h2>
      <p>
        The hard part of muting an app is the fear of missing something it sends. macOS deletes notifications after a few days anyway.{" "}
        <Link href="/">Notifile</Link> keeps every one on your Mac and files it, so you can quiet an app and still find what it said later.
      </p>
    </>
  );
}

export function SettingsChecklistPreview() {
  return (
    <div className="w-[230px] space-y-2.5">
      {["Hide previews when locked", "Banners, not Alerts", "Work Focus on a schedule"].map((t, i) => (
        <div key={t} className="flex items-center gap-2.5 text-[12.5px] text-ink">
          <span className={cn("flex size-5 items-center justify-center rounded-full", i < 2 ? "bg-ember text-on-ember" : "shadow-[inset_0_0_0_1.5px_var(--line-strong)]")}>
            {i < 2 && <Check className="size-3" strokeWidth={3} />}
          </span>
          <span className={i < 2 ? "text-ink-muted line-through" : ""}>{t}</span>
        </div>
      ))}
    </div>
  );
}
