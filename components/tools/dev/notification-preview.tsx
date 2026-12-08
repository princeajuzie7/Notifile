"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { AppMark } from "@/components/landing/primitives";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { field, Label, Panel, Segmented, ToolGrid, writeQuery } from "../ui";
import { Code } from "./code";

const ICONS = [
  { id: "", label: "Letter" },
  { id: "messages", label: "Messages" },
  { id: "calendar", label: "Calendar" },
  { id: "slack", label: "Slack" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "github", label: "GitHub" },
  { id: "linear", label: "Linear" },
  { id: "stripe", label: "Stripe" },
  { id: "gmail", label: "Gmail" },
];

const DEFAULTS = {
  app: "Acme",
  title: "Your export is ready",
  sub: "Q4 revenue report",
  body: "The CSV has 12,480 rows. Open it from Downloads, or click to view it in Acme.",
  icon: "",
  theme: "dark" as "dark" | "light",
};

type Theme = "dark" | "light";

// macOS draws banners on its own glass, whatever the page theme. These are the two looks.
const LOOK: Record<Theme, { bg: string; ink: string; muted: string; faint: string; rim: string }> = {
  dark: { bg: "rgb(40 41 50 / 0.74)", ink: "#f4f3f7", muted: "rgb(244 243 247 / 0.78)", faint: "rgb(244 243 247 / 0.5)", rim: "rgb(255 255 255 / 0.14)" },
  light: { bg: "rgb(246 246 249 / 0.8)", ink: "#12131c", muted: "rgb(18 19 28 / 0.75)", faint: "rgb(18 19 28 / 0.45)", rim: "rgb(0 0 0 / 0.1)" },
};

type Content = { app: string; title: string; sub: string; body: string; icon: string };

/** A macOS banner. `clamp` is the banner view (1-line title, 2-line body); off is the expanded view. */
function Banner({ c, theme, clamp = true, onCut }: { c: Content; theme: Theme; clamp?: boolean; onCut?: (cut: { title: boolean; sub: boolean; body: boolean }) => void }) {
  const L = LOOK[theme];
  const t = useRef<HTMLParagraphElement>(null);
  const s = useRef<HTMLParagraphElement>(null);
  const b = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (!onCut) return;
    const over = (el: HTMLElement | null) => !!el && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1);
    onCut({ title: over(t.current), sub: over(s.current), body: over(b.current) });
  });
  return (
    <div
      className="flex w-full max-w-[344px] gap-3 rounded-[18px] p-3"
      style={{
        background: L.bg,
        color: L.ink,
        backdropFilter: "blur(24px) saturate(170%)",
        WebkitBackdropFilter: "blur(24px) saturate(170%)",
        boxShadow: `inset 0 0 0 0.5px ${L.rim}, 0 10px 28px -10px rgb(0 0 0 / 0.45)`,
      }}
    >
      <AppMark mark={c.icon || undefined} name={c.app || "?"} size={36} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p ref={t} className={cn("min-w-0 text-[13px] leading-[17px] font-semibold", clamp && "truncate")}>
            {c.title || c.app || "Title"}
          </p>
          <span className="shrink-0 text-[11px]" style={{ color: L.faint }}>
            now
          </span>
        </div>
        {c.sub && (
          <p ref={s} className={cn("text-[13px] leading-[17px] font-medium", clamp && "truncate")} style={{ color: L.ink }}>
            {c.sub}
          </p>
        )}
        {c.body && (
          <p ref={b} className={cn("text-[13px] leading-[17px] break-words", clamp && "line-clamp-2")} style={{ color: L.muted }}>
            {c.body}
          </p>
        )}
      </div>
    </div>
  );
}

