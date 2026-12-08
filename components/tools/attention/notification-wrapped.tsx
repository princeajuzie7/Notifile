"use client";

import Link from "next/link";
import { AppMark } from "@/components/landing/primitives";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { AppPicker } from "./app-picker";
import { type AppKind, encodePicks, parsePicks } from "./apps";
import { Digest, Figures, Panel, ToolGrid, writeQuery } from "../ui";

const DEFAULT = ["whatsapp", "slack", "gmail", "instagram", "x"];

/** The line for the year, named after where most of it came from. */
const POSITIONS: Record<AppKind, string> = {
  chat: "Group chat regular",
  work: "Workplace on call",
  mail: "Inbox keeper",
  social: "Feed follower",
  media: "Recommendation magnet",
  dev: "Build watcher",
};

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export function NotificationWrapped() {
  const q = new URLSearchParams(useSearch());
  const picks = parsePicks(q.get("apps"), DEFAULT);
  const set = (next: typeof picks) => writeQuery({ apps: encodePicks(next) || "-" });

  const perDay = picks.reduce((s, p) => s + p.perDay, 0);
  const year = perDay * 365;
  const loudest = [...picks].sort((a, b) => b.perDay - a.perDay)[0];
  const matterDay = picks.reduce((s, p) => s + (p.perDay * p.matters) / 100, 0);
  const noiseShare = perDay ? Math.round(((perDay - matterDay) / perDay) * 100) : 0;
  const byKind = picks.reduce<Record<string, number>>((m, p) => ((m[p.app.kind] = (m[p.app.kind] ?? 0) + p.perDay), m), {});
  const topKind = (Object.entries(byKind).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "chat") as AppKind;
  const position = POSITIONS[topKind];
  const sorted = [...picks].sort((a, b) => b.perDay - a.perDay);

  return (
    <ToolGrid
      side={
        picks.length ? (
          <Digest
            file="notification-wrapped.png"
            data={{
              label: `My ${new Date().getFullYear()} in notifications`,
              headline: fmt(year),
              rest: "notifications.",
              rows: [
                ["Loudest app", loudest ? `${loudest.app.name}, ${fmt(loudest.perDay * 365)}` : "None"],
                ["A day, on average", fmt(perDay)],
                ["Mattered", fmt(matterDay * 365)],
                ["Could have waited", `${noiseShare}%`],
                ["Position for the year", position],
              ],
              tag: { text: position, ember: true },
              note: "Estimate from your inputs",
            }}
          />
        ) : null
      }
    >
      <Panel title="Your apps" aside={<span className="text-[12.5px] text-ink-muted">Tap to add or remove</span>}>
        <AppPicker picks={picks} onChange={set} withMatters />
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          The numbers start as a rough guess for each app. Change them to match your day, and slide how many of each actually matter to you.
        </p>
      </Panel>

      {picks.length > 0 && (
        <Panel title="Your year, played back">
          <Figures
            items={[
              { label: "This year", value: fmt(year), ember: true, note: "notifications" },
              { label: "A day", value: fmt(perDay), note: `one every ${perDay ? Math.max(1, Math.round((16 * 60) / perDay)) : 0} min awake` },
              { label: "Could have waited", value: `${noiseShare}%`, note: `${fmt((perDay - matterDay) * 365)} of them` },
            ]}
          />
          <div className="mt-7 space-y-3">
            {sorted.map((p, i) => (
              <div key={p.app.id} className="flex items-center gap-3">
                <span className="w-5 font-mono text-[11px] text-ink-faint tabular">{String(i + 1).padStart(2, "0")}</span>
                <AppMark mark={p.app.mark} name={p.app.name} size={26} />
                <span className="w-24 shrink-0 truncate text-[14px] text-ink">{p.app.name}</span>
                <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-well">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-ink-muted/40" style={{ width: `${(p.perDay / (sorted[0].perDay || 1)) * 100}%` }} />
                  <span className="absolute inset-y-0 left-0 rounded-full bg-ember" style={{ width: `${((p.perDay * p.matters) / 100 / (sorted[0].perDay || 1)) * 100}%` }} />
                </span>
                <span className="w-16 text-right font-mono text-[12.5px] text-ink tabular">{fmt(p.perDay * 365)}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-ember" /> Mattered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-ink-muted/40" /> Could have waited
            </span>
          </p>
          <div className="mt-7 border-t border-line pt-5">
            <p className="text-[12.5px] text-ink-muted">Your position for the year</p>
            <p className="mt-1 font-display text-[30px] leading-tight font-bold tracking-[-0.03em] text-ink">{position}</p>
            <p className="mt-1 text-[14px] text-ink-muted">
              Named after where most of your notifications came from{loudest ? `, led by ${loudest.app.name}` : ""}.
            </p>
          </div>
        </Panel>
      )}
    </ToolGrid>
  );
}

export function NotificationWrappedGuide() {
  return (
    <>
      <Answer q="How many notifications did I get this year?">
        Multiply what each app sends you on a typical day by 365 and add them up. Most people land somewhere between about 20,000 and 55,000 a year, because studies
        put daily notifications at roughly 60 to over 150. This tool does the sum app by app and shows how much of it actually mattered.
      </Answer>

      <h2>What a year of notifications looks like</h2>
      <p>
        Daily numbers hide how much it adds up to. A single busy group chat sending 40 notifications a day is close to 15,000 a year on its own. Here&apos;s what
        different daily totals become over a year.
      </p>
      <Table head={["A day", "A year", "One every"]} rows={[40, 80, 120, 150].map((n) => [String(n), fmt(n * 365), `${Math.round((16 * 60) / n)} min awake`])} />
      <p>&ldquo;One every&rdquo; assumes 16 waking hours a day.</p>

      <h2>How the recap works</h2>
      <ul>
        <li>
          <strong>The year</strong> is each app&apos;s daily number times 365, added together.
        </li>
        <li>
          <strong>Mattered</strong> uses the slider beside each app: the share of that app&apos;s notifications you&apos;d actually want to see right away.
        </li>
        <li>
          <strong>Your position</strong> is named after the kind of app that sent the most: chat apps make you a Group chat regular, mail an Inbox keeper, social feeds
          a Feed follower, work tools Workplace on call, and developer tools a Build watcher.
        </li>
      </ul>
      <p>Everything runs in your browser, and your answers only live in the page&apos;s link so you can share the result.</p>

      <h2>Why your Mac can&apos;t tell you the real number</h2>
      <p>
        macOS doesn&apos;t keep a history of notifications. Notification Center holds them for a few days, and anything you clear is gone at once, so there&apos;s no
        way to add up a year from what&apos;s left. Screen Time counts some notifications on iPhone, but only for the last week or so.
      </p>
      <p>
        <Link href="/">Notifile</Link> keeps every notification your Mac receives, files each one into a category, and plays your week and your year back in its Recap,
        with the real numbers instead of an estimate.
      </p>

      <h2>Making next year quieter</h2>
      <p>
        Look at the apps where the grey part of the bar is long: they send a lot and rarely matter. Those are the ones to quiet first. The{" "}
        <Link href="/tools/noisiest-apps-ranking">noisiest apps ranking</Link> gives the exact Mac settings for each, and the{" "}
        <Link href="/tools/notification-cost-calculator">notification cost calculator</Link> shows what the noise costs in hours.
      </p>
    </>
  );
}

export function NotificationWrappedPreview() {
  const rows = [
    ["whatsapp", "WhatsApp", 92],
    ["slack", "Slack", 70],
    ["gmail", "Gmail", 48],
  ] as const;
  return (
    <div className="w-[230px]">
      <p className="text-[11px] text-ink-muted">My year in notifications</p>
      <p className="mt-1 font-display text-[40px] leading-none font-bold tracking-[-0.04em] text-ink">42,705</p>
      <div className="mt-3 space-y-1.5">
        {rows.map(([m, n, w]) => (
          <div key={m} className="flex items-center gap-2">
            <AppMark mark={m} name={n} size={16} />
            <span className="h-1.5 flex-1 rounded-full bg-well">
              <span className="block h-full rounded-full bg-ink-muted/50" style={{ width: `${w}%` }} />
            </span>
          </div>
        ))}
      </div>
      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ember-text">
        <span className="size-1.5 rounded-full bg-ember" /> Group chat regular
      </p>
    </div>
  );
}
