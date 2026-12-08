"use client";

import { Fragment, useMemo, useState } from "react";
import { KINDS, type Kind } from "@/lib/categories";
import { file } from "@/lib/classifier";
import { cn } from "@/lib/utils";
import { AppMark, Chapter, Section } from "./primitives";

const SAMPLES = [
  { label: "A sign-in code", app: "Messages", mark: "messages", text: "Your Chase sign-in code is 482915. Don't share it with anyone.", at: "21:41" },
  { label: "A card payment", app: "Bank of America", mark: "bankofamerica", text: "Debit card purchase of $84.20 at WHOLE FOODS MARKET", at: "21:28" },
  { label: "A friend", app: "WhatsApp", mark: "whatsapp", text: "Tolu: Are we still on for Saturday at 6?", at: "21:38" },
  { label: "A meeting", app: "Calendar", mark: "calendar", text: "Design review starts in 10 minutes", at: "14:50" },
  { label: "A coding agent", app: "Claude Code", mark: "claude", text: "Claude is waiting for your input", at: "21:36" },
  { label: "A group chat", app: "Slack", mark: "slack", text: "Ifeoma in #launch: pushed the new pricing copy", at: "11:40" },
  { label: "A parcel", app: "Amazon", mark: "amazon", text: "Your package is out for delivery", at: "09:12" },
  { label: "A promotion", app: "Gmail", mark: "gmail", text: "50% off Figma Professional this week only", at: "08:03" },
];

// The rules in the order Classifier.swift runs them, as the trace prints them.
const ROW = 30; // height of a rule line
const STEP = 0.07; // seconds per rule as the path runs down

const RULES: { label: string; to: Kind }[] = [
  { label: "CODE NEAR “CODE” OR “PIN”", to: "codes" },
  { label: "AMOUNT + “PAID” OR “DEBIT”", to: "money" },
  { label: "PARCEL OR COURIER", to: "deliveries" },
  { label: "MEETING OR DEADLINE", to: "urgent" },
  { label: "BUILD, DEPLOY OR AGENT", to: "builds" },
  { label: "SALE, LIKE OR REACTION", to: "noise" },
  { label: "MESSAGING OR MAIL APP", to: "people" },
  { label: "MOSTLY-NOISE APP", to: "noise" },
  { label: "NOTHING FIT", to: "other" },
];

/** Smart categories: the explanation beside one notification and the path it takes down the rules. */
export function Filing() {
  const [pick, setPick] = useState(0);
  const [own, setOwn] = useState("");
  const writing = pick === SAMPLES.length;
  const s = writing ? { app: "Notes", mark: undefined, text: own || "Type below to file your own", at: "NOW" } : SAMPLES[pick];

  const r = useMemo(() => file(s.app, writing && !own ? "" : s.text), [s.app, s.text, writing, own]);
  const first = r.steps.findIndex((x) => x.hit);
  const hit = first === -1 ? RULES.length - 1 : first;
  const empty = writing && !own.trim();

  return (
    <Section id="filing">
      <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-20 [&>*]:min-w-0">
        <div className="lg:sticky lg:top-28">
          <Chapter n="03" kicker="Smart categories" title="Watch a notification find its place." soft="Nine plain rules.">
            <p>
              Notifile reads each notification for plain clues, a code beside the word &ldquo;code&rdquo;, an amount beside &ldquo;debit&rdquo;, a message from a chat app,
              and checks nine rules from the top. The first one that fits decides where it goes. On your Mac, instantly, with no AI and no internet.
            </p>
          </Chapter>

          <div className="mt-10 grid gap-1 sm:grid-cols-2">
            {SAMPLES.map((x, i) => (
              <button
                key={x.label}
                onClick={() => setPick(i)}
                className={cn("group flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors", pick === i && "bg-raised")}
              >
                <span className={cn("w-5 font-mono text-[11px] tabular", pick === i ? "text-ember-text" : "text-ink-faint")}>{String(i + 1).padStart(2, "0")}</span>
                <AppMark mark={x.mark} name={x.app} size={22} className="!rounded-[6px]" />
                <span className={cn("text-[14.5px] transition-colors", pick === i ? "font-semibold text-ink" : "text-ink-muted group-hover:text-ink")}>{x.label}</span>
              </button>
            ))}
          </div>

          <label className={cn("mt-1 flex items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors", writing && "bg-raised")}>
            <span className={cn("w-5 font-mono text-[11px] tabular", writing ? "text-ember-text" : "text-ink-faint")}>09</span>
            <input
              value={own}
              onFocus={() => setPick(SAMPLES.length)}
              onChange={(e) => {
                setPick(SAMPLES.length);
                setOwn(e.target.value);
              }}
              placeholder="Or type your own, like “Your code is 739201”"
              className="min-w-0 flex-1 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-ink-muted"
            />
          </label>

          <p className="mt-8 max-w-[460px] text-[14px] leading-relaxed text-ink-muted">
            Your own rules come first: right-click any notification and choose <span className="text-ink">Always file this app as…</span>, and it beats all nine.
          </p>
        </div>

        {/* the notification, and the path it took */}
        <div className="mx-auto w-full max-w-[440px] lg:pt-6">
          <Trace key={`${pick}-${empty}`} s={s} r={r} hit={hit} empty={empty} />
        </div>
      </div>
    </Section>
  );
}

