"use client";

import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { MenuPath, Panel, Segmented, Steps, ToolGrid, writeQuery } from "../ui";

const VERSIONS = [
  { id: "tahoe", label: "Tahoe 26" },
  { id: "sequoia", label: "Sequoia 15" },
  { id: "sonoma", label: "Sonoma 14" },
  { id: "ventura", label: "Ventura 13" },
  { id: "older", label: "Monterey or older" },
] as const;
const GOALS = [
  { id: "grant", label: "Give an app access" },
  { id: "remove", label: "Take access away" },
  { id: "check", label: "See which apps have it" },
] as const;
type Version = (typeof VERSIONS)[number]["id"];
type Goal = (typeof GOALS)[number]["id"];

function steps(version: Version, goal: Goal): React.ReactNode[] {
  const older = version === "older";
  const open = older ? (
    <>
      Open <MenuPath parts={["Apple menu", "System Preferences", "Security & Privacy"]} />, then the <strong>Privacy</strong> tab.
    </>
  ) : (
    <>
      Open <MenuPath parts={["Apple menu", "System Settings", "Privacy & Security"]} />.
    </>
  );
  const list = older ? (
    <>
      Choose <strong>Full Disk Access</strong> in the list on the left, then click the lock at the bottom and enter your password.
    </>
  ) : (
    <>
      Scroll down and click <strong>Full Disk Access</strong>.
    </>
  );
  if (goal === "check")
    return [open, list, "Every app in the list has been offered access. The ones switched on (or ticked) have it right now.", "Anything you don't recognise, or no longer use, is worth switching off."];
  if (goal === "remove")
    return [
      open,
      list,
      older ? "Untick the app, or select it and click the − button." : "Switch the app off, or select it and click the − button to remove it from the list.",
      older ? "Click the lock again to save." : "Enter your password or use Touch ID if asked.",
      "Quit and reopen the app. Until then it may keep the access it already had.",
    ];
  return [
    open,
    list,
    older ? "Click the + button and choose the app from Applications." : "Click the + button at the bottom of the list, enter your password or use Touch ID, and choose the app from Applications.",
    older ? "Make sure the app is ticked, then click the lock to save." : "Make sure the switch next to the app is on.",
    "Quit and reopen the app if it asks you to. Most apps only notice the new access after a restart.",
  ];
}

export function FullDiskAccess() {
  const q = new URLSearchParams(useSearch());
  const version = (VERSIONS.find((v) => v.id === q.get("macos"))?.id ?? "sequoia") as Version;
  const goal = (GOALS.find((g) => g.id === q.get("goal"))?.id ?? "grant") as Goal;
  const set = (next: Record<string, string>) => writeQuery({ macos: version, goal, ...next });

  return (
    <ToolGrid>
      <Panel>
        <div className="grid gap-7 lg:grid-cols-2">
          <div>
            <p className="text-[15px] font-medium text-ink">Your macOS</p>
            <div className="mt-2.5">
              <Segmented label="macOS version" options={[...VERSIONS]} value={version} onChange={(v) => set({ macos: v })} />
            </div>
            <p className="mt-2 text-[12.5px] text-ink-muted">Not sure? Apple menu › About This Mac shows the name and number.</p>
          </div>
          <div>
            <p className="text-[15px] font-medium text-ink">What do you want to do?</p>
            <div className="mt-2.5">
              <Segmented label="Goal" options={[...GOALS]} value={goal} onChange={(g) => set({ goal: g })} />
            </div>
          </div>
        </div>

        <div className="mt-9 border-t border-line pt-7">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-ink-muted uppercase">
            {GOALS.find((g) => g.id === goal)!.label} · {VERSIONS.find((v) => v.id === version)!.label}
          </p>
          <div className="mt-5">
            <Steps items={steps(version, goal)} />
          </div>
          <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">
            Only give Full Disk Access to apps you trust and downloaded from the maker or the App Store. It lets an app read files other apps keep private.
          </p>
        </div>
      </Panel>
    </ToolGrid>
  );
}

export function FullDiskAccessGuide() {
  return (
    <>
      <Answer q="What is Full Disk Access on Mac?">
        Full Disk Access is a macOS privacy permission that lets an app read files other apps keep private, like Mail, Messages, Safari history and the
        notification database. You grant it in System Settings › Privacy & Security › Full Disk Access.
      </Answer>

      <h2>What Full Disk Access allows</h2>
      <p>
        macOS protects certain folders even from apps you run yourself. Without Full Disk Access, an app can&apos;t read your Mail and Messages data, Safari
        history, Time Machine settings, or the files other apps store in their private containers. That includes the database where Notification Center keeps
        your notifications.
      </p>
      <p>It doesn&apos;t give an app administrator rights, and it doesn&apos;t let it change system files. It is about reading data, not taking over your Mac.</p>

      <h2>Which apps need it, and why</h2>
      <Table
        head={["Kind of app", "Why it asks"]}
        rows={[
          ["Backup tools", "To copy everything, including Mail and Messages"],
          ["Terminal apps", "So commands you run can reach protected folders"],
          ["Antivirus and cleaners", "To scan files other apps keep private"],
          ["Notifile", "To read macOS's notification store, read-only"],
        ]}
      />

      <h2>Is it safe to give an app Full Disk Access?</h2>
      <p>
        It is as safe as the app is trustworthy. Give it only to apps from makers you know, and check the list now and then. If an app you no longer use is
        still switched on, turn it off. You can take access away at any time, and the app loses it once it&apos;s quit and reopened.
      </p>

      <h2>When an app still can&apos;t see your files</h2>
      <p>If you switched an app on and it still says it has no access, work through these:</p>
      <ul>
        <li>Quit the app completely (⌘Q, not just closing the window) and open it again. Most apps only check for access when they start.</li>
        <li>Make sure you added the app itself from Applications, not a copy in Downloads or a disk image.</li>
        <li>If the app was updated or moved, remove it from the list with − and add it again.</li>
        <li>Command-line tools run through Terminal or iTerm get the access of the terminal app, so that is the one to switch on.</li>
      </ul>

      <h2>Why Notifile needs it</h2>
      <p>
        macOS writes every notification into a database inside your Library folder, and only apps with Full Disk Access can open it. <Link href="/">Notifile</Link>{" "}
        reads that one file, never changes it, and keeps a copy of each notification on your Mac before macOS deletes it. Nothing is uploaded.
      </p>
    </>
  );
}

export function FullDiskAccessPreview() {
  return (
    <div className="w-[230px] rounded-[14px] bg-surface p-3 shadow-[0_0_0_1px_var(--line)]">
      <p className="text-[11px] font-semibold text-ink">Full Disk Access</p>
      {[
        ["Terminal", true],
        ["Notifile", true],
        ["Old Backup", false],
      ].map(([n, on]) => (
        <div key={n as string} className="mt-2 flex items-center justify-between text-[12px] text-ink-muted">
          <span>{n}</span>
          <span className={`relative h-[16px] w-[28px] rounded-full ${on ? "bg-ember" : "bg-line-strong/40"}`}>
            <span className={`absolute top-[2px] size-3 rounded-full bg-white ${on ? "left-[14px]" : "left-[2px]"}`} />
          </span>
        </div>
      ))}
    </div>
  );
}
