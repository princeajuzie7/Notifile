"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Answer, Table } from "@/components/seo";
import { findCode } from "@/lib/classifier";
import { Examples, Panel, TextArea, ToolGrid } from "../ui";
import { Marked } from "./marks";

const EXAMPLES = [
  { label: "One message", value: "Your Chase sign-in code is 482915. Don't share it with anyone." },
  {
    label: "Several at once",
    value:
      "G-118204 is your Google verification code.\n\nYour Uber code: 7392. Never share this code.\n\nWhatsApp code 315-604. Don't share this code with others.\n\nYour order of $48.20 has shipped.",
  },
  { label: "Not a code", value: "Meeting moved to 2026 planning room 4. Call me at 4pm." },
];

const WORD = /\b(code|otp|verification|verify|passcode|pin|2fa|one-time|one time|log ?in|sign[- ]in|security)\b/i;
const DIGITS = /(?<![\d$€£₦])(?<!\d[.,])(?:G-)?(\d{3}[- ]?\d{3}|\d{4,8})(?!\d|[.,]\d|%)/;

/** One message per paragraph, or per line when there are no blank lines. */
function split(text: string) {
  const parts = text.includes("\n\n") ? text.split(/\n\s*\n/) : text.split("\n");
  return parts.map((s) => s.trim()).filter(Boolean);
}

export function CodeExtractor() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const messages = split(text).map((m) => {
    const code = findCode(m);
    const word = m.match(WORD);
    const digits = m.match(DIGITS);
    const hits = [];
    if (code && word) hits.push({ start: word.index!, end: word.index! + word[0].length, color: "var(--cat-people)", title: "The code word" });
    if (code && digits) hits.push({ start: digits.index!, end: digits.index! + digits[0].length, color: "var(--cat-codes)", title: "The code" });
    return { m, code, word: word?.[0], hits };
  });
  const found = messages.filter((x) => x.code);

  const copy = (c: string) => {
    navigator.clipboard?.writeText(c.replace(/\s/g, ""));
    setCopied(c);
    setTimeout(() => setCopied(null), 1400);
  };

  return (
    <ToolGrid>
      <Panel title="Paste messages">
        <Examples items={EXAMPLES} onPick={setText} active={text} />
        <div className="mt-4">
          <TextArea
            label="Messages"
            rows={6}
            value={text}
            onChange={setText}
            placeholder={"Paste one or more texts or emails. Put a blank line between messages.\nNothing leaves this browser."}
          />
        </div>
      </Panel>

      <Panel title={text.trim() ? `${found.length} ${found.length === 1 ? "code" : "codes"} found` : "Codes"}>
        {!text.trim() ? (
          <p className="text-[15px] text-ink-muted">Codes appear here, spaced in threes and ready to copy.</p>
        ) : (
          <ul className="divide-y divide-line">
            {messages.map((x, i) => (
              <li key={i} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] leading-relaxed text-ink-muted">
                    <Marked text={x.m} hits={x.hits} />
                  </p>
                  <p className="mt-1.5 text-[12.5px] text-ink-faint">
                    {x.code ? `A code because “${x.word}” is right there with it.` : "No code: no code word next to the number, or it looks like a year, price or time."}
                  </p>
                </div>
                {x.code && (
                  <button
                    type="button"
                    onClick={() => copy(x.code!)}
                    aria-label={`Copy code ${x.code}`}
                    className="inline-flex h-11 shrink-0 items-center gap-3 self-start rounded-[12px] bg-surface px-4 font-mono text-[20px] font-semibold tracking-[2px] text-ink tabular shadow-[0_0_0_1px_var(--line)] sm:self-center"
                  >
                    {x.code}
                    {copied === x.code ? <Check className="size-4 text-ember-text" /> : <Copy className="size-4 text-ink-muted" />}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">Uses the same rules as Notifile&apos;s Codes category. Runs in your browser; nothing is sent or saved.</p>
      </Panel>
    </ToolGrid>
  );
}

export function CodeExtractorGuide() {
  return (
    <>
      <Answer q="How do I find the verification code in a message?">
        Look for a 4 to 8 digit number next to a word like code, PIN or verify. Most services use 6 digits, sometimes with a prefix like G- or a dash in the middle.
        Paste the message above and the code is pulled out, spaced in threes and ready to copy.
      </Answer>

      <h2>How a code is told apart from other numbers</h2>
      <p>A number only counts as a code when a code word sits in the same message. Then a few things rule it out:</p>
      <Table
        head={["Looks like", "Treated as"]}
        rows={[
          ["482915 next to “code”", "A code: 482 915"],
          ["G-118204 is your Google verification code", "A code: 118 204"],
          ["315-604, WhatsApp code", "A code: 315 604"],
          ["$4829 or 48.20", "A price, not a code"],
          ["2026 or 4pm", "A year or a time, not a code"],
        ]}
      />

      <h2>The formats services use</h2>
      <p>
        Most codes are six digits, but the shape varies. Google prefixes them with G-, WhatsApp splits them with a dash, some banks use eight digits, and older
        services still send four. A few, like Microsoft and Apple, add a domain line at the end of the text (for example &ldquo;@apple.com #482915&rdquo;) so your
        iPhone can fill the code in automatically only on the right website. The extractor accepts all of these and gives you the plain digits.
      </p>

      <h2>When a number isn&apos;t pulled out</h2>
      <p>
        If a message has no code word, the extractor leaves its numbers alone on purpose. Order numbers, tracking numbers, phone numbers and prices are full of digits
        and look like codes at a glance. Requiring a word like code, PIN, verify or sign-in in the same message is what stops a $48.20 receipt or a 2026 meeting from
        being treated as a code. If a real code is missed, check whether the message says what it&apos;s for; codes sent with no explanation are worth a second look.
      </p>

      <h2>Why codes are spaced in threes</h2>
      <p>Six digits read as two groups of three are easier to hold in your head and type correctly, which is why Apple and Google show them that way too.</p>

      <h2>Stop hunting for codes</h2>
      <p>
        On a Mac, codes arrive as notifications and vanish when you clear them. <Link href="/">Notifile</Link> keeps every one in its Codes category and puts the
        latest code in the menu bar, one click to copy.
      </p>
    </>
  );
}

export function CodeExtractorPreview() {
  return (
    <div className="w-[230px]">
      <p className="text-[12.5px] leading-relaxed text-ink-muted">
        Your sign-in{" "}
        <span className="rounded-[4px] px-0.5 text-ink" style={{ background: "color-mix(in srgb, var(--cat-people) 24%, transparent)" }}>
          code
        </span>{" "}
        is{" "}
        <span className="rounded-[4px] px-0.5 text-ink" style={{ background: "color-mix(in srgb, var(--cat-codes) 24%, transparent)" }}>
          482915
        </span>
      </p>
      <p className="mt-3 inline-flex items-center gap-3 rounded-[10px] bg-surface px-3 py-1.5 font-mono text-[22px] font-semibold tracking-[2px] text-ink shadow-[0_0_0_1px_var(--line)]">
        482 915 <Copy className="size-4 text-ink-muted" />
      </p>
    </div>
  );
}
