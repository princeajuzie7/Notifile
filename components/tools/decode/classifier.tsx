"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Answer, Table } from "@/components/seo";
import { KINDS, KIND_ORDER, type Kind } from "@/lib/categories";
import { file } from "@/lib/classifier";
import { cn } from "@/lib/utils";
import { Examples, Figures, Label, Panel, Segmented, TextArea, ToolGrid, field } from "../ui";
import { Marked } from "./shared";

// The nine rules in the order lib/classifier.ts (and Classifier.swift) runs them.
const RULES: { label: string; to: Kind }[] = [
  { label: "A code next to “code”, “PIN” or “verify”", to: "codes" },
  { label: "An amount next to “paid”, “debit” or “received”", to: "money" },
  { label: "“Shipped”, “out for delivery”, or a store app", to: "deliveries" },
  { label: "A meeting, a reminder or a deadline", to: "urgent" },
  { label: "A build, a deploy or a coding agent", to: "builds" },
  { label: "A sale, a discount, a like or a reaction", to: "noise" },
  { label: "A messaging or mail app", to: "people" },
  { label: "An app that's mostly noise", to: "noise" },
  { label: "Nothing fit", to: "other" },
];

const ONE = [
  { label: "Sign-in code", value: "Messages|Your Chase sign-in code is 482915. Don't share it with anyone." },
  { label: "Card payment", value: "Bank of America|Debit card purchase of $84.20 at WHOLE FOODS MARKET" },
  { label: "A friend", value: "WhatsApp|Tolu: Are we still on for Saturday at 6?" },
  { label: "Group chat", value: "Slack|Ifeoma in #launch: pushed the new pricing copy" },
  { label: "Promotion", value: "Gmail|50% off Figma Professional this week only" },
];

const BATCH = `Messages: Your Chase sign-in code is 482915
Bank of America: Debit card purchase of $84.20 at WHOLE FOODS MARKET
Amazon: Your package is out for delivery
Calendar: Design review starts in 10 minutes
GitHub: Build failed on main
WhatsApp: Tolu: Are we still on for Saturday at 6?
Slack: Ifeoma in #launch: pushed the new pricing copy
Instagram: kemi.designs and 12 others liked your post
Gmail: 50% off Figma Professional this week only
Notes: Backup finished`;

const ruleIndex = (r: ReturnType<typeof file>) => {
  const i = r.steps.findIndex((s) => s.hit);
  return i === -1 ? RULES.length - 1 : i;
};

/** "App: text" per line. A line without a colon is filed with no app. */
function parseLines(s: string) {
  return s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 200)
    .map((l) => {
      const i = l.indexOf(":");
      return i > 0 && i < 40 ? { app: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } : { app: "", text: l };
    });
}

