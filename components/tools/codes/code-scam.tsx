"use client";

import Link from "next/link";
import { useState } from "react";
import { Answer, Table } from "@/components/seo";
import { findCode } from "@/lib/classifier";
import { useSearch } from "@/lib/stored";
import { Examples, Label, Panel, Segmented, Steps, TextArea, ToolGrid, Verdict, writeQuery } from "../ui";
import { hitsFor, MarkedPreview, type Hit } from "./marks";

type Ans = "yes" | "no" | "unsure";

const EXAMPLES = [
  { label: "Normal sign-in", value: "Your Chase sign-in code is 482915. Don't share it with anyone. Chase will never call you for this code." },
  { label: "\"Read it back\"", value: "Hi, this is the fraud team at your bank. We sent you a verification code to cancel a suspicious payment. Please read the 6-digit code back to us to stop it." },
  { label: "\"Reply with the code\"", value: "Your Facebook Marketplace buyer wants to verify you're real. Reply with the code we just texted you: G-118204" },
  { label: "Code + link", value: "Your Apple ID code is 739201. If this wasn't you, secure your account now at apple-id-verify.help" },
];

const BAD_RED = "var(--cat-urgent)";
const BAD_AMBER = "var(--cat-codes)";
const GOOD = "var(--cat-money)";

