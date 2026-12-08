"use client";

import Link from "next/link";
import { useState } from "react";
import { Answer, Table } from "@/components/seo";
import { Examples, Figures, Label, Panel, Steps, TextArea, ToolGrid, Verdict, field } from "../ui";
import { hitsFor, MarkedPreview, type Hit } from "./marks";

const RED = "var(--cat-urgent)";
const AMBER = "var(--cat-codes)";

/** The signals, each with a weight. Higher means more typical of scams. */
const SIGNALS: { id: string; label: string; why: string; re: RegExp; weight: number; color: string }[] = [
  {
    id: "short",
    label: "A shortened or disguised link",
    why: "Short links and look-alike domains hide where you'll really end up.",
    re: /\b(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|is\.gd|rb\.gy|shorturl\.at|ow\.ly|tiny\.cc)\/\S*|\b[a-z0-9-]+\.(top|xyz|click|info|live|online|help|support|icu|cfd|vip|shop)\b\S*/gi,
    weight: 30,
    color: RED,
  },
  {
    id: "link",
    label: "A link",
    why: "Most scam texts want you to tap a link. Go to the company's app or site yourself instead.",
    re: /\b(https?:\/\/\S+|www\.\S+|[a-z0-9-]+\.(com|net|org|co|io|me|us)\/\S*)/gi,
    weight: 15,
    color: AMBER,
  },
  {
    id: "urgent",
    label: "Pressure to act fast",
    why: "Deadlines and threats stop you from checking.",
    re: /\b(urgent(ly)?|immediately|right away|act now|final (notice|warning|attempt)|within \d+ ?(hours?|hrs?|minutes?|mins?|days?)|today only|expires? (today|soon|in)|suspended|will be (closed|suspended|locked|deleted)|last chance)\b/gi,
    weight: 20,
    color: AMBER,
  },
  {
    id: "delivery",
    label: "A parcel that can't be delivered",
    why: "Fake USPS, UPS, FedEx and DHL texts ask for a small fee or your address.",
    re: /\b(package|parcel|shipment|delivery)\b[^.!?\n]{0,60}\b(on hold|held|unable|failed|could not|couldn'?t|pending|incomplete|missed|update (your )?address|redelivery|fee)\b/gi,
    weight: 25,
    color: RED,
  },
  {
    id: "toll",
    label: "An unpaid toll or fine",
    why: "Unpaid toll texts are a common scam. Real toll agencies send bills you can check on their own site.",
    re: /\b(unpaid|outstanding|overdue)\b[^.!?\n]{0,40}\b(toll|tolls|fine|ticket|balance|invoice)\b|\b(e-?zpass|sunpass|fastrak|toll services?)\b/gi,
    weight: 25,
    color: RED,
  },
  {
    id: "account",
    label: "“Verify” or “unlock” your account",
    why: "A login page reached from a text is the classic way to steal passwords and codes.",
    re: /\b(verify|confirm|update|validate|unlock|reactivate|restore)\b[^.!?\n]{0,25}\b(account|identity|details|information|payment|card|apple id|password)\b|\bunusual (sign-?in|activity|login)\b|\bsuspicious (activity|transaction|charge)\b/gi,
    weight: 25,
    color: RED,
  },
  {
    id: "prize",
    label: "A prize, refund or free gift",
    why: "Money you weren't expecting is bait.",
    re: /\b(you('ve| have)? won|winner|congratulations|claim (your|now)|free gift|gift ?card|reward|refund (of|is)|rebate|cash prize|selected)\b/gi,
    weight: 20,
    color: AMBER,
  },
  {
    id: "money",
    label: "A request for money, gift cards or crypto",
    why: "Gift cards, crypto and wire transfers can't be reversed, which is why scammers ask for them.",
    re: /\b(gift ?cards?|bitcoin|btc|crypto|usdt|wallet address|wire (transfer|money)|zelle|cash ?app|venmo me|send (me )?money|western union)\b/gi,
    weight: 30,
    color: RED,
  },
  {
    id: "code",
    label: "A request for a code",
    why: "Nobody legitimate asks for a code that was sent to you.",
    re: /\b(reply|respond|send|text|tell|read|give|share|forward)\b[^.!?\n]{0,30}\b(code|otp|pin|passcode)\b/gi,
    weight: 35,
    color: RED,
  },
  {
    id: "wrong",
    label: "A “wrong number” opener",
    why: "Friendly messages to strangers are how long romance and investment scams start.",
    re: /\b(is this|hi,? is that|hello,? are you)\b[^?\n]{0,30}\?|\bsorry,? wrong (number|person)\b|\bgot your number\b/gi,
    weight: 15,
    color: AMBER,
  },
];

const EXAMPLES = [
  { label: "Parcel on hold", value: "USPS: Your package is on hold due to an incomplete address. Update your address within 12 hours: usps-redelivery.top/track" },
  { label: "Unpaid toll", value: "E-ZPass: You have an unpaid toll balance of $4.15. Pay now to avoid a $50 late fee: ezpass-pay.click" },
  { label: "Bank alert", value: "Chase: Suspicious activity on your account. Verify your identity immediately at bit.ly/3xChase or your card will be suspended." },
  { label: "Wrong number", value: "Hi, is this David? We met at the conference last week. Sorry if wrong number!" },
  { label: "Real message", value: "Your Amazon order of Kindle Paperwhite has shipped. Track it in the Amazon app." },
];

function check(text: string, sender: string) {
  const hits: Hit[] = [];
  const found = SIGNALS.filter((s) => {
    const h = hitsFor(text, s.re, s.color, s.label);
    hits.push(...h);
    return h.length > 0;
  });
  // The link signal is covered by the disguised-link one when both match the same thing.
  const list = found.filter((s) => !(s.id === "link" && found.some((f) => f.id === "short")));

  const extra: { label: string; why: string; weight: number }[] = [];
  const s = sender.trim();
  if (s) {
    if (/@/.test(s)) extra.push({ label: "A text sent from an email address", why: "Texts that come from an email address are a common way to dodge spam filters.", weight: 20 });
    else if (/^\+\d/.test(s.replace(/\s/g, "")) && !/^\+1/.test(s.replace(/\s/g, "")))
      extra.push({ label: "An international number", why: "A US bank, store or agency wouldn't text you from a number abroad.", weight: 15 });
    else if (/^\+?1?[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}$/.test(s) && /(bank|usps|ups|fedex|dhl|toll|irs|apple|amazon|paypal|chase)/i.test(text))
      extra.push({ label: "A company writing from a personal-looking number", why: "Companies usually text from short codes (5 or 6 digits), not ordinary 10-digit numbers.", weight: 10 });
  }

  const score = Math.min(100, list.reduce((a, x) => a + x.weight, 0) + extra.reduce((a, x) => a + x.weight, 0));
  return { hits, list, extra, score };
}

export function ScamTextChecker() {
  const [text, setText] = useState("");
  const [sender, setSender] = useState("");
  const r = check(text, sender);
  const level = r.score >= 50 ? "high" : r.score >= 20 ? "some" : "low";
  const signals = [...r.list.map((x) => ({ label: x.label, why: x.why, color: x.color })), ...r.extra.map((x) => ({ label: x.label, why: x.why, color: AMBER }))];

  return (
    <ToolGrid>
      <Panel title="The text">
        <Examples items={EXAMPLES} onPick={setText} active={text} />
        <div className="mt-4">
          <TextArea label="Text or notification" value={text} onChange={setText} placeholder="Paste the text or notification. It stays in this browser." />
        </div>
        <div className="mt-5 max-w-sm">
          <Label text="Who it came from (optional)" hint="A phone number, short code or email address.">
            <input className={field} value={sender} onChange={(e) => setSender(e.target.value)} placeholder="e.g. +44 7700 900123" aria-label="Sender" />
          </Label>
        </div>
        {text.trim() && (
          <div className="mt-6">
            <p className="mb-2 text-[12.5px] text-ink-muted">Signals marked in the text</p>
            <MarkedPreview text={text} hits={r.hits} empty="" />
          </div>
        )}
      </Panel>

      <Panel title="How it looks">
        {!text.trim() ? (
          <p className="text-[15px] text-ink-muted">Paste a text above to check it.</p>
        ) : (
          <>
            {level === "high" && (
              <Verdict tone="danger" title="This has the marks of a scam.">
                Don&apos;t tap the link or reply. If it claims to be a company you use, open that company&apos;s app or type its website yourself.
              </Verdict>
            )}
            {level === "some" && (
              <Verdict tone="warn" title="A few warning signs.">
                It may be real, but check it through the company&apos;s own app or website before you do anything it asks.
              </Verdict>
            )}
            {level === "low" && (
              <Verdict tone="safe" title="No common scam signs found.">
                That doesn&apos;t make it safe. Scams change all the time, so still be careful with links and requests for money or codes.
              </Verdict>
            )}

            <div className="mt-6">
              <Figures
                items={[
                  { label: "Warning signs", value: signals.length },
                  { label: "Risk", value: level === "high" ? "High" : level === "some" ? "Medium" : "Low", ember: level === "high" },
                ]}
              />
            </div>

            {signals.length > 0 && (
              <ul className="mt-6 space-y-3">
                {signals.map((x) => (
                  <li key={x.label} className="flex gap-3">
                    <span className="mt-[8px] size-2 shrink-0 rounded-full" style={{ background: x.color }} />
                    <span>
                      <span className="block text-[14.5px] font-medium text-ink">{x.label}</span>
                      <span className="block text-[13.5px] leading-relaxed text-ink-muted">{x.why}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {level !== "low" && (
              <div className="mt-7 border-t border-line pt-6">
                <p className="mb-4 text-[15px] font-medium text-ink">What to do</p>
                <Steps
                  items={[
                    "Don't tap any link and don't reply, not even STOP.",
                    "Check with the company through its official app or a website you type yourself.",
                    "Forward the text to 7726 (SPAM), which reports it to US carriers.",
                    "Report fraud to the FTC at reportfraud.ftc.gov, then delete the message.",
                  ]}
                />
              </div>
            )}
          </>
        )}
        <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">
          A rule-based check that runs in your browser, not a guarantee. Nothing you paste is sent anywhere or saved.
        </p>
      </Panel>
    </ToolGrid>
  );
}

export function ScamTextGuide() {
  return (
    <>
      <Answer q="How can I tell if a text message is a scam?">
        A scam text usually wants you to tap a link, pay a small fee, verify an account or send a code, and it pushes you to do it quickly. If a text asks for any of
        those, don&apos;t use the link: open the company&apos;s own app or type its website yourself.
      </Answer>

      <h2>The most common scam texts</h2>
      <Table
        head={["Scam", "What it says"]}
        rows={[
          ["Parcel on hold", "Your package can't be delivered, pay a fee or update your address"],
          ["Unpaid toll", "You owe a small toll, pay now to avoid a fine"],
          ["Bank alert", "Suspicious activity, verify your account at this link"],
          ["Code request", "Reply with the code we just sent you"],
          ["Prize or refund", "You've won, or you're owed money, claim it here"],
          ["Wrong number", "A friendly message to a stranger that turns into an investment pitch"],
        ]}
      />

      <h2>Why these signs matter</h2>
      <p>
        Real companies rarely put payment links in texts, never ask for codes, and don&apos;t threaten to close your account within hours. Scammers rely on small amounts
        and short deadlines because both make people act before they think. Links are often shortened or sit on cheap domains like .top or .click that look nothing
        like the real company.
      </p>

      <p>
        Watch the sender too. US companies usually text from short codes of five or six digits. A bank or delivery company writing from an ordinary ten-digit number,
        a number abroad or an email address is a warning sign on its own.
      </p>

      <h2>How to report a scam text in the US</h2>
      <ul>
        <li>Forward the text to 7726 (it spells SPAM). Your carrier uses it to block the sender.</li>
        <li>Report it to the Federal Trade Commission at reportfraud.ftc.gov.</li>
        <li>On iPhone, tap Report Junk under the message if it appears.</li>
      </ul>

      <h2>How the checker works</h2>
      <p>
        It looks for patterns found in common scam texts: disguised links, pressure, parcel and toll lures, account verification, prizes, and requests for money or
        codes. Each one adds to a risk level. It runs entirely in your browser and can&apos;t see who really sent the message, so a low score is not a promise. Use it as a
        second opinion.
      </p>
      <p>
        Many scam texts reach your Mac as notifications too, through iPhone text forwarding. <Link href="/">Notifile</Link> keeps every notification your Mac gets, on
        your Mac, so you can look back at what arrived even after you cleared it.
      </p>
    </>
  );
}

export function ScamTextPreview() {
  return (
    <div className="w-[240px]">
      <p className="text-[12.5px] leading-relaxed text-ink-muted">
        USPS: Your package is{" "}
        <span className="rounded-[4px] px-0.5 text-ink" style={{ background: "color-mix(in srgb, var(--cat-urgent) 24%, transparent)" }}>
          on hold due to an incomplete address
        </span>
        . Update{" "}
        <span className="rounded-[4px] px-0.5 text-ink" style={{ background: "color-mix(in srgb, var(--cat-codes) 24%, transparent)" }}>
          within 12 hours
        </span>
      </p>
      <p className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-ink">
        <span className="size-2.5 rounded-full bg-cat-urgent" /> High risk · 3 signs
      </p>
    </div>
  );
}
