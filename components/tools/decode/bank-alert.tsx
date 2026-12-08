"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Answer, Table } from "@/components/seo";
import { Examples, Panel, TextArea, ToolGrid, Verdict } from "../ui";
import { Marked, Row } from "./shared";

const SAMPLES = [
  { label: "Bank of America", value: "Bank of America: Debit card purchase of $84.20 at WHOLE FOODS MARKET on card ending in 4411, 12/04." },
  { label: "Chase", value: "Chase: You made a $1,250.00 transaction with AMAZON MKTPL on your credit card ending 9032 on Dec 4, 2026." },
  { label: "Wells Fargo", value: "Wells Fargo: Direct deposit of $3,412.66 received from ACME PAYROLL to your checking account x2201." },
  { label: "Capital One", value: "Capital One: A refund of $59.99 from TARGET was credited to your Venture card ending 7718." },
  { label: "Amex", value: "American Express: A charge of $312.40 at DELTA AIR LINES was made on your Card ending 1005." },
  { label: "A fake one", value: "BofA ALERT: Unusual activity on your account. Your card is locked. Verify now at bofa-secure-help.com or call 1-888-555-0142 immediately." },
];

const BANKS = [
  ["Bank of America", /\b(bank of america|bofa|boa)\b/i],
  ["Chase", /\bchase\b/i],
  ["Wells Fargo", /\bwells fargo\b/i],
  ["Citi", /\bciti(bank)?\b/i],
  ["Capital One", /\bcapital one\b/i],
  ["American Express", /\b(american express|amex)\b/i],
  ["Discover", /\bdiscover\b/i],
  ["US Bank", /\bu\.?s\.? bank\b/i],
  ["PNC", /\bpnc\b/i],
  ["Truist", /\btruist\b/i],
  ["TD Bank", /\btd bank\b/i],
  ["Ally", /\bally\b/i],
  ["PayPal", /\bpaypal\b/i],
  ["Venmo", /\bvenmo\b/i],
  ["Cash App", /\bcash app\b/i],
  ["Revolut", /\brevolut\b/i],
  ["Monzo", /\bmonzo\b/i],
] as const;

const CURRENCY: Record<string, string> = { $: "USD", "€": "EUR", "£": "GBP", "¥": "JPY", usd: "USD", eur: "EUR", gbp: "GBP", cad: "CAD", aud: "AUD", jpy: "JPY" };
const MONTHS = "jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec";

export type Decoded = {
  amount?: { raw: string; value: number; currency: string };
  direction?: { kind: "Money out" | "Money in" | "Refund"; word: string };
  merchant?: string;
  card?: { raw: string; last4: string };
  date?: string;
  bank?: string;
  flags: { text: string; raw?: string }[];
};