// Asking for the code back: "reply with the code", "read the code to us", "send me the code", "share the code".
const ASK = /\b(reply|respond|send|text|tell|read|give|share|forward|provide|confirm)\b[^.!?\n]{0,30}\b(code|otp|pin|passcode|digits)\b/i;
const NEGATED = /\b(don'?t|do not|never|not)\b[^.!?\n]{0,25}\b(share|give|send|tell|read|forward)\b/i;
const LINK = /\b((https?:\/\/)?(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|io|co|ly|me|info|xyz|top|click|help|support|app|link|site|online|live)(\/[^\s]*)?)\b/gi;
const URGENT = /\b(urgent(ly)?|immediately|right away|now or|within \d+ ?(minutes?|mins?|hours?)|suspended|locked|blocked|final (notice|warning)|act now|expires? (today|soon))\b/gi;
const PERSON = /\b(this is|i'?m|i am|we are|our team|fraud (team|department)|support (team|agent)|buyer|seller|agent|representative)\b/gi;

export function analyse(text: string, asked: Ans, requested: Ans) {
  const code = findCode(text);
  const hits: Hit[] = [];
  const reasons: { tone: "danger" | "warn" | "safe"; text: string }[] = [];

  const askMatch = text.match(ASK);
  const negated = !!askMatch && NEGATED.test(text.slice(Math.max(0, (askMatch.index ?? 0) - 30), (askMatch.index ?? 0) + askMatch[0].length));
  const asksBack = !!askMatch && !negated;
  if (asksBack) {
    hits.push(...hitsFor(text, ASK, BAD_RED, "Asks you to pass the code on"));
    reasons.push({ tone: "danger", text: "The message asks you to send, read out or reply with the code. Real services never do." });
  }
  if (asked === "yes") reasons.push({ tone: "danger", text: "Someone asked you for this code. Whoever has it can get into your account." });

  const links = text.match(LINK) ?? [];
  if (links.length) {
    hits.push(...hitsFor(text, LINK, BAD_AMBER, "A link"));
    reasons.push({ tone: "warn", text: `It contains a link (${links[0]}). Real code messages rarely need one. Go to the app or site yourself instead.` });
  }
  const urgent = text.match(URGENT) ?? [];
  if (urgent.length) {
    hits.push(...hitsFor(text, URGENT, BAD_AMBER, "Pressure to act fast"));
    reasons.push({ tone: "warn", text: `It pushes you to hurry (“${urgent[0]}”). Pressure is how scammers stop you from thinking.` });
  }
  if (PERSON.test(text) && code) {
    hits.push(...hitsFor(text, PERSON, BAD_AMBER, "A person, not a system"));
    reasons.push({ tone: "warn", text: "It's written as if a person is talking to you. Code messages are sent by systems, and people don't need your code." });
  }
  if (requested === "no" && code) reasons.push({ tone: "warn", text: "You didn't ask for this code. Someone may be trying to sign in with your password." });

  if (NEGATED.test(text) && !asksBack) {
    hits.push(...hitsFor(text, NEGATED, GOOD, "A real warning"));
    reasons.push({ tone: "safe", text: "It tells you not to share the code. That's what real code messages say." });
  }
  if (code) {
    const at = text.search(/(?:G-)?\d{3}[- ]?\d{3}|\d{4,8}/);
    if (at >= 0) hits.push({ start: at, end: at + (text.slice(at).match(/(?:G-)?\d{3}[- ]?\d{3}|\d{4,8}/)?.[0].length ?? 0), color: "var(--cat-codes)", title: "The code" });
  }

  const danger = reasons.some((r) => r.tone === "danger");
  const warn = reasons.some((r) => r.tone === "warn");
  const verdict = danger ? "danger" : warn ? "warn" : "safe";
  return { code, hits, reasons, verdict } as const;
}

export function CodeScamChecker() {
  const q = new URLSearchParams(useSearch());
  const pick = (k: string): Ans => (q.get(k) === "yes" || q.get(k) === "no" ? (q.get(k) as Ans) : "unsure");
  const asked = pick("asked");
  const requested = pick("requested");
  const set = (next: Record<string, Ans>) => writeQuery({ asked, requested, ...next });
  const [text, setText] = useState("");

  const r = analyse(text, asked, requested);
  const empty = !text.trim() && asked === "unsure" && requested === "unsure";

  return (
    <ToolGrid>
      <Panel title="The message">
        <Examples items={EXAMPLES} onPick={setText} active={text} />
        <div className="mt-4">
          <TextArea label="Message with the code" value={text} onChange={setText} placeholder="Paste the text with the code here. It stays in this browser." />
        </div>
        {text.trim() && (
          <div className="mt-4">
            <p className="mb-2 text-[12.5px] text-ink-muted">What we looked at</p>
            <MarkedPreview text={text} hits={r.hits} empty="" />
          </div>
        )}

        <div className="mt-8 grid gap-7 sm:grid-cols-2">
          <Label text="Did you just try to sign in or reset a password?">
            <Segmented
              label="Did you request the code"
              options={[
                { id: "yes", label: "Yes" },
                { id: "no", label: "No" },
                { id: "unsure", label: "Not sure" },
              ]}
              value={requested}
              onChange={(v) => set({ requested: v })}
            />
          </Label>
          <Label text="Has anyone asked you for this code?">
            <Segmented
              label="Has anyone asked for the code"
              options={[
                { id: "yes", label: "Yes" },
                { id: "no", label: "No" },
                { id: "unsure", label: "Not sure" },
              ]}
              value={asked}
              onChange={(v) => set({ asked: v })}
            />
          </Label>
        </div>
      </Panel>

      <Panel title="The verdict">
        {empty ? (
          <p className="text-[15px] text-ink-muted">Paste a message or answer the two questions above.</p>
        ) : (
          <>
            {r.verdict === "danger" && (
              <Verdict tone="danger" title="Don't share this code.">
                Anyone who asks for a code that was sent to you is trying to get into your account. Hang up or stop replying.
              </Verdict>
            )}
            {r.verdict === "warn" && (
              <Verdict tone="warn" title="Be careful with this one.">
                Nothing here proves it&apos;s a scam, but there are signs worth checking before you use the code.
              </Verdict>
            )}
            {r.verdict === "safe" && (
              <Verdict tone="safe" title="This looks like a normal code.">
                {r.code ? `The code is ${r.code}. Use it only on the screen where you asked for it, and never give it to anyone.` : "We didn't find a code or any warning signs."}
              </Verdict>
            )}
            {r.reasons.length > 0 && (
              <ul className="mt-6 space-y-2.5">
                {r.reasons.map((x) => (
                  <li key={x.text} className="flex gap-3 text-[14.5px] leading-relaxed text-ink">
                    <span
                      className="mt-[9px] size-2 shrink-0 rounded-full"
                      style={{ background: x.tone === "danger" ? BAD_RED : x.tone === "warn" ? BAD_AMBER : GOOD }}
                    />
                    {x.text}
                  </li>
                ))}
              </ul>
            )}
            {r.verdict !== "safe" && (
              <div className="mt-7 border-t border-line pt-6">
                <p className="mb-4 text-[15px] font-medium text-ink">What to do now</p>
                <Steps
                  items={[
                    "Don't send, read out or type the code anywhere someone else pointed you to.",
                    "If you didn't ask for it, change that account's password from the official app or website.",
                    "If you already shared it, sign in yourself, sign out other sessions, and contact the company through its official app.",
                    "Report the message: forward scam texts to 7726 (SPAM) in the US, and report fraud at reportfraud.ftc.gov.",
                  ]}
                />
              </div>
            )}
          </>
        )}
        <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">Checked in your browser with simple rules. Nothing you paste is sent anywhere or saved. A check like this can miss things, so trust the rule: never share a code.</p>
      </Panel>
    </ToolGrid>
  );
}

export function CodeScamGuide() {
  return (
    <>
      <Answer q="Is it safe to share a verification code?">
        No. A verification code is a one-time key to your account. Banks, Apple, Google, WhatsApp and delivery companies never ask you to read it out or send it back.
        Anyone who asks for it is trying to sign in as you.
      </Answer>

      <h2>How verification code scams work</h2>
      <p>
        The scammer already has, or is guessing, your password or phone number. They start a sign-in on the real website, which sends a code to you. Then they contact
        you, pretending to be your bank&apos;s fraud team, a buyer on a marketplace, a friend locked out of their account or a delivery company, and ask for the code. The
        moment you give it, they&apos;re in.
      </p>

      <h2>Signs a code message is part of a scam</h2>
      <Table
        head={["Sign", "Why it matters"]}
        rows={[
          ["Someone asks for the code", "Real services never need it from you. This is the scam."],
          ["You didn't try to sign in", "Someone else did, using your details."],
          ["A link to “secure your account”", "Links in texts lead to fake login pages that collect codes."],
          ["Pressure: “now”, “locked”, “within 10 minutes”", "Urgency stops you checking."],
          ["A person talking to you", "Codes come from systems. People don't need them."],
        ]}
      />

      <h2>The scripts scammers use</h2>
      <ul>
        <li>
          <strong>The fraud team.</strong> &ldquo;We&apos;ve stopped a suspicious payment. Read us the code we just sent to cancel it.&rdquo; The code doesn&apos;t cancel
          anything; it signs them in.
        </li>
        <li>
          <strong>The marketplace buyer.</strong> &ldquo;I want to make sure you&apos;re real. I&apos;ll send you a code, just tell me what it says.&rdquo; The code sets up a
          Google Voice number or an account in your name.
        </li>
        <li>
          <strong>The friend in trouble.</strong> &ldquo;I sent my code to your number by mistake, can you forward it?&rdquo; Their account is often already hacked, and the
          code is for yours.
        </li>
        <li>
          <strong>The delivery driver.</strong> &ldquo;Give me the code so I can release your parcel.&rdquo; Real delivery PINs are shown to the driver by you in person,
          never requested by text.
        </li>
      </ul>

      <h2>What a real code message looks like</h2>
      <p>
        Short, automatic and boring: the code, the service&apos;s name, often a line telling you not to share it, and usually no link. It arrives seconds after you
        asked for it on a screen you opened yourself.
      </p>

      <h2>Keep every code where you can check it</h2>
      <p>
        <Link href="/">Notifile</Link> files every code that reaches your Mac into a Codes category and keeps it after macOS clears it, so you can always see which codes
        arrived, when, and from whom. A code you never asked for stands out.
      </p>
    </>
  );
}

export function CodeScamPreview() {
  return (
    <div className="w-[240px]">
      <p className="text-[13px] leading-relaxed text-ink-muted">
        Please{" "}
        <span className="rounded-[4px] px-0.5 text-ink" style={{ background: "color-mix(in srgb, var(--cat-urgent) 24%, transparent)" }}>
          read the code back
        </span>{" "}
        to us{" "}
        <span className="rounded-[4px] px-0.5 text-ink" style={{ background: "color-mix(in srgb, var(--cat-codes) 24%, transparent)" }}>
          immediately
        </span>
        .
      </p>
      <p className="mt-4 flex items-center gap-2 font-display text-[22px] font-bold tracking-[-0.02em] text-ink">
        <span className="size-2.5 rounded-full bg-cat-urgent" /> Don&apos;t share it.
      </p>
    </div>
  );
}