export function NotificationClassifier() {
  const [mode, setMode] = useState<"one" | "batch">("one");
  const [app, setApp] = useState("Messages");
  const [text, setText] = useState("Your Chase sign-in code is 482915. Don't share it with anyone.");
  const [batch, setBatch] = useState(BATCH);

  const r = useMemo(() => file(app, text), [app, text]);
  const hit = ruleIndex(r);
  const K = KINDS[r.kind];
  const KIcon = K.icon;
  const empty = !text.trim();

  const rows = useMemo(() => parseLines(batch).map((x) => ({ ...x, r: file(x.app, x.text) })), [batch]);
  const counts = KIND_ORDER.map((k) => ({ k, n: rows.filter((x) => x.r.kind === k).length })).filter((x) => x.n > 0);
  const matters = rows.filter((x) => x.r.matters).length;

  return (
    <ToolGrid>
      <Panel
        title={mode === "one" ? "One notification" : "A batch, one per line"}
        aside={
          <Segmented
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { id: "one", label: "One" },
              { id: "batch", label: "Many" },
            ]}
          />
        }
      >
        {mode === "one" ? (
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <div>
              <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
                <Label text="App">
                  <input aria-label="App name" value={app} onChange={(e) => setApp(e.target.value)} placeholder="WhatsApp" className={field} />
                </Label>
                <Label text="What it says">
                  <TextArea label="Notification text" rows={3} value={text} onChange={setText} placeholder="Paste a notification" />
                </Label>
              </div>
              <div className="mt-4">
                <Examples
                  items={ONE}
                  active={`${app}|${text}`}
                  onPick={(v) => {
                    const [a, t] = v.split("|");
                    setApp(a);
                    setText(t);
                  }}
                />
              </div>

              <div className="mt-8 border-t border-line pt-6">
                {empty ? (
                  <p className="text-[15px] text-ink-muted">Paste a notification to see where it goes.</p>
                ) : (
                  <>
                    <p className="text-[15.5px] leading-relaxed text-ink-muted">
                      <Marked text={text} marks={r.clues} color={K.color} />
                    </p>
                    <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="text-[15px] text-ink-muted">Filed in</span>
                      <span className="inline-flex items-center gap-2.5">
                        <KIcon className="size-6" style={{ color: K.color }} />
                        <span className="font-display text-[32px] leading-none font-bold tracking-[-0.03em] text-ink">{K.title}</span>
                      </span>
                      {r.matters ? (
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ember-text">
                          <span className="size-2 rounded-full bg-ember" /> Matters
                        </span>
                      ) : (
                        <span className="text-[13px] text-ink-faint">Can wait</span>
                      )}
                    </p>
                    <p className="mt-2.5 text-[14.5px] text-ink-muted">{r.reason}</p>
                    {r.code && (
                      <p className="mt-4 inline-flex items-center gap-3 rounded-[10px] bg-well px-3.5 py-2 font-mono text-[20px] font-semibold tracking-[2px] text-ink tabular">
                        {r.code}
                        <span className="font-sans text-[11.5px] font-normal tracking-normal text-ink-faint">the code, pulled out</span>
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            <div>
              <p className="flex justify-between font-mono text-[10.5px] font-semibold tracking-[0.16em] text-ink-faint">
                <span>{r.appClue && !empty ? `THE APP IS ${app.toUpperCase().slice(0, 24)}` : "CHECKED, TOP TO BOTTOM"}</span>
                <span>FITS?</span>
              </p>
              <ol className="mt-3">
                {RULES.map((x, i) => {
                  const state = empty ? "idle" : i < hit ? "no" : i === hit ? "yes" : "skip";
                  const T = KINDS[x.to];
                  return (
                    <li
                      key={i}
                      className={cn(
                        "flex items-center gap-3 border-t border-line py-2.5 text-[13.5px] first:border-t-0",
                        state === "yes" ? "text-ink" : state === "no" ? "text-ink-muted" : "text-ink-faint",
                      )}
                    >
                      <span className="w-5 font-mono text-[11px] tabular">{String(i + 1).padStart(2, "0")}</span>
                      <span className={cn("min-w-0 flex-1", state === "yes" && "font-semibold")}>{x.label}</span>
                      <span className="hidden items-center gap-1.5 text-[12px] sm:flex">
                        <span className="size-1.5 rounded-full" style={{ background: T.color, opacity: state === "yes" ? 1 : 0.5 }} />
                        {T.title}
                      </span>
                      <span className="w-8 text-right font-mono text-[11.5px] font-semibold" style={state === "yes" ? { color: T.color } : undefined}>
                        {state === "no" ? "NO" : state === "yes" ? "YES" : "—"}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        ) : (
          <div>
            <TextArea label="Notifications, one per line" rows={10} value={batch} onChange={setBatch} placeholder="App: what it says" />
            <p className="mt-2 text-[12.5px] text-ink-muted">Write each line as &ldquo;App: what it says&rdquo;. Up to 200 lines. Nothing is sent anywhere.</p>

            {rows.length > 0 && (
              <>
                <div className="mt-8">
                  <Figures
                    items={[
                      { label: "Notifications", value: rows.length },
                      { label: "Matter", value: matters, ember: true, note: `${Math.round((matters / rows.length) * 100)}% of them` },
                      { label: "Could wait", value: rows.length - matters },
                    ]}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-muted">
                  {counts.map(({ k, n }) => (
                    <span key={k} className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full" style={{ background: KINDS[k].color }} />
                      {KINDS[k].title} <span className="font-mono text-ink tabular">{n}</span>
                    </span>
                  ))}
                </div>

                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-[13.5px]">
                    <thead>
                      <tr className="font-mono text-[10.5px] tracking-[0.14em] text-ink-muted uppercase">
                        <th className="py-2 pr-4 text-left font-semibold">App</th>
                        <th className="py-2 pr-4 text-left font-semibold">Notification</th>
                        <th className="py-2 pr-4 text-left font-semibold">Filed in</th>
                        <th className="py-2 text-right font-semibold">Rule</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((x, i) => {
                        const C = KINDS[x.r.kind];
                        return (
                          <tr key={i} className="border-t border-line align-top">
                            <td className="py-3 pr-4 whitespace-nowrap text-ink">{x.app || "—"}</td>
                            <td className="py-3 pr-4 text-ink-muted">
                              <Marked text={x.text} marks={x.r.clues} color={C.color} />
                            </td>
                            <td className="py-3 pr-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 text-ink">
                                <span className="size-2 rounded-full" style={{ background: C.color }} />
                                {C.title}
                                {x.r.matters && <span className="ml-1 size-1.5 rounded-full bg-ember" title="Matters" />}
                              </span>
                            </td>
                            <td className="py-3 text-right font-mono text-[12px] text-ink-muted tabular">{String(ruleIndex(x.r) + 1).padStart(2, "0")}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[12px] text-ink-faint">
                  <span className="size-1.5 rounded-full bg-ember" /> marks the ones that count as Matters.
                </p>
              </>
            )}
          </div>
        )}
      </Panel>
    </ToolGrid>
  );
}

export function NotificationClassifierGuide() {
  return (
    <>
      <Answer q="How does Notifile decide what a notification is?">
        It reads the words and the app that sent it, then checks nine plain rules from the top. The first rule that fits decides the category: a code next to the
        word &ldquo;code&rdquo; is a Code, an amount next to &ldquo;debit&rdquo; is Money, a message app is People.
      </Answer>

      <h2>The eight categories</h2>
      <Table
        head={["Category", "What goes there", "Matters?"]}
        rows={KIND_ORDER.map((k) => [KINDS[k].title, KINDS[k].blurb, KINDS[k].matters ? "Yes" : "Can wait"])}
      />

      <h2>Why the order matters</h2>
      <p>
        Many notifications fit more than one rule. A bank&apos;s sign-in code mentions your card and a code. Because Codes is checked before Money, it files as a
        Code, which is what you need in that moment. A failed build sent by email is Builds, not People, because builds are checked before messaging apps.
      </p>

      <h2>What counts as Matters</h2>
      <p>
        Codes, Money, People writing to you directly, and anything time-sensitive count as Matters. Group chats are People but can wait. Builds and coding agents only
        matter when something failed or is waiting on you. Everything else is filed and searchable, just not put in front of you.
      </p>

      <h2>Examples, rule by rule</h2>
      <Table
        head={["Notification", "Rule that fit", "Filed in"]}
        rows={[
          ["Your Chase sign-in code is 482915", "1 · code next to “code”", "Codes"],
          ["Debit card purchase of $84.20", "2 · amount next to “debit”", "Money"],
          ["Your package is out for delivery", "3 · delivery words", "Deliveries"],
          ["Design review starts in 10 minutes", "4 · starts in a few minutes", "Time-sensitive"],
          ["Build failed on main", "5 · a build that failed", "Builds & Agents"],
          ["50% off this week only", "6 · a sale", "Noise"],
          ["WhatsApp: Are we still on for 6?", "7 · a messaging app", "People"],
        ]}
      />

      <h2>When it gets one wrong</h2>
      <p>
        Plain rules are predictable, which also means they can be fooled. A friend who writes &ldquo;use code 1234 at checkout&rdquo; looks like a sign-in code, and a
        bank that sends marketing from the same app as its alerts looks like Money. In the app you fix it once: right-click the notification and choose &ldquo;Always
        file this app as…&rdquo;, and that rule runs before all nine of these.
      </p>

      <h2>No AI, no upload</h2>
      <p>
        The rules are plain word and app checks, so they run instantly and the same way every time. This page runs them in your browser. In the{" "}
        <Link href="/">Notifile</Link> app they run on your Mac as each notification arrives, and your own rules (&ldquo;always file this app as…&rdquo;) run first.
      </p>
    </>
  );
}

export function NotificationClassifierPreview() {
  return (
    <div className="w-[240px] space-y-2.5">
      {[
        { t: "Your sign-in code is", m: "482915", k: "codes" as Kind },
        { t: "Debit of", m: "$84.20", k: "money" as Kind },
        { t: "Your package is", m: "out for delivery", k: "deliveries" as Kind },
      ].map((x) => (
        <div key={x.m} className="flex items-center justify-between gap-3 text-[12px]">
          <span className="truncate text-ink-muted">
            {x.t}{" "}
            <mark className="rounded-[3px] px-0.5 text-ink" style={{ background: `color-mix(in srgb, ${KINDS[x.k].color} 24%, transparent)` }}>
              {x.m}
            </mark>
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-ink">
            <span className="size-1.5 rounded-full" style={{ background: KINDS[x.k].color }} />
            {KINDS[x.k].title}
          </span>
        </div>
      ))}
    </div>
  );
}
