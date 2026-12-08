"use client";

import Link from "next/link";
import { AppMark } from "@/components/landing/primitives";
import { Answer, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { AppPicker } from "./app-picker";
import { encodePicks, parsePicks } from "./apps";
import { Digest, MenuPath, Panel, ToolGrid, writeQuery } from "../ui";

const DEFAULT = ["whatsapp", "slack", "gmail", "instagram", "x", "linkedin", "github"];

type Fix = { id: "off" | "quiet" | "trim" | "keep"; title: string; how: string };
/** What to do, from how much an app sends that doesn't matter. */
function fixFor(perDay: number, matters: number): Fix {
  if (matters <= 10) return { id: "off", title: "Turn it off", how: "Turn off Allow notifications. You'll still see what's new when you open the app." };
  if (matters <= 40 && perDay >= 10) return { id: "quiet", title: "Deliver quietly", how: "Set the alert style to None and turn off Play sound and badges. They still collect in Notification Center." };
  if (matters <= 60) return { id: "trim", title: "Trim it", how: "Keep banners, but turn off the sound and the badge, and mute busy threads inside the app." };
  return { id: "keep", title: "Keep it", how: "Most of what it sends matters. Leave it on." };
}

export function NoisiestApps() {
  const q = new URLSearchParams(useSearch());
  const picks = parsePicks(q.get("apps"), DEFAULT);
  const set = (next: typeof picks) => writeQuery({ apps: encodePicks(next) || "-" });

  const ranked = picks
    .map((p) => ({ ...p, noise: (p.perDay * (100 - p.matters)) / 100, fix: fixFor(p.perDay, p.matters) }))
    .sort((a, b) => b.noise - a.noise);
  const totalNoise = ranked.reduce((s, r) => s + r.noise, 0);
  const total = ranked.reduce((s, r) => s + r.perDay, 0);
  const quietable = ranked.filter((r) => r.fix.id === "off" || r.fix.id === "quiet");
  const saved = quietable.reduce((s, r) => s + r.noise, 0);
  const top = ranked[0];

  return (
    <ToolGrid
      side={
        ranked.length ? (
          <Digest
            file="noisiest-apps.png"
            data={{
              label: "My noisiest apps",
              headline: top ? top.app.name : "None",
              rest: "is the loudest.",
              rows: [
                ...ranked.slice(0, 4).map((r, i) => [`${i + 1}. ${r.app.name}`, `${Math.round(r.noise)} a day that can wait`] as [string, string]),
                ["Quieting the top ones removes", `${Math.round(saved)} a day`],
              ],
              tag: { text: total ? `${Math.round((totalNoise / total) * 100)}% could wait` : "Nothing yet", ember: totalNoise / (total || 1) > 0.5 },
              note: "From your inputs",
            }}
          />
        ) : null
      }
    >
      <Panel title="Your apps" aside={<span className="text-[12.5px] text-ink-muted">How many a day, and how many matter</span>}>
        <AppPicker picks={picks} onChange={set} withMatters />
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          &ldquo;Matter&rdquo; means you&apos;d want to see it right away: a person writing to you, a code, a payment, a meeting. Likes, promotions and busy group chats
          usually don&apos;t.
        </p>
      </Panel>

      {ranked.length > 0 && (
        <Panel title="Ranked by noise">
          <ol className="divide-y divide-line">
            {ranked.map((r, i) => (
              <li key={r.app.id} className="grid grid-cols-[28px_1fr] gap-x-3 py-4 first:pt-0 last:pb-0">
                <span className="pt-1 font-mono text-[11px] text-ink-faint tabular">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <AppMark mark={r.app.mark} name={r.app.name} size={26} />
                    <span className="text-[15px] font-semibold text-ink">{r.app.name}</span>
                    <span className="font-mono text-[12.5px] text-ink-muted tabular">
                      {Math.round(r.noise)} of {r.perDay} a day can wait
                    </span>
                    <span
                      className={cn(
                        "ml-auto inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium",
                        r.fix.id === "off" || r.fix.id === "quiet" ? "bg-ember-soft text-ember-text" : "bg-well text-ink-muted",
                      )}
                    >
                      {r.fix.title}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-well">
                    <span className="block h-full rounded-full bg-ink-muted/50" style={{ width: `${(r.noise / (ranked[0].noise || 1)) * 100}%` }} />
                  </div>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-muted">
                    <MenuPath parts={["System Settings", "Notifications", r.app.name]} /> {r.fix.how}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      )}
    </ToolGrid>
  );
}

export function NoisiestAppsGuide() {
  return (
    <>
      <Answer q="Which apps send the most useless notifications?">
        Usually social apps, stores, streaming services and busy group chats: they send a lot and rarely need you right away. The way to find yours is to weigh how
        many notifications each app sends against how many actually matter, then quiet the apps where most of it can wait.
      </Answer>

      <h2>Noise is volume times how little it matters</h2>
      <p>
        An app that sends five notifications a day, all of them messages from people, isn&apos;t noisy. One that sends twenty, of which one matters, is. This ranking
        multiplies each app&apos;s daily notifications by the share that can wait, so the app at the top is the one costing you the most attention for the least
        return.
      </p>

      <h2>The four ways to quiet an app on a Mac</h2>
      <p>
        All of them are in System Settings › Notifications, where every app that can notify you has its own page. Pick the lightest one that works.
      </p>
      <Table
        head={["Setting", "What changes", "Use it for"]}
        rows={[
          ["Allow notifications off", "Nothing from the app reaches you", "Apps that never need you now"],
          ["Alert style: None", "No banner; it still goes to Notification Center", "Apps you check later"],
          ["Play sound for notification off", "Banners stay, without a sound", "Busy apps that sometimes matter"],
          ["Badge application icon off", "No red count on the app icon", "Anything that isn't a person"],
        ]}
      />
      <p>
        Inside the app itself you can often do better: mute a busy group chat but keep mentions, or turn off likes but keep replies. Those settings live in each app&apos;s
        own preferences, not in macOS.
      </p>

      <h2>How to use the ranking</h2>
      <ul>
        <li>Add the apps you have, set roughly how many notifications each sends a day, and slide how many of them matter.</li>
        <li>
          Apps marked <strong>Turn it off</strong> rarely matter at all; turning them off loses almost nothing.
        </li>
        <li>
          Apps marked <strong>Deliver quietly</strong> sometimes matter, so keep them in Notification Center without a banner or sound.
        </li>
        <li>
          Start with the top two or three. A few apps usually send most of the noise, so quieting them makes the biggest difference.
        </li>
      </ul>

      <h2>Quiet doesn&apos;t have to mean missed</h2>
      <p>
        The worry with turning notifications off is missing the one that mattered. <Link href="/">Notifile</Link> keeps every notification your Mac receives, sorts it
        into categories like People, Codes and Money, and ranks the apps that interrupt you most from your real history, so you can turn the volume down without
        losing anything.
      </p>
    </>
  );
}

export function NoisiestAppsPreview() {
  const rows = [
    ["instagram", "Instagram", 100, "Turn it off"],
    ["slack", "Slack", 72, "Deliver quietly"],
    ["gmail", "Gmail", 48, "Trim it"],
  ] as const;
  return (
    <div className="w-[230px] space-y-2.5">
      {rows.map(([m, n, w, f], i) => (
        <div key={m} className="flex items-center gap-2">
          <span className="w-4 font-mono text-[10px] text-ink-faint">0{i + 1}</span>
          <AppMark mark={m} name={n} size={20} />
          <span className="h-1.5 flex-1 rounded-full bg-well">
            <span className="block h-full rounded-full bg-ink-muted/50" style={{ width: `${w}%` }} />
          </span>
          <span className={cn("text-[10px]", i === 0 ? "text-ember-text" : "text-ink-faint")}>{f}</span>
        </div>
      ))}
    </div>
  );
}
