"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Answer, Table } from "@/components/seo";
import { KINDS } from "@/lib/categories";
import { file } from "@/lib/classifier";
import { cn } from "@/lib/utils";
import { AppMark } from "@/components/landing/primitives";
import { Examples, Label, Panel, ToolGrid, field } from "../ui";

// Rough banner limits on macOS: the title fits about one line, the body about two before it's cut off with an ellipsis.
// The exact cut depends on the font, the words and the user's settings, so these are guides, not hard limits.
export const LIMITS = { title: 40, body: 110 } as const;

const PROMO = ["% off", "sale", "discount", "deal", "offer", "limited time", "don't miss", "dont miss", "exclusive", "free trial", "subscribe", "try now", "upgrade now", "earn", "reward", "points", "last chance", "hurry", "act now", "only today"];
const URGENT = ["urgent", "hurry", "last chance", "act now", "immediately", "don't miss", "dont miss", "only today", "ends tonight", "final"];
const VAGUE_TITLES = ["hey", "hi", "hello", "update", "news", "reminder", "notification", "check this out", "you won't believe", "guess what", "psst", "important"];

type Check = { id: string; label: string; state: "pass" | "warn" | "fail"; tip: string; weight: number };

export function grade(app: string, title: string, body: string) {
  const all = `${title} ${body}`.trim();
  const lower = all.toLowerCase();
  const r = file(app, all);
  const emoji = (all.match(/\p{Extended_Pictographic}/gu) ?? []).length;
  const bangs = (all.match(/!/g) ?? []).length;
  const caps = (all.match(/\b[A-Z]{4,}\b/g) ?? []).filter((w) => !/^(HTTP|HTTPS|API|USPS|NASA|ASAP)$/.test(w)).length;
  const promo = PROMO.filter((w) => lower.includes(w));
  const urgent = URGENT.filter((w) => lower.includes(w));
  const hasSpecific = /\d/.test(all) || /\b[A-Z][a-z]+\b/.test(body) || /["“].+["”]/.test(all);
  const vagueTitle = !title.trim() || VAGUE_TITLES.some((v) => title.trim().toLowerCase().replace(/[!.?…]+$/, "") === v) || title.trim().toLowerCase() === app.trim().toLowerCase();
  const personal = /\b(you|your|you're)\b/i.test(all) || /\{\w+\}/.test(all);

  const checks: Check[] = [
    {
      id: "filed",
      label: `Filed as ${KINDS[r.kind].title}${r.matters ? ", Matters" : ""}`,
      state: r.kind === "noise" ? "fail" : r.matters ? "pass" : "warn",
      tip:
        r.kind === "noise"
          ? `It reads as noise (${r.reason.replace(/\.$/, "")}). Smart filters, Notifile included, hold it back. Lead with what changed for this person, not the offer.`
          : r.matters
            ? "It reads as something a person needs to see, so it's shown up front."
            : "It's filed but can wait. Fine for news; if it needs action, say what action and by when.",
      weight: 25,
    },
    {
      id: "title",
      label: `Title: ${title.trim().length} characters`,
      state: vagueTitle ? "fail" : title.length > LIMITS.title ? "warn" : "pass",
      tip: vagueTitle
        ? "The title says nothing on its own. Put the who or what there: a sender, an item, an amount."
        : title.length > LIMITS.title
          ? `Over about ${LIMITS.title} characters, the end of the title is likely to be cut off.`
          : "Short enough to show in full.",
      weight: 15,
    },
    {
      id: "body",
      label: `Body: ${body.trim().length} characters`,
      state: !body.trim() ? "warn" : body.length > LIMITS.body * 1.6 ? "fail" : body.length > LIMITS.body ? "warn" : "pass",
      tip: !body.trim()
        ? "No body. That can work for a very clear title, but most notifications need one line of detail."
        : body.length > LIMITS.body
          ? `A banner shows about two lines, roughly ${LIMITS.body} characters. Put the important part first; the rest will be cut.`
          : "Fits in the two lines a banner shows.",
      weight: 15,
    },
    {
      id: "specific",
      label: hasSpecific ? "Says something specific" : "Nothing specific",
      state: hasSpecific ? "pass" : "warn",
      tip: hasSpecific ? "It names a person, a number or a thing, so it can be acted on from the banner." : "Add a name, a number, a time or an item. Specific notifications get opened; vague ones get muted.",
      weight: 15,
    },
    {
      id: "pressure",
      label: urgent.length ? `Pressure words: ${urgent.slice(0, 3).join(", ")}` : "No false urgency",
      state: urgent.length >= 2 ? "fail" : urgent.length ? "warn" : "pass",
      tip: urgent.length ? "Urgency that isn't real teaches people to ignore you, and to turn your notifications off." : "Good. Save urgency for things that really expire.",
      weight: 10,
    },
    {
      id: "promo",
      label: promo.length ? `Promotional words: ${promo.slice(0, 3).join(", ")}` : "No promotional words",
      state: promo.length ? "fail" : "pass",
      tip: promo.length ? "Words like these are what filters look for to file something as a promotion." : "Nothing reads as an ad.",
      weight: 10,
    },
    {
      id: "tone",
      label: `${emoji} emoji · ${bangs} exclamation marks · ${caps} capitalised words`,
      state: emoji > 2 || bangs > 1 || caps > 0 ? "warn" : "pass",
      tip: emoji > 2 || bangs > 1 || caps > 0 ? "Keep it to one emoji at most, one exclamation mark, and no shouting." : "Calm. It reads like a person, not a billboard.",
      weight: 5,
    },
    {
      id: "personal",
      label: personal ? "Written to the person" : "Not addressed to anyone",
      state: personal ? "pass" : "warn",
      tip: personal ? "It talks to the reader." : "Write to the person: “your order”, “Tolu replied to you”.",
      weight: 5,
    },
  ];
  const score = Math.round(checks.reduce((s, c) => s + c.weight * (c.state === "pass" ? 1 : c.state === "warn" ? 0.5 : 0), 0));
  return { r, checks, score };
}

const SAMPLES = [
  { label: "A good one", value: "Venmo|Ada paid you $24.00|For Saturday's dinner" },
  { label: "Too salesy", value: "ShopNow|DON'T MISS OUT!!!|Exclusive 50% off sale ends tonight! Shop now before it's gone 🔥🔥🔥" },
  { label: "Too vague", value: "Fitly|Hey!|We have something for you. Open the app to see." },
  { label: "Too long", value: "Linear|NF-112 was assigned to you by Ifeoma|The away digest spacing is off on smaller screens: the close button overlaps the time label and the noise line wraps onto three lines on the 13-inch display." },
];

const scoreWord = (s: number) => (s >= 85 ? "Ready to send" : s >= 65 ? "Close" : s >= 40 ? "Needs work" : "Likely muted");

export function PushNotificationGrader() {
  const [app, setApp] = useState("Venmo");
  const [title, setTitle] = useState("Ada paid you $24.00");
  const [body, setBody] = useState("For Saturday's dinner");
  const g = useMemo(() => grade(app, title, body), [app, title, body]);
  const K = KINDS[g.r.kind];

  return (
    <ToolGrid>
      <Panel title="Your notification">
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <Label text="App name">
            <input aria-label="App name" value={app} onChange={(e) => setApp(e.target.value)} className={field} />
          </Label>
          <Label text="Title">
            <input aria-label="Title" value={title} onChange={(e) => setTitle(e.target.value)} className={field} />
          </Label>
        </div>
        <Label text="Body" className="mt-4">
          <textarea
            aria-label="Body"
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="block w-full resize-y rounded-[14px] bg-surface px-4 py-3 text-[15.5px] leading-relaxed text-ink shadow-[0_0_0_1px_var(--line)] outline-none focus:shadow-[0_0_0_2px_var(--ember)]"
          />
        </Label>
        <div className="mt-4">
          <Examples
            items={SAMPLES}
            active={`${app}|${title}|${body}`}
            onPick={(v) => {
              const [a, t, b] = v.split("|");
              setApp(a);
              setTitle(t);
              setBody(b);
            }}
          />
        </div>

        <div className="mt-8 grid items-start gap-10 border-t border-line pt-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-ink-muted uppercase">As a Mac banner</p>
            {/* roughly the width and type of a macOS banner, so truncation reads true */}
            <div className="frost mt-3 flex max-w-[360px] gap-3 rounded-[18px] p-3.5">
              <AppMark name={app || "App"} size={38} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{title || app}</p>
                  <span className="shrink-0 text-[11px] text-ink-faint">now</span>
                </div>
                <p className="line-clamp-2 text-[13px] leading-snug text-ink-muted">{body}</p>
              </div>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">An approximation: the real cut depends on the words, the font and the person&apos;s settings.</p>

            <div className="mt-8">
              <p className="font-display text-[56px] leading-none font-bold tracking-[-0.04em] text-ink tabular">
                {g.score}
                <span className="text-[22px] text-ink-muted">/100</span>
              </p>
              <p className="mt-2 text-[15px] font-medium text-ink">{scoreWord(g.score)}</p>
              <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-muted">
                <span className="size-2 rounded-full" style={{ background: K.color }} />
                Notifile would file it in {K.title}
                {g.r.matters ? ", as Matters" : ", as can wait"}
              </p>
            </div>
          </div>

          <ul>
            {g.checks.map((c) => (
              <li key={c.id} className="flex gap-3 border-t border-line py-3.5 first:border-t-0 first:pt-0">
                <span
                  className={cn("mt-[7px] size-2 shrink-0 rounded-full")}
                  style={{ background: c.state === "pass" ? "var(--cat-money)" : c.state === "warn" ? "var(--cat-codes)" : "var(--cat-urgent)" }}
                  aria-label={c.state}
                />
                <div>
                  <p className="text-[14.5px] font-medium text-ink">{c.label}</p>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-muted">{c.tip}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 text-[12.5px] text-ink-muted">Graded in your browser. Nothing you type is sent anywhere.</p>
      </Panel>
    </ToolGrid>
  );
}

export function PushGraderGuide() {
  return (
    <>
      <Answer q="What makes a good push notification?">
        A good push notification says who or what in the title, the one detail that matters in the body, and fits in the two lines a banner shows. It has no false
        urgency, no sales words and no shouting, so people keep notifications on and filters don&apos;t hold it back.
      </Answer>

      <h2>How long can a notification be on a Mac?</h2>
      <p>
        A macOS banner shows the title on one line and about two lines of body before it cuts the rest off with an ellipsis. Roughly, that&apos;s up to about{" "}
        {LIMITS.title} characters of title and {LIMITS.body} of body, though the exact cut depends on the letters, the font and the user&apos;s settings. Put the part
        that matters first, so the cut only ever takes the least important words.
      </p>
      <Table
        head={["Part", "Shows about", "Write"]}
        rows={[
          ["Title", `${LIMITS.title} characters, one line`, "Who or what: Ada, Order #4411, Build"],
          ["Body", `${LIMITS.body} characters, two lines`, "The one detail: paid you $24, ships today"],
          ["App name", "Always shown", "Don't repeat it in the title"],
        ]}
      />

      <h2>Why notifications get muted</h2>
      <p>
        People turn notifications off for an app after it has wasted their attention a few times. The patterns are familiar: titles like &ldquo;Hey!&rdquo; that say
        nothing, urgency that isn&apos;t real, and offers dressed up as news. Filters work the same way. Notifile, and smart inboxes like it, file anything that reads
        as a promotion or reaction as Noise, so it never reaches the top of the list.
      </p>

      <h2>A checklist before you send</h2>
      <ul>
        <li>Could someone act on it from the banner alone, without opening the app?</li>
        <li>Is there a name, a number, a time or an item in it?</li>
        <li>Does it fit in one line of title and two of body?</li>
        <li>Is the urgency real? If it expires, say when.</li>
        <li>One emoji at most, one exclamation mark at most, no words in capitals.</li>
      </ul>

      <h2>How the grade works</h2>
      <p>
        The score runs your text through the same filing rules as <Link href="/">Notifile</Link> (try them on any text in the{" "}
        <Link href="/tools/notification-classifier">notification classifier</Link>), then checks length, specifics, pressure words, promotional words, tone and who
        it&apos;s written to. Each check has a weight and the total is out of 100. It&apos;s a guide to clearer notifications, not a prediction of open rates.
      </p>
    </>
  );
}

export function PushGraderPreview() {
  return (
    <div className="w-[240px]">
      <div className="frost flex gap-2.5 rounded-[14px] p-2.5">
        <span className="size-7 shrink-0 rounded-[7px] bg-well" />
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold text-ink">Ada paid you $24.00</p>
          <p className="truncate text-[11px] text-ink-muted">For Saturday&apos;s dinner</p>
        </div>
      </div>
      <p className="mt-3 font-display text-[34px] leading-none font-bold tracking-[-0.04em] text-ink">
        92<span className="text-[15px] text-ink-muted">/100</span>
      </p>
      <p className="mt-1 text-[11.5px] text-ink-muted">Ready to send · files as Money</p>
    </div>
  );
}
