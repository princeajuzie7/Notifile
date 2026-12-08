"use client";

import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { CopyLink, field, Label, Panel, ToolGrid, writeQuery } from "../ui";

/**
 * Approximate visible lengths, from commonly cited guidance and testing. None of these are published as hard specs:
 * the real cut-off depends on the device, the font, the user's text size and whether the notification is expanded.
 * The payload limits at the bottom (APNs, FCM, Web Push) are documented maximums.
 */
export const LIMITS = [
  { id: "macos", name: "macOS banner", title: 40, body: 90, note: "1-line title, about 2 lines of body" },
  { id: "ios", name: "iOS lock screen", title: 40, body: 150, total: 178, note: "1-line title, about 4 lines of body; ~178 characters in all is often quoted" },
  { id: "android", name: "Android, collapsed", title: 65, body: 65, note: "Title and one line of body" },
  { id: "android-x", name: "Android, expanded", title: 65, body: 240, note: "When the person expands it" },
  { id: "web", name: "Web push (Chrome, Edge)", title: 50, body: 120, note: "On macOS and Windows; varies by browser and OS" },
  { id: "windows", name: "Windows toast", title: 60, body: 200, note: "About 2 lines of title, 3 of body" },
] as const;

export const PAYLOADS = [
  { name: "Apple Push Notification service (APNs)", bytes: 4096, note: "Regular remote notifications" },
  { name: "Firebase Cloud Messaging (FCM)", bytes: 4096, note: "Notification and data messages" },
  { name: "Web Push", bytes: 4096, note: "Most push services cap the encrypted payload near 4 KB" },
];

// Grapheme count, so an emoji counts as one character like people see it.
const chars = (s: string) => {
  try {
    return [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s)].length;
  } catch {
    return [...s].length;
  }
};

const DEFAULT = { title: "Your order has shipped", body: "Your Acme order #48213 is on its way and should arrive Thursday. Track it any time from the Orders tab." };

