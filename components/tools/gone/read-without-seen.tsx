"use client";

import Link from "next/link";
import { AppMark } from "@/components/landing/primitives";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Panel, Steps, ToolGrid, Verdict, writeQuery } from "../ui";

type App = {
  id: string;
  name: string;
  mark?: string;
  /** Does the app tell the sender you read it? */
  receipts: "yes" | "no";
  /** What the sender sees. */
  sees: string;
  /** Does reading the notification preview count as reading? */
  preview: string;
  /** A setting that turns receipts off, if one exists. */
  setting?: { steps: React.ReactNode[]; catch: string };
  notes: string[];
};

const APPS: App[] = [
  {
    id: "whatsapp",
    name: "WhatsApp",
    mark: "whatsapp",
    receipts: "yes",
    sees: "Two blue ticks.",
    preview: "Reading the notification doesn't mark the message as read. Replying from the notification does.",
    setting: {
      steps: [<>Open WhatsApp › Settings › Privacy.</>, <>Turn off Read receipts.</>],
      catch: "It works both ways: you won't see other people's blue ticks either. Group chats always send read receipts.",
    },
    notes: ["Long messages are cut short in the preview.", "Photos and voice notes show only as a label, like “Photo”."],
  },
  {
    id: "instagram",
    name: "Instagram",
    mark: "instagram",
    receipts: "yes",
    sees: "“Seen” under the message.",
    preview: "Reading the notification doesn't open the chat, so it isn't marked Seen.",
    setting: {
      steps: [<>In recent versions, open Settings › Messages and story replies › Show read receipts.</>, <>Turn it off for everyone, or for one chat from that chat&apos;s settings.</>],
      catch: "The option's name and place can change between versions.",
    },
    notes: ["Previews can be hidden in Instagram's notification settings, and then show only who it's from."],
  },
  {
    id: "messenger",
    name: "Messenger",
    receipts: "yes",
    sees: "Your profile picture under the message.",
    preview: "Reading the notification doesn't mark it as seen. Opening the chat does.",
    notes: ["There's no dependable switch to turn read receipts off for every chat, so the notification is the reliable way."],
  },
  {
    id: "imessage",
    name: "iMessage",
    mark: "messages",
    receipts: "yes",
    sees: "“Read” with a time, if you send read receipts.",
    preview: "Reading the notification doesn't send a read receipt.",
    setting: {
      steps: [
        <>On iPhone: Settings › Apps › Messages › Send Read Receipts (on older iOS, Settings › Messages).</>,
        <>On Mac: Messages › Settings › iMessage › Send read receipts.</>,
        <>For one person only: open the conversation, tap their name, and switch Send Read Receipts off.</>,
      ],
      catch: "Read receipts are off by default for most people, so they may not be seeing it anyway.",
    },
    notes: [],
  },
  {
    id: "slack",
    name: "Slack",
    mark: "slack",
    receipts: "no",
    sees: "Nothing. Slack has no read receipts.",
    preview: "You can read anywhere, in the app or the notification.",
    notes: ["Your status can still show you're active, and emoji reactions are visible to everyone."],
  },
  {
    id: "telegram",
    name: "Telegram",
    mark: "telegram",
    receipts: "yes",
    sees: "Two ticks in private chats.",
    preview: "Reading the notification doesn't mark the message as read.",
    setting: {
      steps: [<>Telegram Premium can hide when you read a message: Settings › Privacy and Security › Last Seen &amp; Online › Hide Read Time.</>],
      catch: "That hides the time, not the ticks. There's no switch that turns the ticks off.",
    },
    notes: [],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    mark: "linkedin",
    receipts: "yes",
    sees: "A small avatar showing you read it.",
    preview: "Reading the email or notification doesn't mark the message as read.",
    setting: {
      steps: [<>Open Settings › Data privacy › Messaging experience.</>, <>Turn off Read receipts and typing indicators.</>],
      catch: "It works both ways: you stop seeing other people's receipts too.",
    },
    notes: [],
  },
  {
    id: "snapchat",
    name: "Snapchat",
    receipts: "yes",
    sees: "“Opened” on the chat.",
    preview: "Snapchat notifications usually say who it's from, not what they said, so there's little to read.",
    notes: ["There's no setting to stop Snapchat showing Opened."],
  },
  {
    id: "discord",
    name: "Discord",
    mark: "discord",
    receipts: "no",
    sees: "Nothing. Discord has no read receipts.",
    preview: "You can read anywhere, in the app or the notification.",
    notes: ["Your online status is still visible unless you set yourself to Invisible."],
  },
  {
    id: "teams",
    name: "Microsoft Teams",
    mark: "teams",
    receipts: "yes",
    sees: "A “Seen” eye icon in one-to-one and small group chats.",
    preview: "Reading the notification doesn't mark the chat as seen.",
    setting: {
      steps: [<>Open Settings › Privacy › Read receipts, and turn it off.</>],
      catch: "Your organisation can turn read receipts on for everyone, and then the switch is locked.",
    },
    notes: [],
  },
];