function Trace({
  s,
  r,
  hit,
  empty,
}: {
  s: { app: string; mark?: string; text: string; at: string };
  r: ReturnType<typeof file>;
  hit: number;
  empty: boolean;
}) {
  const K = KINDS[r.kind];
  const KIcon = K.icon;
  const lineEnd = hit * ROW + ROW / 2; // where the path stops: the rule that fit
  const settle = hit * STEP + 0.2;

  return (
    <div className="w-full">
      {/* the notification, as macOS shows it */}
      <div className="frost relative z-10 flex gap-3.5 rounded-[18px] p-4">
        <AppMark mark={s.mark} name={s.app} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[14.5px] font-semibold text-ink">{s.app}</p>
            <span className="text-[11.5px] text-ink-faint">now</span>
          </div>
          <p className="mt-0.5 line-clamp-2 min-h-[2lh] text-[14.5px] leading-snug text-ink-muted">
            {empty ? s.text : <Marked text={s.text} clues={r.clues} color={K.color} />}
          </p>
        </div>
      </div>

      {/* the rules it ran through, straight on the page */}
      <div className="relative mt-2 pl-[30px]">
        <span className="absolute top-0 left-[19px] w-px bg-line" style={{ height: RULES.length * ROW }} />
        {!empty && (
          <span
            className="absolute top-0 left-[19px] w-[2px] -translate-x-[0.5px] rounded-full"
            style={{ background: K.color, height: lineEnd, animation: `path-grow ${settle}s linear backwards` }}
          />
        )}
        <p className="flex h-[30px] items-end pb-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-ink-faint">
          <span className="flex-1">{r.appClue && !empty ? `CHECKED · THE APP IS ${s.app.toUpperCase()}` : "CHECKED, TOP TO BOTTOM"}</span>
          <span>FITS?</span>
        </p>
        {RULES.map((x, i) => {
          const state = empty ? "idle" : i < hit ? "no" : i === hit ? "yes" : "skip";
          return (
            <div
              key={i}
              className={cn("relative flex items-center gap-2 font-mono text-[11.5px] text-ink", state === "yes" ? "opacity-100" : state === "no" ? "opacity-60" : "opacity-30")}
              style={{ height: ROW, animation: state === "yes" || state === "no" ? `rule-reach 0.15s ease-out ${i * STEP}s backwards` : undefined }}
            >
              <span
                className="absolute -left-[14.5px] size-[7px] rounded-full"
                style={{
                  background: state === "yes" ? K.color : "var(--surface)",
                  boxShadow: state === "yes" ? `0 0 0 4px color-mix(in srgb, ${K.color} 20%, transparent)` : "inset 0 0 0 1.5px var(--line-strong)",
                  animation: state === "yes" ? `dot-land 0.3s ease-out ${i * STEP}s backwards` : undefined,
                }}
              />
              <span className="w-5 text-ink-faint tabular">{String(i + 1).padStart(2, "0")}</span>
              <span className={cn("shrink-0", state === "yes" && "font-bold")}>{x.label}</span>
              <span className="flex-1 translate-y-[3px] border-b border-dotted border-line-strong/50" />
              <span className={cn("w-8 text-right", state === "yes" && "font-bold")} style={state === "yes" ? { color: K.color } : undefined}>
                {state === "no" ? "NO" : state === "yes" ? "YES" : "—"}
              </span>
            </div>
          );
        })}
      </div>

      {/* where it went */}
      <div className="mt-7 border-t border-line pt-6" style={{ animation: empty ? undefined : `rule-in 0.3s ease-out ${settle}s backwards` }}>
        {empty ? (
          <p className="text-[15px] text-ink-muted">Type a notification and watch where it goes.</p>
        ) : (
          <>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-[15px] text-ink-muted">Filed in</span>
              <span className="inline-flex items-center gap-2.5">
                <KIcon className="size-7" style={{ color: K.color }} />
                <span className="font-display text-[34px] leading-none font-bold tracking-[-0.03em] text-ink">{K.title}</span>
              </span>
              {r.matters ? (
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ember-text">
                  <span className="size-2 rounded-full bg-ember shadow-[0_0_10px_var(--ember)]" /> Matters
                </span>
              ) : (
                <span className="text-[13px] text-ink-faint">Can wait</span>
              )}
            </p>
            <p className="mt-2.5 text-[14.5px] text-ink-muted">{r.reason}</p>
            {r.code && (
              <p className="mt-4 inline-flex items-center gap-3 rounded-[10px] bg-well px-3.5 py-2 font-mono text-[20px] font-semibold tracking-[2px] text-ink tabular">
                {r.code}
                <span className="font-sans text-[11.5px] font-normal tracking-normal text-ink-faint">ready to copy</span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** The notification's words, with the ones that decided it underlined in the colour of where it went. */
function Marked({ text, clues, color }: { text: string; clues: string[]; color: string }) {
  const words = clues.filter(Boolean).sort((a, b) => b.length - a.length);
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((t, i) =>
        words.some((w) => w.toLowerCase() === t.toLowerCase()) ? (
          <span key={i} className="font-semibold underline decoration-[2.5px] underline-offset-[5px]" style={{ textDecorationColor: color }}>
            {t}
          </span>
        ) : (
          <Fragment key={i}>{t}</Fragment>
        ),
      )}
    </>
  );
}