export function CharLimits() {
  const q = new URLSearchParams(useSearch());
  const has = q.has("e") || q.has("title") || q.has("body");
  const title = has ? (q.get("title") ?? "") : DEFAULT.title;
  const body = has ? (q.get("body") ?? "") : DEFAULT.body;
  const set = (next: Partial<typeof DEFAULT>) => {
    const v = { title, body, ...next };
    writeQuery({ title: v.title, body: v.body, e: 1 });
  };
  const t = chars(title.trim());
  const b = chars(body);
  const payload = new TextEncoder().encode(JSON.stringify({ aps: { alert: { title: title.trim(), body } } })).length;
  const fits = LIMITS.filter((l) => t <= l.title && b <= l.body && (!("total" in l) || t + b <= l.total)).length;

  return (
    <ToolGrid>
      <Panel>
        <div className="grid gap-6 lg:grid-cols-2">
          <Label text="Title" hint={`${t} characters`}>
            <input className={field} value={title} onChange={(e) => set({ title: e.target.value })} aria-label="Title" placeholder="Your order has shipped" />
          </Label>
          <Label text="Body" hint={`${b} characters · payload ${payload} bytes as an APNs alert`}>
            <textarea
              rows={3}
              value={body}
              onChange={(e) => set({ body: e.target.value })}
              aria-label="Body"
              className="block w-full resize-y rounded-[14px] bg-surface px-4 py-3 text-[15px] leading-relaxed text-ink shadow-[0_0_0_1px_var(--line)] outline-none focus:shadow-[0_0_0_2px_var(--ember)]"
            />
          </Label>
        </div>

        <p className="mt-7 font-display text-[26px] leading-tight font-bold tracking-[-0.02em] text-ink">
          Fits on {fits} of {LIMITS.length} views. <span className="text-ink-muted/80">{fits === LIMITS.length ? "Nothing gets cut." : "The rest get cut off."}</span>
        </p>

        <div className="mt-5 overflow-hidden rounded-[16px] bg-surface shadow-[0_0_0_1px_var(--line)]">
          <div className="hidden grid-cols-[1.5fr_1fr_1fr_100px] gap-4 px-4 py-3 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-ink-muted uppercase sm:grid">
            <span>Where</span>
            <span>Title</span>
            <span>Body</span>
            <span className="text-right">Fits</span>
          </div>
          {LIMITS.map((l) => {
            const tOk = t <= l.title;
            const bOk = b <= l.body && (!("total" in l) || t + b <= l.total);
            return (
              <div key={l.id} className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line px-4 py-3.5 first:border-t-0 sm:grid-cols-[1.5fr_1fr_1fr_100px] sm:first:border-t">
                <div className="col-span-2 flex items-start justify-between gap-3 sm:col-span-1 sm:block">
                  <div>
                    <p className="text-[14px] font-medium text-ink">{l.name}</p>
                    <p className="mt-0.5 text-[12px] text-ink-muted">{l.note}</p>
                  </div>
                  <Fits ok={tOk && bOk} label={tOk && bOk ? "Yes" : !tOk && !bOk ? "Both cut" : !tOk ? "Title cut" : "Body cut"} className="sm:hidden" />
                </div>
                <Bar label="Title" n={t} max={l.title} />
                <Bar label="Body" n={b} max={"total" in l ? Math.min(l.body, l.total - t) : l.body} />
                <Fits ok={tOk && bOk} label={tOk && bOk ? "Yes" : !tOk && !bOk ? "Both cut" : !tOk ? "Title cut" : "Body cut"} className="hidden justify-end sm:flex" />
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          Approximate; varies by device, font and settings. Visible lengths are commonly cited guidance, not published specs, so test on a real device before you ship.
        </p>

        <div className="mt-7 grid gap-px overflow-hidden rounded-[16px] bg-line sm:grid-cols-3">
          {PAYLOADS.map((p) => (
            <div key={p.name} className="bg-surface px-5 py-4">
              <p className="text-[12.5px] text-ink-muted">{p.name}</p>
              <p className="mt-1 font-display text-[24px] font-bold tracking-[-0.02em] text-ink tabular">
                {payload.toLocaleString("en-US")} <span className="text-[14px] font-medium text-ink-muted">of {p.bytes.toLocaleString("en-US")} bytes</span>
              </p>
              <p className="mt-1 text-[12px] text-ink-muted">{p.note}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <CopyLink />
        </div>
      </Panel>
    </ToolGrid>
  );
}

function Fits({ ok, label, className }: { ok: boolean; label: string; className?: string }) {
  return (
    <span className={cn("flex shrink-0 items-start gap-1.5 text-[13px] font-medium", ok ? "text-ink" : "text-ink-muted", className)}>
      <span className="mt-[5px] size-2 rounded-full" style={{ background: ok ? "var(--cat-money)" : "var(--cat-codes)" }} />
      {label}
    </span>
  );
}

function Bar({ n, max, label }: { n: number; max: number; label: string }) {
  const over = n > max;
  return (
    <div>
      <p className="font-mono text-[12.5px] text-ink tabular">
        <span className="mr-1.5 font-sans text-[11.5px] text-ink-muted sm:hidden">{label}</span>
        {n} <span className="text-ink-muted">/ ~{Math.max(0, max)}</span>
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-well">
        <div className="h-full rounded-full" style={{ width: `${Math.min(100, (n / Math.max(1, max)) * 100)}%`, background: over ? "var(--cat-codes)" : "var(--ink-muted)" }} />
      </div>
    </div>
  );
}

export function CharLimitsGuide() {
  return (
    <>
      <Answer q="What is the character limit for push notifications?">
        There is no single limit. A macOS banner shows about 40 characters of title and two lines of body, iOS shows roughly 178 characters on the lock screen, and
        Android shows about 65 characters of title and up to 240 of body when expanded. The payload itself is capped at 4 KB on APNs and Firebase.
      </Answer>

      <h2>Two different limits</h2>
      <p>
        People mix up two numbers. The <strong>payload limit</strong> is how much data a push service accepts: 4,096 bytes for Apple&apos;s APNs and for Firebase Cloud
        Messaging. Go over it and the send fails. The <strong>visible limit</strong> is how much text the screen shows before it cuts the rest with an ellipsis. Nothing
        fails there, but the end of your message quietly disappears.
      </p>
      <p>The visible limit is the one that matters for writing. It isn&apos;t published anywhere as a fixed number, because it depends on the width of the letters, the font, the device and the reader&apos;s text size settings.</p>

      <h2>Approximate visible lengths</h2>
      <Table
        head={["Where", "Title", "Body"]}
        rows={LIMITS.map((l) => [l.name, `~${l.title}`, `~${l.body}`])}
      />
      <p>
        Use these as a budget, not a guarantee. A title written in capital letters or with wide words fits fewer characters, and someone using a larger text size sees
        even less. Emoji count as one character to the reader but several bytes in the payload.
      </p>

      <h2>How to write within the limits</h2>
      <ul>
        <li>
          <strong>Write for the smallest view first.</strong> If the message works in about 40 characters of title and one line of body, it works everywhere.
        </li>
        <li>
          <strong>Lead with the news.</strong> The first words always show; the last ones are the first to be cut.
        </li>
        <li>
          <strong>Don&apos;t repeat the app name.</strong> The icon and name already appear beside every notification.
        </li>
        <li>
          <strong>Keep numbers and names early.</strong> &ldquo;$84.20 at Whole Foods&rdquo; tells people more than &ldquo;A purchase was made on your card&rdquo;.
        </li>
        <li>
          <strong>Check the bytes when you add data.</strong> Custom keys, deep links and images count toward the 4 KB payload too.
        </li>
      </ul>

      <h2>Characters versus bytes</h2>
      <p>
        This tool counts characters the way people see them, so a flag or a family emoji counts as one. The payload counter counts UTF-8 bytes, which is what push
        services measure: plain letters are one byte, most accented letters two, and emoji usually four or more.
      </p>

      <h2>See it before you send it</h2>
      <p>
        Counting gets you close; looking gets you the rest. The <Link href="/tools/macos-notification-preview">macOS notification preview</Link> renders your text in a
        real banner, light and dark, and shows exactly where it&apos;s cut. And once notifications land, <Link href="/">Notifile</Link> keeps every one on the Mac, so
        nothing is lost when a banner cuts it short.
      </p>
    </>
  );
}

export function CharLimitsPreview() {
  return (
    <div className="w-[230px] space-y-2.5">
      {[
        ["macOS", 34, 40],
        ["iOS", 120, 178],
        ["Android", 240, 240],
        ["Web push", 132, 120],
      ].map(([k, n, max]) => (
        <div key={k as string}>
          <p className="flex justify-between font-mono text-[11px] text-ink-muted">
            <span>{k}</span>
            <span className="text-ink">
              {n}/{max}
            </span>
          </p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-well">
            <div className="h-full rounded-full" style={{ width: `${Math.min(100, ((n as number) / (max as number)) * 100)}%`, background: (n as number) > (max as number) ? "var(--cat-codes)" : "var(--ink-muted)" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