export function NotificationPreview() {
  const q = new URLSearchParams(useSearch());
  const has = q.toString().length > 0;
  const get = (k: keyof typeof DEFAULTS) => (has ? (q.get(k) ?? "") : String(DEFAULTS[k]));
  const c: Content = { app: get("app"), title: get("title"), sub: get("sub"), body: get("body"), icon: get("icon") };
  const theme: Theme = (has ? q.get("theme") : DEFAULTS.theme) === "light" ? "light" : "dark";
  const set = (next: Partial<Content & { theme: Theme }>) => writeQuery({ ...c, theme, ...next, icon: (next.icon ?? c.icon) || undefined });
  const [cut, setCut] = useState({ title: false, sub: false, body: false });
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify({ title: c.title, subtitle: c.sub || undefined, body: c.body }, null, 2);
  const anyCut = cut.title || cut.sub || cut.body;

  return (
    <ToolGrid>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.1fr] [&>*]:min-w-0">
        <Panel title="Your notification">
          <div className="space-y-5">
            <Label text="App name">
              <input className={field} value={c.app} onChange={(e) => set({ app: e.target.value })} aria-label="App name" placeholder="Acme" />
            </Label>
            <div>
              <p className="text-[15px] font-medium text-ink">App icon</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {ICONS.map((i) => (
                  <button
                    key={i.label}
                    type="button"
                    onClick={() => set({ icon: i.id })}
                    aria-label={`Use the ${i.label} icon`}
                    aria-pressed={c.icon === i.id}
                    className={cn("rounded-[10px] p-1 transition-colors", c.icon === i.id ? "bg-surface shadow-[0_0_0_2px_var(--ember)]" : "hover:bg-surface")}
                  >
                    <AppMark mark={i.id || undefined} name={c.app || "?"} size={28} />
                  </button>
                ))}
              </div>
            </div>
            <Label text="Title" hint={`${c.title.length} characters`}>
              <input className={field} value={c.title} onChange={(e) => set({ title: e.target.value })} aria-label="Title" placeholder="Your export is ready" />
            </Label>
            <Label text="Subtitle (optional)" hint={`${c.sub.length} characters`}>
              <input className={field} value={c.sub} onChange={(e) => set({ sub: e.target.value })} aria-label="Subtitle" placeholder="Optional second line" />
            </Label>
            <Label text="Body" hint={`${c.body.length} characters`}>
              <textarea
                rows={4}
                value={c.body}
                onChange={(e) => set({ body: e.target.value })}
                aria-label="Body"
                className="block w-full resize-y rounded-[14px] bg-surface px-4 py-3 text-[15px] leading-relaxed text-ink shadow-[0_0_0_1px_var(--line)] outline-none focus:shadow-[0_0_0_2px_var(--ember)]"
              />
            </Label>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel
            title="How macOS shows it"
            aside={<Segmented label="Appearance" value={theme} onChange={(t) => set({ theme: t })} options={[{ id: "dark", label: "Dark" }, { id: "light", label: "Light" }]} />}
          >
            <div className="relative overflow-hidden rounded-[16px]">
              <Image src="/wallpaper.webp" alt="" fill sizes="600px" className={cn("object-cover", theme === "light" && "opacity-60")} />
              {theme === "light" && <div className="absolute inset-0 bg-white/40" />}
              <div className="relative space-y-6 px-4 py-6 sm:px-6">
                <div>
                  <p className="mb-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">Banner</p>
                  <Banner c={c} theme={theme} onCut={(x) => (x.title !== cut.title || x.sub !== cut.sub || x.body !== cut.body ? setCut(x) : undefined)} />
                </div>
                <div>
                  <p className="mb-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">Expanded</p>
                  <Banner c={c} theme={theme} clamp={false} />
                </div>
                <div>
                  <p className="mb-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">Notification Center, stacked</p>
                  <div className="relative max-w-[344px] pb-4">
                    <div className="absolute inset-x-3 bottom-0 h-full rounded-[18px]" style={{ background: LOOK[theme].bg, boxShadow: `inset 0 0 0 0.5px ${LOOK[theme].rim}`, transform: "translateY(10px) scale(0.94)", opacity: 0.7 }} />
                    <div className="absolute inset-x-1.5 bottom-0 h-full rounded-[18px]" style={{ background: LOOK[theme].bg, boxShadow: `inset 0 0 0 0.5px ${LOOK[theme].rim}`, transform: "translateY(5px) scale(0.97)", opacity: 0.85 }} />
                    <div className="relative">
                      <Banner c={c} theme={theme} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2 text-[14px]">
              {(
                [
                  ["Title", cut.title, "fits on one line", "is cut off with an ellipsis"],
                  ["Subtitle", cut.sub, c.sub ? "fits on one line" : "not used", "is cut off with an ellipsis"],
                  ["Body", cut.body, c.body ? "fits in two lines" : "empty", "is cut after two lines in the banner"],
                ] as const
              ).map(([k, isCut, ok, bad]) => (
                <p key={k} className="flex items-center gap-2.5">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: isCut ? "var(--cat-codes)" : "var(--cat-money)" }} />
                  <span className="text-ink">{k}</span>
                  <span className="text-ink-muted">{isCut ? bad : ok}</span>
                </p>
              ))}
              <p className="pt-1 text-[12.5px] leading-relaxed text-ink-muted">
                {anyCut ? "People see the whole text only if they expand the banner or open Notification Center." : "Everything shows in the banner without expanding."} Measured in
                this browser with the system font, so it can differ by a few characters on a real Mac.
              </p>
            </div>
          </Panel>

          <div className="overflow-hidden rounded-[14px] bg-well">
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">Content as JSON</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(json);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="inline-flex h-8 items-center rounded-full bg-surface px-3 text-[12.5px] font-medium text-ink shadow-[0_0_0_1px_var(--line)]"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="overflow-x-auto px-4 pt-2.5 pb-4 font-mono text-[13px] leading-relaxed text-ink">{json}</pre>
          </div>
          <CopyShare />
        </div>
      </div>
    </ToolGrid>
  );
}