export function ReadWithoutSeen() {
  const q = new URLSearchParams(useSearch());
  const app = APPS.find((a) => a.id === q.get("app")) ?? APPS[0];

  return (
    <ToolGrid>
      <Panel title="Pick the app">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {APPS.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={a.id === app.id}
              onClick={() => writeQuery({ app: a.id })}
              className={cn(
                "flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-left text-[13.5px] transition-colors",
                a.id === app.id ? "bg-ink font-medium text-surface" : "bg-surface text-ink-muted shadow-[0_0_0_1px_var(--line)] hover:text-ink",
              )}
            >
              <AppMark mark={a.mark} name={a.name} size={22} className="!rounded-[6px]" />
              <span className="truncate">{a.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-10 border-t border-line pt-8">
          <Verdict
            tone={app.receipts === "no" ? "safe" : app.setting ? "info" : "warn"}
            title={app.receipts === "no" ? `${app.name} never tells them.` : `${app.name} tells them. The notification doesn't.`}
          >
            {app.preview}
          </Verdict>

          <div className="mt-8 grid gap-px overflow-hidden rounded-[16px] bg-line sm:grid-cols-2">
            <div className="bg-surface px-5 py-4">
              <p className="text-[12.5px] text-ink-muted">What the sender sees when you read it</p>
              <p className="mt-1 text-[15px] font-medium text-ink">{app.sees}</p>
            </div>
            <div className="bg-surface px-5 py-4">
              <p className="text-[12.5px] text-ink-muted">A switch to turn it off</p>
              <p className="mt-1 text-[15px] font-medium text-ink">{app.receipts === "no" ? "Not needed" : app.setting ? "Yes, with a catch" : "No"}</p>
            </div>
          </div>

          {app.setting && (
            <div className="mt-8">
              <p className="text-[15px] font-medium text-ink">Turn read receipts off</p>
              <div className="mt-3">
                <Steps items={app.setting.steps} />
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">{app.setting.catch}</p>
            </div>
          )}

          {app.notes.length > 0 && (
            <ul className="mt-6 space-y-1.5 text-[13.5px] leading-relaxed text-ink-muted">
              {app.notes.map((n) => (
                <li key={n} className="flex gap-2.5">
                  <span className="mt-[9px] size-1 shrink-0 rounded-full bg-ink-faint" />
                  {n}
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mt-8 text-[12.5px] leading-relaxed text-ink-muted">Settings move between app versions. Names here match recent versions at the time of writing.</p>
      </Panel>
    </ToolGrid>
  );
}

export function ReadWithoutSeenGuide() {
  return (
    <>
      <Answer q="How do I read a message without the sender seeing it?">
        Read it in the notification. The full text of most messages is already in the notification, and reading it there doesn&apos;t open the chat, so the app
        doesn&apos;t send a read receipt.
      </Answer>

      <h2>Why the notification works</h2>
      <p>
        Read receipts are sent by the app when you open the conversation. A notification is shown by your phone or Mac, not by the chat itself, so reading it
        doesn&apos;t tell the app you&apos;ve seen anything. Replying from the notification is different: most apps then mark the chat as read.
      </p>

      <h2>App by app</h2>
      <Table
        head={["App", "Read receipts", "Switch to turn off"]}
        rows={APPS.map((a) => [a.name, a.receipts === "yes" ? "Yes" : "No", a.receipts === "no" ? "Not needed" : a.setting ? "Yes" : "No"])}
      />

      <h2>The limits of reading previews</h2>
      <ul>
        <li>Long messages are cut short. You may only see the first lines.</li>
        <li>Photos, videos and voice notes show as a label, never the content.</li>
        <li>Muted chats don&apos;t send notifications at all.</li>
        <li>If an app is set to hide previews, the notification only says who it&apos;s from.</li>
        <li>Notifications disappear quickly. Clear one and it&apos;s gone.</li>
      </ul>

      <h2>Make sure previews show the text</h2>
      <p>The notification only helps if it shows the message. Two settings decide that:</p>
      <ul>
        <li>
          In the app itself, look for a notification setting called Show preview or Message preview, and turn it on.
        </li>
        <li>
          On a Mac, open <strong>System Settings › Notifications</strong> and set Show previews to Always. On iPhone, the same option is in Settings ›
          Notifications.
        </li>
      </ul>
      <p>
        If you turn read receipts off instead, remember that on WhatsApp and LinkedIn it works both ways: you stop seeing when other people read your messages too.
      </p>

      <h2>Things that still give you away</h2>
      <p>
        Skipping the read receipt doesn&apos;t make you invisible. Online and last-seen status, typing indicators and story views are separate from read receipts in
        most apps, and each has its own setting, if it has one at all.
      </p>

      <h2>On a Mac, without the rush</h2>
      <p>
        On a Mac, banners slide away after a few seconds. <Link href="/">Notifile</Link> keeps the text of every notification, so you can read your WhatsApp, Slack or
        Instagram messages in full, in one place, without opening the apps. Nothing is marked as read, and you reply when you&apos;re ready.
      </p>
    </>
  );
}

export function ReadWithoutSeenPreview() {
  return (
    <div className="w-[230px] space-y-2">
      {[
        { mark: "whatsapp", name: "WhatsApp", s: "Blue ticks" },
        { mark: "instagram", name: "Instagram", s: "Seen" },
        { mark: "slack", name: "Slack", s: "None" },
      ].map((x) => (
        <div key={x.name} className="flex items-center gap-2.5 rounded-[10px] bg-surface px-3 py-2 text-[12px] shadow-[0_0_0_1px_var(--line)]">
          <AppMark mark={x.mark} size={20} className="!rounded-[5px]" />
          <span className="flex-1 text-ink">{x.name}</span>
          <span className="text-ink-muted">{x.s}</span>
        </div>
      ))}
    </div>
  );
}
