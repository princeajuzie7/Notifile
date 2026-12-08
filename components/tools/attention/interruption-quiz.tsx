"use client";

import Link from "next/link";
import { Answer, Source, Table } from "@/components/seo";
import { useSearch } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Digest, Panel, ToolGrid, writeQuery } from "../ui";

/** Eight habits, each scored 0 (protected) to 3 (always reachable). The fix is what to change if that habit scores highest. */
const QUESTIONS = [
  {
    q: "How soon do you look when a notification arrives?",
    options: ["I usually don't", "Within the hour", "Within a few minutes", "Straight away"],
    fix: "Stop answering on arrival. Pick two or three set times a day to go through what came in.",
  },
  {
    q: "Where is your phone while you work?",
    options: ["Another room", "In a bag or drawer", "On the desk, face down", "On the desk, face up"],
    fix: "Put the phone out of sight while you work. Face down still pulls your eyes when it lights up.",
  },
  {
    q: "How many apps show red badge counts?",
    options: ["None", "One or two", "A handful", "Most of them"],
    fix: "Turn off badges for everything that isn't a person or a deadline. A red number is a small ask, every time you look.",
  },
  {
    q: "Do you use Focus or Do Not Disturb during work?",
    options: ["On a schedule", "When I remember", "Rarely", "Never"],
    fix: "Put a Focus on a schedule over your busiest hours, so you don't have to remember to turn it on.",
  },
  {
    q: "How many apps play a sound for notifications?",
    options: ["None", "Only calls and people", "Several", "Nearly all"],
    fix: "Keep sound for calls and the few people who need you now. Everything else can arrive silently.",
  },
  {
    q: "How often do you check apps with nothing new?",
    options: ["Rarely", "A few times a day", "Every hour or so", "Many times an hour"],
    fix: "Most checking is habit, not need. Move the apps you check most off your Dock and home screen.",
  },
  {
    q: "Are you in group chats that notify for every message?",
    options: ["None", "One", "A few", "Lots"],
    fix: "Mute busy group chats. Mentions and direct messages still get through in most apps.",
  },
  {
    q: "After an interruption, how long until you're back on task?",
    options: ["Straight away", "A few minutes", "Ten minutes or more", "I often don't get back"],
    fix: "Before you switch, write one line on where you were. It makes getting back much quicker.",
  },
] as const;

const TYPES = [
  { max: 20, name: "Protected focus", text: "Notifications mostly wait for you. Your setup already does the work." },
  { max: 40, name: "Batch checker", text: "You check in rounds rather than on every ping. A few small changes would finish the job." },
  { max: 60, name: "Steady responder", text: "You're reachable most of the day, and it shows in how often you switch." },
  { max: 80, name: "Quick responder", text: "Most notifications get your attention within minutes. Your day is cut into short pieces." },
  { max: 100, name: "Always on", text: "Almost everything reaches you the moment it's sent. Your attention belongs to whoever writes next." },
] as const;

export const typeFor = (score: number) => TYPES.find((t) => score <= t.max) ?? TYPES[TYPES.length - 1];

/** ?a=01230123, one digit per question, "-" for unanswered. */
function parse(raw: string | null) {
  return QUESTIONS.map((_, i) => {
    const c = raw?.[i];
    const n = c === undefined ? NaN : Number(c);
    return Number.isInteger(n) && n >= 0 && n <= 3 ? n : null;
  });
}

