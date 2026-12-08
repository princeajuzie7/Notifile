"use client";

import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { AppMark } from "@/components/landing/primitives";
import { MenuPath, Panel, Segmented, Steps, ToolGrid, Verdict, writeQuery } from "../ui";

const DEVICES = [
  { id: "mac", label: "Mac" },
  { id: "iphone", label: "iPhone" },
  { id: "android", label: "Android" },
] as const;
const SAW = [
  { id: "yes", label: "It showed a notification" },
  { id: "no", label: "No notification" },
] as const;
const WHEN = [
  { id: "min", label: "Minutes ago" },
  { id: "hours", label: "A few hours ago" },
  { id: "days", label: "Days ago" },
] as const;
const KEEPER = [
  { id: "no", label: "No" },
  { id: "yes", label: "Yes, Notifile" },
] as const;

type Device = (typeof DEVICES)[number]["id"];

function verdict(device: Device, saw: boolean, when: string, keeper: boolean) {
  if (!saw)
    return {
      tone: "danger" as const,
      title: "There's nothing to recover.",
      text: "If no notification was shown, its text never reached your notifications, so no method can read it. Muted chats and chats you had open don't notify.",
      steps: [<>Ask the sender to send it again. That&apos;s the only way.</>],
    };
  if (device === "iphone")
    return {
      tone: "danger" as const,
      title: "Not on iPhone.",
      text: "iOS has no notification history, and no app can read other apps' notifications on iPhone. Once WhatsApp deletes the message, the notification goes too.",
      steps: [
        <>If the same message also notified your Mac, check there instead.</>,
        <>For next time, a Mac running <Link href="/">Notifile</Link> keeps messages that reach the Mac, even after the sender deletes them.</>,
      ],
    };
  if (device === "android") {
    const late = when === "days";
    return {
      tone: late ? ("danger" as const) : ("warn" as const),
      title: late ? "Probably too late." : "Maybe, if history was already on.",
      text: late
        ? "Android's notification history keeps about the last 24 hours, so a message from days ago has usually dropped out."
        : "Android keeps a notification history for about 24 hours, but only if you turned it on before the message arrived.",
      steps: [
        <>Open <MenuPath parts={["Settings", "Notifications", "Notification history"]} />. The exact path varies a little by phone maker.</>,
        <>If it&apos;s switched on, scroll to WhatsApp and find the time the message arrived. The text is shown as it was sent.</>,
        <>If it was off, turn it on now. It can&apos;t show anything from before it was enabled.</>,
      ],
    };
  }
  // Mac
  if (keeper)
    return {
      tone: "safe" as const,
      title: "Yes. Notifile kept it.",
      text: "Notifile copied the notification out when it arrived. When a message vanishes while the rest of its chat stays, it keeps the text and marks it Unsent.",
      steps: [
        <>Open Notifile and go to People, or search for the sender&apos;s name.</>,
        <>Find the conversation. The deleted message is still there, marked Unsent.</>,
      ],
    };
  return {
    tone: when === "min" ? ("warn" as const) : ("danger" as const),
    title: when === "min" ? "Only if it's still on screen." : "macOS no longer has it.",
    text: "When the sender deletes a message, WhatsApp withdraws its notification from your Mac, and macOS keeps no notification history. Nothing built into macOS can show it again.",
    steps: [
      <>If the banner or Notification Center entry is still visible, read it now. It disappears when WhatsApp withdraws it.</>,
      <>For next time, install an app that keeps notifications, like <Link href="/">Notifile</Link>. It needs to be running when the message arrives.</>,
    ],
  };
}