export function decodeAlert(text: string): Decoded {
  const t = text.replace(/\s+/g, " ").trim();
  const lower = t.toLowerCase();
  const out: Decoded = { flags: [] };

  const am =
    t.match(/([$€£¥])\s?(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/) ??
    t.match(/\b(USD|EUR|GBP|CAD|AUD|JPY)\s?(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/i);
  if (am) out.amount = { raw: am[0], value: Number(am[2].replace(/,/g, "")), currency: CURRENCY[am[1].toLowerCase()] ?? CURRENCY[am[1]] ?? am[1].toUpperCase() };

  // "Credit card purchase" is a purchase, not money in, so the card type is taken out before looking for direction words.
  const plain = lower.replace(/credit card|debit card|credit union/g, " ");
  const dir = (words: string[], kind: NonNullable<Decoded["direction"]>["kind"]) => {
    const w = words.find((x) => new RegExp(`\\b${x}\\b`).test(plain));
    return w ? { kind, word: w } : undefined;
  };
  out.direction =
    dir(["refund", "refunded", "reversal", "reversed", "returned"], "Refund") ??
    dir(["direct deposit", "deposit", "deposited", "credited", "received", "incoming", "sent you", "credit of", "paid you"], "Money in") ??
    dir(["purchase", "debit", "debited", "charged", "charge", "spent", "withdrawal", "withdrawn", "transaction", "payment", "paid", "transfer", "sent"], "Money out");
  // Card-type words still count when nothing else says which way the money went.
  if (!out.direction && /debit card/.test(lower)) out.direction = { kind: "Money out", word: "debit card" };

  const m =
    t.match(/\b(?:at|with|to|from)\s+([A-Z0-9][A-Z0-9&'.*\- ]{2,40}?)(?=\s+(?:on|was|for|to|with|using|from|at)\b|[.,;]|$)/) ??
    t.match(/\b(?:at|with|to|from)\s+([A-Za-z0-9][\w&'.*\- ]{2,30}?)(?=\s+(?:on|was|for|to|with|using|from)\b|[.,;]|$)/);
  if (m && !/^(your|the|a|an|card|account|checking|savings)\b/i.test(m[1])) out.merchant = m[1].trim();

  const c = t.match(/(?:ending(?: in| with)?|card\s*#|acct\s*#?|account\s*#?|[x*•…]{1,4})\s?(\d{4})\b/i);
  if (c) out.card = { raw: c[0], last4: c[1] };

  const d = t.match(new RegExp(`\\b(?:${MONTHS})[a-z]*\\.? \\d{1,2}(?:, \\d{4})?\\b`, "i")) ?? t.match(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/);
  if (d) out.date = d[0];

  out.bank = BANKS.find(([, re]) => re.test(t))?.[0];

  // Scam signs: a link, pressure, or a request for something a bank never asks for by text.
  const link = t.match(/\b(?:https?:\/\/\S+|www\.\S+|[a-z0-9-]+\.(?:com|net|org|co|info|xyz|top|io|link|app|me|us)(?:\/\S*)?)\b/i);
  const urgent = ["unusual activity", "suspicious", "locked", "suspended", "frozen", "verify", "confirm your", "immediately", "within 24", "act now", "final notice", "restricted"].filter((w) => lower.includes(w));
  const asks = ["password", "pin", "verification code", "one-time code", "ssn", "social security", "login details", "card number"].filter((w) => new RegExp(`\\b${w}\\b`).test(lower));
  const phone = t.match(/\b(?:1[-. ]?)?\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b/);
  if (link) out.flags.push({ text: "It has a link. Real bank alerts rarely ask you to tap through; open your bank's app instead.", raw: link[0] });
  if (urgent.length) out.flags.push({ text: `It pushes you to act fast (“${urgent[0]}”).`, raw: urgent[0] });
  if (asks.length) out.flags.push({ text: `It mentions your ${asks[0]}. Your bank will never ask for it by text.`, raw: asks[0] });
  if (phone && (urgent.length || link)) out.flags.push({ text: "It gives a number to call. Call the one on the back of your card instead.", raw: phone[0] });
  return out;
}

const money = (a: NonNullable<Decoded["amount"]>) => {
  try {
    return a.value.toLocaleString("en-US", { style: "currency", currency: a.currency });
  } catch {
    return `${a.currency} ${a.value.toFixed(2)}`;
  }
};

export function BankAlertDecoder() {
  const [text, setText] = useState(SAMPLES[0].value);
  const d = useMemo(() => decodeAlert(text), [text]);
  const marks = [d.amount?.raw, d.direction?.word, d.merchant, d.card?.raw, d.date, ...d.flags.map((f) => f.raw)].filter(Boolean) as string[];
  const risky = d.flags.length >= 2 || d.flags.some((f) => /never ask/.test(f.text));
  const sign = d.direction?.kind === "Money out" ? "−" : d.direction ? "+" : "";
  const color = d.direction?.kind === "Money out" ? "var(--ink)" : "var(--cat-money)";

  return (
    <ToolGrid>
      <Panel title="Paste a bank or card alert">
        <TextArea label="Bank alert" rows={3} value={text} onChange={setText} placeholder="Debit card purchase of $84.20 at WHOLE FOODS MARKET…" />
        <div className="mt-4">
          <Examples items={SAMPLES} active={text} onPick={setText} />
        </div>

        {text.trim() && (
          <>
            <p className="mt-8 border-t border-line pt-6 text-[15.5px] leading-relaxed text-ink-muted">
              <Marked text={text} marks={marks} color={risky ? "var(--cat-urgent)" : "var(--cat-money)"} />
            </p>

            {/* the statement line */}
            <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 rounded-[16px] bg-surface px-5 py-4 shadow-[0_0_0_1px_var(--line)]">
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-[0.12em] text-ink-faint uppercase">{[d.date, d.bank].filter(Boolean).join(" · ") || "Statement line"}</p>
                <p className="mt-1 truncate text-[17px] font-semibold text-ink">{d.merchant ?? "Merchant not named"}</p>
                <p className="text-[13px] text-ink-muted">{[d.direction?.kind, d.card && `card ·· ${d.card.last4}`].filter(Boolean).join(" · ") || "Direction not stated"}</p>
              </div>
              <p className="font-display text-[34px] leading-none font-bold tracking-[-0.03em] tabular" style={{ color: d.amount ? color : "var(--ink-faint)" }}>
                {d.amount ? `${sign}${money(d.amount)}` : "No amount"}
              </p>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <div>
                <Row k="Amount">{d.amount ? `${money(d.amount)} (${d.amount.currency})` : "Not found"}</Row>
                <Row k="Direction">{d.direction ? `${d.direction.kind}, from “${d.direction.word}”` : "Not stated"}</Row>
                <Row k="Merchant or sender">{d.merchant ?? "Not named"}</Row>
                <Row k="Card or account">{d.card ? `Ending ${d.card.last4}` : "Not named"}</Row>
                <Row k="Date">{d.date ?? "Not in the text"}</Row>
                <Row k="Bank">{d.bank ?? "Not named"}</Row>
              </div>
              <div>
                {risky ? (
                  <Verdict tone="danger" title="This looks like a scam.">
                    <ul className="mt-2 space-y-1.5">
                      {d.flags.map((f) => (
                        <li key={f.text}>{f.text}</li>
                      ))}
                    </ul>
                    <p className="mt-3">
                      Don&apos;t tap the link or call the number. Check the paste in the{" "}
                      <Link href="/tools/scam-text-checker" className="text-ink underline decoration-line-strong underline-offset-4">
                        scam text checker
                      </Link>
                      , and open your bank&apos;s own app.
                    </p>
                  </Verdict>
                ) : d.flags.length ? (
                  <Verdict tone="warn" title="Probably fine, one thing to check.">
                    {d.flags[0].text}
                  </Verdict>
                ) : (
                  <Verdict tone="safe" title="Reads like a normal alert.">
                    No link, no pressure, and it doesn&apos;t ask for anything. If you don&apos;t recognise the charge, check it in your bank&apos;s app, not by replying.
                  </Verdict>
                )}
              </div>
            </div>
          </>
        )}
        <p className="mt-6 text-[12.5px] text-ink-muted">Runs in your browser. What you paste is never sent anywhere or saved in the link.</p>
      </Panel>
    </ToolGrid>
  );
}

export function BankAlertGuide() {
  return (
    <>
      <Answer q="How do I read a bank alert?">
        Every card alert says the same four things: how much, which way the money went, who it went to, and which card. The amount comes with a currency sign, the
        direction from a word like purchase, deposit or refund, the merchant after &ldquo;at&rdquo;, and the card from &ldquo;ending in&rdquo; and four digits.
      </Answer>

      <h2>What each part of an alert means</h2>
      <Table
        head={["You see", "It means", "Example"]}
        rows={[
          ["Purchase, charge, debit, spent", "Money out", "Purchase of $84.20"],
          ["Deposit, credited, received", "Money in", "Direct deposit of $3,412.66"],
          ["Refund, reversal, returned", "Money back", "Refund of $59.99"],
          ["Ending in 4411, x4411, ••4411", "The card or account", "Card ending in 4411"],
          ["Pending", "Authorised, not settled yet", "Can still change or drop off"],
        ]}
      />
      <p>
        &ldquo;Credit card purchase&rdquo; is still money out: credit there is the card type, not the direction. A pending charge from a hotel or a fuel pump is
        often larger than the final one and settles a few days later.
      </p>

      <h2>How to spot a fake bank alert</h2>
      <ul>
        <li>It has a link. Banks send alerts to tell you something, not to make you sign in from a text.</li>
        <li>It pushes you to act now: account locked, unusual activity, verify immediately.</li>
        <li>It asks for a code, PIN or password. Your bank will never ask for these by text or call.</li>
        <li>It gives a number to call. Use the number on the back of your card instead.</li>
      </ul>
      <p>
        If an alert has two or more of these, treat it as a scam. Our <Link href="/tools/scam-text-checker">scam text checker</Link> looks for more signs.
      </p>

      <h2>What to do about a charge you don&apos;t recognise</h2>
      <ol>
        <li>Check the merchant name first. Card statements often use a parent company or a payment processor, so a coffee shop can show up under a different name.</li>
        <li>Look for a matching pending charge, a free trial that turned into a subscription, or a purchase someone on the account made.</li>
        <li>If it&apos;s still unknown, lock the card in your bank&apos;s app and call the number on the back of the card. Don&apos;t use a number from the alert.</li>
        <li>Report it as unauthorised. In the US, reporting quickly limits how much of a fraudulent charge you can be held responsible for.</li>
      </ol>

      <h2>Keep every alert, not just the last few</h2>
      <p>
        Bank alerts are the notifications you most often need later, to match a charge or dispute one, and macOS only keeps a few days of them.{" "}
        <Link href="/">Notifile</Link> keeps every one on your Mac, files them under Money and lets you search &ldquo;Whole Foods&rdquo; or &ldquo;$84&rdquo; months
        later.
      </p>
    </>
  );
}

export function BankAlertPreview() {
  return (
    <div className="w-[240px] rounded-[14px] bg-surface px-4 py-3 shadow-[0_0_0_1px_var(--line)]">
      <p className="font-mono text-[10px] tracking-[0.12em] text-ink-faint">12/04 · BANK OF AMERICA</p>
      <div className="mt-1 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-ink">WHOLE FOODS MARKET</p>
          <p className="text-[11.5px] text-ink-muted">Money out · card ·· 4411</p>
        </div>
        <p className="font-display text-[22px] font-bold tracking-[-0.03em] text-ink tabular">−$84.20</p>
      </div>
    </div>
  );
}