export function InterruptionQuiz() {
  const q = new URLSearchParams(useSearch());
  const answers = parse(q.get("a"));
  const answered = answers.filter((a) => a !== null).length;
  const done = answered === QUESTIONS.length;
  const total = answers.reduce<number>((s, a) => s + (a ?? 0), 0);
  const score = Math.round((total / (QUESTIONS.length * 3)) * 100);
  const type = typeFor(score);
  // The habit that costs most: the highest answer (first one wins a tie).
  const worst = answers.reduce<number>((best, a, i) => ((a ?? -1) > (answers[best] ?? -1) ? i : best), 0);

  const choose = (i: number, v: number) => {
    const next = answers.map((a, j) => (j === i ? v : a));
    writeQuery({ a: next.map((a) => (a === null ? "-" : String(a))).join("") });
  };

  return (
    <ToolGrid
      side={
        done ? (
          <Digest
            file="interruption-score.png"
            data={{
              label: "My interruption score",
              headline: String(score),
              rest: `· ${type.name}`,
              rows: [
                ["Out of", "100, higher is more interrupted"],
                ["Fix first", shortFix(worst)],
                ["Questions answered", `${answered} of ${QUESTIONS.length}`],
              ],
              tag: { text: score > 60 ? "Worth fixing" : score > 40 ? "Room to improve" : "Well protected", ember: score > 60 },
              note: "Notifile interruption quiz",
            }}
          />
        ) : (
          <div className="rounded-[22px] bg-raised p-6">
            <p className="text-[12px] font-medium text-ink-muted">Your interruption score</p>
            <p className="mt-4 font-display text-[40px] leading-none font-bold tracking-[-0.04em] text-ink-faint tabular">
              {answered}
              <span className="text-[22px]"> / {QUESTIONS.length}</span>
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">Answer all eight questions to see your score, your type, and the one habit to change first.</p>
            <div className="mt-5 flex h-1.5 overflow-hidden rounded-full bg-well">
              <span className="bg-ink transition-[width] duration-300" style={{ width: `${(answered / QUESTIONS.length) * 100}%` }} />
            </div>
          </div>
        )
      }
    >
      <Panel title="Eight questions" aside={answered > 0 && <button type="button" onClick={() => writeQuery({})} className="text-[12.5px] text-ink-muted hover:text-ink">Start again</button>}>
        <ol className="divide-y divide-line">
          {QUESTIONS.map((item, i) => (
            <li key={item.q} className="py-5 first:pt-0 last:pb-0">
              <p className="flex gap-3 text-[15.5px] font-medium text-ink">
                <span className="w-5 shrink-0 pt-0.5 font-mono text-[11px] text-ink-faint tabular">{String(i + 1).padStart(2, "0")}</span>
                {item.q}
              </p>
              <div className="mt-3 grid gap-1.5 pl-8 sm:grid-cols-2" role="radiogroup" aria-label={item.q}>
                {item.options.map((o, v) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={answers[i] === v}
                    onClick={() => choose(i, v)}
                    className={cn(
                      "min-h-10 rounded-[12px] px-3.5 py-2 text-left text-[14px] transition-colors",
                      answers[i] === v ? "bg-ink font-medium text-surface" : "bg-surface text-ink-muted shadow-[0_0_0_1px_var(--line)] hover:text-ink",
                    )}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      {done && (
        <Panel title="Your result">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="font-display text-[56px] leading-none font-bold tracking-[-0.04em] text-ink tabular">{score}</p>
            <p className="font-display text-[26px] font-bold tracking-[-0.02em] text-ink-muted">{type.name}</p>
          </div>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-muted">{type.text}</p>
          {/* the scale, with your mark */}
          <div className="relative mt-6">
            <div className="flex h-2 gap-[3px]">
              {TYPES.map((t) => (
                <span key={t.name} className={cn("flex-1 rounded-full", t.name === type.name ? "bg-ink" : "bg-well")} />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-5 text-[11px] text-ink-faint">
              {TYPES.map((t) => (
                <span key={t.name} className={cn("leading-tight", t.name === type.name && "font-medium text-ink")}>
                  {t.name}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-7 rounded-[16px] bg-surface p-5">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ember-text">
              <span className="size-1.5 rounded-full bg-ember" /> Change this first
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink">{QUESTIONS[worst].fix}</p>
          </div>
        </Panel>
      )}
    </ToolGrid>
  );
}

function shortFix(i: number) {
  return ["Answer in set rounds", "Phone out of sight", "Turn off badges", "Schedule a Focus", "Fewer sounds", "Check less by habit", "Mute group chats", "Note where you were"][i];
}

export function InterruptionQuizGuide() {
  return (
    <>
      <Answer q="How interrupted am I?">
        Your interruption score adds up eight everyday habits, from how fast you look at a notification to whether your phone sits face up on the desk. Above 60 means
        most of your day is cut into short pieces; the single habit you scored highest on is the one worth changing first.
      </Answer>

      <h2>How the score works</h2>
      <p>
        Each question has four answers, scored from 0 (the notification waits for you) to 3 (you&apos;re reachable the moment it arrives). The eight answers are added and
        scaled to 100. The questions cover the three things that decide how often you get pulled away: how much reaches you (badges, sounds, group chats), how you
        respond (how fast you look, how often you check with nothing new), and what protects you (Focus, where your phone is).
      </p>
      <p>It isn&apos;t a clinical test, and it doesn&apos;t measure you. It&apos;s a quick way to see which of your habits are doing the most damage.</p>

      <h2>The five types</h2>
      <Table
        head={["Score", "Type", "What it looks like"]}
        rows={[
          ["0 to 20", "Protected focus", "Notifications wait. You check on your terms."],
          ["21 to 40", "Batch checker", "You go through notifications in rounds."],
          ["41 to 60", "Steady responder", "Reachable most of the day."],
          ["61 to 80", "Quick responder", "Most things get a look within minutes."],
          ["81 to 100", "Always on", "Almost everything reaches you as it's sent."],
        ]}
      />

      <h2>Why it matters</h2>
      <p>
        A notification you glance at costs a few seconds. One you stop to deal with costs much more: in Gloria Mark&apos;s research at the University of California,
        Irvine, people took on average 23 minutes and 15 seconds to get back to the task they were interrupted from. Studies of phone use put the number of
        notifications people get at somewhere between about 60 and over 150 a day, so even a small share of real interruptions adds up to hours.
      </p>
      <Source>Gloria Mark, University of California, Irvine, on the time to resume an interrupted task.</Source>

      <h2>What to change, in order</h2>
      <ul>
        <li>
          <strong>Badges and sounds first.</strong> They&apos;re the cheapest fix: turn them off for every app that isn&apos;t a person or a deadline.
        </li>
        <li>
          <strong>Then a Focus schedule.</strong> A schedule over your busiest hours works every day without you remembering. The{" "}
          <Link href="/tools/focus-schedule-planner">Focus schedule planner</Link> finds the hours for you.
        </li>
        <li>
          <strong>Then the loud apps.</strong> A handful of apps usually send most of what you get. The <Link href="/tools/noisiest-apps-ranking">noisiest apps ranking</Link>{" "}
          shows which ones to quiet.
        </li>
        <li>
          <strong>Then your own habits.</strong> Checking in set rounds, and keeping the phone out of sight, take practice but change the most.
        </li>
      </ul>
      <p>
        Muting feels risky because you might miss something. <Link href="/">Notifile</Link> keeps every notification on your Mac and puts the few that matter at the top,
        so turning things down doesn&apos;t mean losing them.
      </p>
    </>
  );
}

export function InterruptionQuizPreview() {
  return (
    <div className="w-[230px]">
      <p className="text-[11px] text-ink-muted">My interruption score</p>
      <p className="mt-1 font-display text-[44px] leading-none font-bold tracking-[-0.04em] text-ink">
        68 <span className="text-[18px] text-ink-muted">Quick responder</span>
      </p>
      <div className="mt-3 flex h-2 gap-[3px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={cn("flex-1 rounded-full", i === 3 ? "bg-ink" : "bg-well")} />
        ))}
      </div>
      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ember-text">
        <span className="size-1.5 rounded-full bg-ember" /> Change first: turn off badges
      </p>
    </div>
  );
}
