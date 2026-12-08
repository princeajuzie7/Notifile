"use client";

import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { CopyLink, field, Label, Panel, Segmented, ToolGrid, writeQuery } from "../ui";
import { Code, CodeBlock } from "./code";

export const SOUNDS = ["Basso", "Blow", "Bottle", "Frog", "Funk", "Glass", "Hero", "Morse", "Ping", "Pop", "Purr", "Sosumi", "Submarine", "Tink"] as const;

/** AppleScript string literal: escape backslashes, then double quotes. */
export const asString = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
/** Shell single-quote a whole argument: close, escaped quote, reopen. */
export const shQuote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

export function script({ title, subtitle, message, sound }: { title: string; subtitle: string; message: string; sound: string }) {
  let s = `display notification ${asString(message)}`;
  if (title) s += ` with title ${asString(title)}`;
  if (subtitle) s += ` subtitle ${asString(subtitle)}`;
  if (sound) s += ` sound name ${asString(sound)}`;
  return s;
}

const DEFAULT = { title: "Build finished", subtitle: "notifile-web", message: "All 214 tests passed in 38s.", sound: "Glass" };
type Target = "terminal" | "script" | "launchd" | "node" | "swift";

export function OsascriptGenerator() {
  const q = new URLSearchParams(useSearch());
  const has = q.has("e");
  const v = {
    title: has ? (q.get("title") ?? "") : DEFAULT.title,
    subtitle: has ? (q.get("subtitle") ?? "") : DEFAULT.subtitle,
    message: has ? (q.get("message") ?? "") : DEFAULT.message,
    sound: has ? (q.get("sound") ?? "") : DEFAULT.sound,
  };
  const target = (["terminal", "script", "launchd", "node", "swift"] as const).find((t) => t === q.get("as")) ?? "terminal";
  const set = (next: Partial<typeof v> & { as?: Target }) => writeQuery({ ...v, as: target === "terminal" ? undefined : target, ...next, e: 1 });

  const apple = script(v);
  const cmd = `osascript -e ${shQuote(apple)}`;
  const codes: Record<Target, { label: string; code: string }> = {
    terminal: { label: "Terminal", code: cmd },
    script: {
      label: "Shell script",
      code: `#!/bin/bash
# notify.sh: run a command, then tell me how it went.
"$@"
status=$?
if [ $status -eq 0 ]; then
  ${cmd}
else
  # on run argv lets the shell pass the exit code in without any quoting games.
  osascript -e 'on run argv' -e ${shQuote(`display notification (item 1 of argv) with title ${asString(v.title ? `${v.title} (failed)` : "Failed")} sound name "Basso"`)} -e 'end run' "Exit code $status"
fi
exit $status`,
    },
    launchd: {
      label: "launchd, every day at 6 PM",
      code: `<?xml version="1.0" encoding="UTF-8"?>
<!-- Save as ~/Library/LaunchAgents/com.you.notify.plist, then run:
     launchctl load ~/Library/LaunchAgents/com.you.notify.plist -->
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.you.notify</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/bin/osascript</string>
    <string>-e</string>
    <string>${xml(apple)}</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>18</integer><key>Minute</key><integer>0</integer></dict>
</dict>
</plist>`,
    },
    node: {
      label: "Node.js",
      code: `import { execFile } from "node:child_process";

// execFile passes the script as one argument: no shell, so no shell quoting.
execFile("osascript", ["-e", ${JSON.stringify(apple)}], (err) => {
  if (err) console.error("Notification failed:", err.message);
});`,
    },
    swift: {
      label: "Swift (in your own app)",
      code: `import UserNotifications

let center = UNUserNotificationCenter.current()
_ = try await center.requestAuthorization(options: [.alert, .sound])

let content = UNMutableNotificationContent()
content.title = ${JSON.stringify(v.title)}
content.subtitle = ${JSON.stringify(v.subtitle)}
content.body = ${JSON.stringify(v.message)}
content.sound = .default // system sounds like "${v.sound || "Glass"}" aren't available by name here

try await center.add(UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: nil))`,
    },
  };

  return (
    <ToolGrid>
      <div className="grid items-start gap-4 lg:grid-cols-[0.9fr_1.1fr] [&>*]:min-w-0">
        <Panel title="Your notification">
          <div className="space-y-5">
            <Label text="Title">
              <input className={field} value={v.title} onChange={(e) => set({ title: e.target.value })} aria-label="Title" placeholder="Build finished" />
            </Label>
            <Label text="Subtitle (optional)">
              <input className={field} value={v.subtitle} onChange={(e) => set({ subtitle: e.target.value })} aria-label="Subtitle" placeholder="Optional" />
            </Label>
            <Label text="Message">
              <input className={field} value={v.message} onChange={(e) => set({ message: e.target.value })} aria-label="Message" placeholder="All tests passed" />
            </Label>
            <Label text="Sound" hint="The built-in sounds in /System/Library/Sounds.">
              <select
                value={v.sound}
                onChange={(e) => set({ sound: e.target.value })}
                aria-label="Sound"
                className={field}
              >
                <option value="">No sound</option>
                {SOUNDS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Label>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Your command" aside={<Segmented label="Format" value={target} onChange={(t) => set({ as: t })} options={(Object.keys(codes) as Target[]).map((k) => ({ id: k, label: k === "launchd" ? "launchd" : codes[k].label.split(" ")[0] }))} />}>
            <CodeBlock label={codes[target].label} code={codes[target].code} />
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
              Quotes and backslashes are escaped for you, for AppleScript and for the shell. The first time, macOS may ask to allow notifications from Script Editor:
              turn them on in System Settings › Notifications › Script Editor, or nothing appears.
            </p>
          </Panel>
          <CopyLink />
        </div>
      </div>
    </ToolGrid>
  );
}

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function OsascriptGuide() {
  return (
    <>
      <Answer q="How do I send a Mac notification from the command line?">
        Run <code>osascript -e &apos;display notification &quot;Done&quot; with title &quot;Build&quot;&apos;</code> in Terminal. It uses AppleScript&apos;s{" "}
        <code>display notification</code> command, which can also set a subtitle and a sound, and needs notifications allowed for Script Editor in System Settings.
      </Answer>

      <h2>The command, piece by piece</h2>
      <Code>{`osascript -e 'display notification "All tests passed" with title "Build finished" subtitle "notifile-web" sound name "Glass"'`}</Code>
      <Table
        head={["Part", "What it does", "Required"]}
        rows={[
          ["display notification \"…\"", "The message, the body of the banner", "Yes"],
          ["with title \"…\"", "The bold first line", "No"],
          ["subtitle \"…\"", "A second line under the title", "No"],
          ["sound name \"…\"", "A sound from /System/Library/Sounds", "No"],
        ]}
      />
      <p>
        The sound name is the file name without <code>.aiff</code>: Basso, Blow, Bottle, Frog, Funk, Glass, Hero, Morse, Ping, Pop, Purr, Sosumi, Submarine and Tink.
        A misspelled name plays nothing rather than failing.
      </p>

      <h2>Why your notification doesn&apos;t appear</h2>
      <p>
        On recent versions of macOS, notifications sent with <code>osascript</code> come from <strong>Script Editor</strong>, and macOS treats it like any other app. If
        it has never sent one, or its notifications are off, the command runs without error and nothing shows.
      </p>
      <ol>
        <li>Open System Settings › Notifications.</li>
        <li>Find Script Editor in the list. If it isn&apos;t there, open Script Editor once from /Applications/Utilities, run the command again, and check back.</li>
        <li>Turn on Allow notifications, and pick Banners or Alerts.</li>
        <li>Check that a Focus or Do Not Disturb isn&apos;t silencing it.</li>
      </ol>

      <h2>Getting the quoting right</h2>
      <p>
        Two languages are involved. AppleScript needs double quotes around each piece of text, with any <code>&quot;</code> or <code>\</code> inside escaped. The shell
        then needs the whole script in single quotes, and a single quote inside it has to be written as <code>&apos;\&apos;&apos;</code>. A message like{" "}
        <em>Tolu&apos;s &quot;draft&quot; is ready</em> breaks a hand-written command; the generator above escapes both layers.
      </p>
      <p>
        From Node.js, Python or any language that can start a process with a list of arguments, skip the shell entirely and pass the script as one argument. Then only
        the AppleScript escaping matters.
      </p>

      <h2>Running it on a schedule</h2>
      <p>
        For a reminder at a set time, a <strong>launchd</strong> agent in <code>~/Library/LaunchAgents</code> is the dependable choice on a Mac: it runs inside your
        login session, so the notification has somewhere to appear. Jobs run from <code>cron</code> start outside that session and may run without showing anything.
      </p>

      <h2>When to use something else</h2>
      <p>
        <code>osascript</code> is perfect for scripts, builds and quick reminders. It can&apos;t add buttons, respond to clicks or use your own icon; for that, an app
        uses the UserNotifications framework. To see how your text will look before you send it, try the{" "}
        <Link href="/tools/macos-notification-preview">macOS notification preview</Link>. And if your scripts send a lot of notifications,{" "}
        <Link href="/">Notifile</Link> files every one on your Mac under Builds &amp; Agents, so a build that failed at 2 AM is still there in the morning.
      </p>
    </>
  );
}

export function OsascriptPreview() {
  return (
    <div className="w-[240px] rounded-[12px] bg-well p-3.5 font-mono text-[11px] leading-relaxed text-ink">
      <p className="text-ink-muted">$ osascript -e</p>
      <p>
        &apos;display notification <span className="text-ember-text">&quot;All tests passed&quot;</span>
      </p>
      <p>
        with title <span className="text-ember-text">&quot;Build finished&quot;</span>
      </p>
      <p>
        sound name <span className="text-ember-text">&quot;Glass&quot;</span>&apos;
      </p>
    </div>
  );
}