function CopyShare() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(location.href);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex h-10 w-full items-center justify-center rounded-full bg-ink text-[13.5px] font-medium text-surface transition-opacity hover:opacity-90"
    >
      {done ? "Link copied" : "Copy a link to this preview"}
    </button>
  );
}

export function NotificationPreviewGuide() {
  return (
    <>
      <Answer q="How do macOS notification banners cut off text?">
        A macOS banner shows the title and subtitle on one line each and the body on about two lines, cutting the rest with an ellipsis. People see the full text only
        when they expand the banner or open Notification Center, so the first few words of each line do all the work.
      </Answer>

      <h2>What a macOS banner is made of</h2>
      <p>
        Every banner has the same parts, in the same order. The sending app supplies the text; macOS decides how much of it fits. Your app can&apos;t change the font, the
        size of the banner or the number of lines shown.
      </p>
      <Table
        head={["Part", "Where it comes from", "In the banner"]}
        rows={[
          ["App icon", "Your app bundle", "Always shown"],
          ["Title", "content.title", "1 line"],
          ["Subtitle", "content.subtitle", "1 line, if set"],
          ["Body", "content.body", "About 2 lines"],
          ["Time", "macOS", "“now”, then a time"],
        ]}
      />
      <p>
        Banners are about 344 points wide, and the text column is narrower once the icon is in place, so a title of roughly 35 to 40 characters is usually the most
        that fits. Wide letters like W and M fit fewer; narrow ones like i and l fit more. That&apos;s why this preview measures the real text in the system font instead of
        counting characters.
      </p>

      <h2>Banners, alerts and Notification Center</h2>
      <p>
        A <strong>banner</strong> slides in at the top right and leaves after a few seconds. An <strong>alert</strong> looks the same but stays until it&apos;s dismissed.
        Which one appears is the user&apos;s choice, in <strong>System Settings › Notifications</strong>, per app. Either way, the notification then sits in Notification
        Center, stacked with others from the same app, until it&apos;s cleared.
      </p>
      <p>
        When someone hovers a banner and expands it, macOS shows the whole body. Most people never do, so treat the expanded view as a bonus, not the message.
      </p>

      <h2>How to write a notification that survives the cut</h2>
      <ul>
        <li>Put the news in the title. &ldquo;Your export is ready&rdquo; works; &ldquo;Acme&rdquo; repeats what the icon already says.</li>
        <li>Use the subtitle for context, like the file, the person or the project, and skip it if there is none.</li>
        <li>Lead the body with the detail that makes someone act, and keep it under about 90 characters.</li>
        <li>Don&apos;t rely on the last words. If the body ends with the most important part, it&apos;s the part that gets cut.</li>
        <li>Skip emoji in titles. They take up space, and many people find them noisy at work.</li>
      </ul>

      <h2>Sending this notification from code</h2>
      <p>On macOS, apps post notifications with the UserNotifications framework. The fields map one to one onto what you typed above:</p>
      <Code>{`import UserNotifications

let content = UNMutableNotificationContent()
content.title = "Your export is ready"
content.subtitle = "Q4 revenue report"
content.body = "The CSV has 12,480 rows."
content.sound = .default

let request = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: nil)
try await UNUserNotificationCenter.current().add(request)`}</Code>
      <p>
        From a script, you can send a quick test with <Link href="/tools/osascript-notification-generator">osascript</Link>. To check how long each field can be on
        other platforms too, use the <Link href="/tools/push-notification-character-limits">push notification character limits</Link> tool.
      </p>

      <h2>What happens after the banner leaves</h2>
      <p>
        macOS keeps notifications in Notification Center for a few days and deletes them as soon as they&apos;re cleared. <Link href="/">Notifile</Link> keeps a copy of
        every one on the Mac it arrived on, so people can search what your app sent them long after the banner is gone.
      </p>
    </>
  );
}

export function NotificationPreviewPreview() {
  return (
    <div className="relative w-[250px] overflow-hidden rounded-[16px] px-3 py-5">
      <Image src="/wallpaper.webp" alt="" fill sizes="250px" className="object-cover" />
      <div className="banner-glass relative flex gap-2.5 rounded-[14px] p-2.5">
        <AppMark name="Acme" size={28} />
        <div className="min-w-0">
          <p className="flex justify-between text-[11.5px] font-semibold">
            Your export is ready <span className="font-normal text-white/50">now</span>
          </p>
          <p className="line-clamp-2 text-[11px] leading-snug text-white/75">The CSV has 12,480 rows. Open it from Downloads…</p>
        </div>
      </div>
    </div>
  );
}