export function DeletedWhatsApp() {
  const q = new URLSearchParams(useSearch());
  const device = (DEVICES.find((d) => d.id === q.get("device"))?.id ?? "mac") as Device;
  const saw = (q.get("saw") ?? "yes") === "yes";
  const when = WHEN.find((w) => w.id === q.get("when"))?.id ?? "hours";
  const keeper = q.get("keeper") === "yes";
  const set = (next: Record<string, string>) => writeQuery({ device, saw: saw ? "yes" : "no", when, keeper: keeper ? "yes" : undefined, ...next });
  const v = verdict(device, saw, when, keeper);

  return (
    <ToolGrid>
      <Panel>
        <div className="flex items-center gap-3">
          <AppMark mark="whatsapp" size={36} />
          <p className="text-[15px] text-ink-muted">Answer three questions about the deleted message.</p>
        </div>
        <div className="mt-8 grid gap-7 sm:grid-cols-2">
          <div>
            <p className="text-[15px] font-medium text-ink">Where did it arrive?</p>
            <div className="mt-2.5">
              <Segmented label="Device" options={[...DEVICES]} value={device} onChange={(d) => set({ device: d })} />
            </div>
          </div>
          <div>
            <p className="text-[15px] font-medium text-ink">Did it show a notification?</p>
            <div className="mt-2.5">
              <Segmented label="Notification shown" options={[...SAW]} value={saw ? "yes" : "no"} onChange={(s) => set({ saw: s })} />
            </div>
          </div>
          <div>
            <p className="text-[15px] font-medium text-ink">When was it deleted?</p>
            <div className="mt-2.5">
              <Segmented label="When deleted" options={[...WHEN]} value={when} onChange={(w) => set({ when: w })} />
            </div>
          </div>
          {device === "mac" && (
            <div>
              <p className="text-[15px] font-medium text-ink">Was a notification-keeping app running?</p>
              <div className="mt-2.5">
                <Segmented label="Keeper app" options={[...KEEPER]} value={keeper ? "yes" : "no"} onChange={(k) => set({ keeper: k })} />
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 border-t border-line pt-8">
          <Verdict tone={v.tone} title={v.title}>
            {v.text}
          </Verdict>
          <div className="mt-7 pl-6">
            <Steps items={v.steps} />
          </div>
        </div>

        <div className="mt-9 rounded-[16px] bg-surface px-5 py-4 shadow-[0_0_0_1px_var(--line)]">
          <p className="text-[13.5px] font-medium text-ink">What a notification can and can&apos;t hold</p>
          <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-ink-muted">
            <li>Photos, videos and voice notes show as &ldquo;Photo&rdquo; or &ldquo;Voice message&rdquo;, never the file.</li>
            <li>Long messages can be cut short in the preview.</li>
            <li>If WhatsApp is set to hide previews, the notification only says who it&apos;s from.</li>
          </ul>
        </div>
      </Panel>
    </ToolGrid>
  );
}

export function DeletedWhatsAppGuide() {
  return (
    <>
      <Answer q="Can I read a WhatsApp message after the sender deleted it?">
        Only if its notification was saved before it was deleted. On Android, the built-in notification history can show it for about 24 hours. On a Mac, an app
        like Notifile can keep it. On iPhone there&apos;s no way.
      </Answer>

      <h2>Why the notification is your only copy</h2>
      <p>
        When someone taps Delete for everyone, WhatsApp removes the message from your chat and replaces it with &ldquo;This message was deleted&rdquo;. It also
        withdraws the notification it showed you. The text survives only where something saved the notification before that happened.
      </p>

      <h2>Your options, device by device</h2>
      <Table
        head={["Device", "Built-in way", "How long"]}
        rows={[
          ["Android", "Notification history", "About 24 hours, if switched on first"],
          ["iPhone", "None", "—"],
          ["Mac", "None (Notifile keeps it)", "As long as you keep it"],
        ]}
      />

      <h2>On Android</h2>
      <p>
        Go to <strong>Settings › Notifications › Notification history</strong> and switch it on. From then on, Android keeps notifications for about a day, including
        WhatsApp messages that are later deleted. It can&apos;t show anything that arrived before you turned it on.
      </p>

      <h2>On a Mac</h2>
      <p>
        macOS deletes notifications when they&apos;re withdrawn or cleared, and it keeps no history. <Link href="/">Notifile</Link> copies each notification out of
        macOS as it arrives. When a message disappears while the rest of the chat is still there, Notifile keeps the text and marks it Unsent.
      </p>

      <h2>Make sure the next one is saved</h2>
      <p>A keeping app can only save what reaches your notifications. On a Mac, check three things so WhatsApp messages arrive with their text:</p>
      <ol>
        <li>In WhatsApp on the Mac, open Settings › Notifications and make sure message notifications are on, with previews shown.</li>
        <li>
          In <strong>System Settings › Notifications › WhatsApp</strong>, allow notifications and set Show previews to Always.
        </li>
        <li>Don&apos;t mute the chats you care about. A muted chat sends nothing, so there&apos;s nothing to keep.</li>
      </ol>
      <p>
        With those set, every message that notifies your Mac is copied by <Link href="/">Notifile</Link> the moment it arrives, before the sender has a chance to
        delete it.
      </p>

      <h2>What no tool can do</h2>
      <ul>
        <li>Recover a message that never produced a notification, such as one in a muted chat.</li>
        <li>Show photos, videos or voice notes. A notification only holds a label like &ldquo;Photo&rdquo;.</li>
        <li>Read messages from before a keeping app was installed.</li>
      </ul>
      <p>Be wary of anything that promises more. It usually wants access to your account.</p>
    </>
  );
}

export function DeletedWhatsAppPreview() {
  return (
    <div className="w-[230px] space-y-2">
      <div className="w-fit max-w-full rounded-[12px] rounded-bl-[4px] bg-surface px-3 py-2 text-[12px] text-ink-faint italic shadow-[0_0_0_1px_var(--line)]">
        This message was deleted
      </div>
      <div className="flex items-center gap-2 rounded-[12px] bg-surface px-3 py-2 shadow-[0_0_0_1px_var(--line)]">
        <AppMark mark="whatsapp" size={20} />
        <span className="min-w-0 flex-1 truncate text-[12px] text-ink">Honestly, let&apos;s just do dinner</span>
      </div>
      <p className="text-[11px] text-ember-text">Kept by Notifile · Unsent</p>
    </div>
  );
}
