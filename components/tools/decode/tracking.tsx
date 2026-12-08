"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Answer, Table } from "@/components/seo";
import { Examples, Panel, TextArea, ToolGrid, Verdict } from "../ui";
import { Marked } from "./shared";

type Carrier = "UPS" | "USPS" | "FedEx" | "DHL Express" | "Amazon Logistics";

const LINKS: Record<Carrier, (n: string) => string | null> = {
  UPS: (n) => `https://www.ups.com/track?tracknum=${n}`,
  USPS: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}`,
  FedEx: (n) => `https://www.fedex.com/fedextrack/?trknbr=${n}`,
  "DHL Express": (n) => `https://www.dhl.com/us-en/home/tracking/tracking-express.html?submit=1&tracking-id=${n}`,
  // Amazon has no public lookup by number: it's tracked from the order itself.
  "Amazon Logistics": () => "https://www.amazon.com/gp/your-account/order-history",
};

/** Which carriers a number could belong to, by its shape. Shapes overlap, so a number can match more than one. */
export function carriersFor(n: string): Carrier[] {
  if (/^1Z[0-9A-Z]{16}$/.test(n)) return ["UPS"];
  if (/^TBA\d{12}$/.test(n)) return ["Amazon Logistics"];
  if (/^[A-Z]{2}\d{9}US$/.test(n)) return ["USPS"];
  if (!/^\d+$/.test(n)) return [];
  const l = n.length;
  const out: Carrier[] = [];
  if (l === 22 || (l >= 20 && /^9[2-5]/.test(n))) out.push("USPS");
  if (l === 12 || l === 15 || (l === 20 && !/^9[2-5]/.test(n)) || (l === 22 && /^96/.test(n))) out.push("FedEx");
  if (l === 10) out.push("DHL Express");
  if (l === 20 && !out.includes("USPS")) out.push("USPS");
  return out;
}

export type Found = { raw: string; number: string; carriers: Carrier[] };

export function findTracking(text: string): Found[] {
  const found: Found[] = [];
  const seen = new Set<string>();
  const add = (raw: string) => {
    const number = raw.replace(/[\s-]/g, "").toUpperCase();
    if (seen.has(number)) return;
    const carriers = carriersFor(number);
    if (!carriers.length) return;
    seen.add(number);
    found.push({ raw, number, carriers });
  };
  for (const m of text.matchAll(/\b1Z[\s-]?(?:[0-9A-Z][\s-]?){15}[0-9A-Z]\b/gi)) add(m[0]);
  for (const m of text.matchAll(/\bTBA\d{12}\b/gi)) add(m[0]);
  for (const m of text.matchAll(/\b[A-Z]{2}\d{9}US\b/g)) add(m[0]);
  // Digit runs, allowing the single spaces carriers print them with ("9400 1000 0000 ..."). Phone numbers in (xxx) form break the run.
  for (const m of text.matchAll(/(?<![\d(])\d(?:[ -]?\d){9,21}(?!\d)/g)) {
    const raw = m[0].trim();
    // Skip things that read like phone numbers, dates and order numbers.
    if (/^\d{3}-\d{3}-\d{4}$/.test(raw) || /^\d{3}-\d{7}-\d{7}$/.test(raw)) continue;
    add(raw);
  }
  return found;
}

const SAMPLES = [
  { label: "UPS", value: "UPS: Your package is on its way. Tracking number 1Z999AA10123456784, arriving Thursday." },
  { label: "USPS", value: "USPS: Out for delivery. Tracking: 9400 1000 0000 0000 0000 00. Expected by 8 PM." },
  { label: "FedEx", value: "FedEx: Your shipment 771234567890 was delivered at the front door." },
  { label: "Amazon", value: "Amazon: Shipped with Amazon Logistics. Tracking ID TBA123456789012. Order #113-4567890-1234567." },
  { label: "DHL", value: "DHL Express: Shipment 1234567890 has cleared customs and is out for delivery." },
  { label: "Several", value: "Your order shipped in two boxes: 1Z999AA10123456784 (UPS) and 9205 5000 0000 0000 0000 00 (USPS)." },
];

export function TrackingNumberFinder() {
  const [text, setText] = useState(SAMPLES[0].value);
  const found = useMemo(() => findTracking(text), [text]);

  return (
    <ToolGrid>
      <Panel title="Paste delivery texts or emails">
        <TextArea label="Delivery messages" rows={4} value={text} onChange={setText} placeholder="Paste one or many delivery notifications…" />
        <div className="mt-4">
          <Examples items={SAMPLES} active={text} onPick={setText} />
        </div>

        {text.trim() && (
          <div className="mt-8 border-t border-line pt-6">
            <p className="text-[15.5px] leading-relaxed text-ink-muted">
              <Marked text={text} marks={found.map((f) => f.raw)} color="var(--cat-deliveries)" />
            </p>

            {found.length === 0 ? (
              <div className="mt-6">
                <Verdict tone="info" title="No tracking number found.">
                  Tracking numbers are 10 to 22 characters, like 1Z… for UPS or a long run of digits for USPS and FedEx. Order numbers and phone numbers are not
                  tracking numbers.
                </Verdict>
              </div>
            ) : (
              <ul className="mt-6">
                {found.map((f) => (
                  <li key={f.number} className="border-t border-line py-4 first:border-t-0">
                    <p className="font-mono text-[17px] font-semibold tracking-[0.04em] break-all text-ink tabular">{f.number}</p>
                    <p className="mt-1 text-[13px] text-ink-muted">
                      {f.number.length} characters ·{" "}
                      {f.carriers.length > 1 ? `could be ${f.carriers.join(" or ")}, the formats overlap` : `looks like ${f.carriers[0]}`}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {f.carriers.map((c) => (
                        <a
                          key={c}
                          href={LINKS[c](f.number) ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 text-[13px] font-medium text-ink shadow-[0_0_0_1px_var(--line)] transition-colors hover:bg-well"
                        >
                          {c === "Amazon Logistics" ? "Track in your Amazon orders" : `Track on ${c}`}
                          <ExternalLink className="size-3.5 text-ink-muted" />
                        </a>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <p className="mt-6 text-[12.5px] text-ink-muted">Matched by format in your browser. Tracking links open the carrier&apos;s own site.</p>
      </Panel>
    </ToolGrid>
  );
}

export function TrackingGuide() {
  return (
    <>
      <Answer q="How can I tell which carrier a tracking number is from?">
        By its shape. UPS numbers start with 1Z and are 18 characters. USPS numbers are usually 20 to 22 digits and often start with 92, 93, 94 or 95. FedEx uses
        12 or 15 digits. DHL Express uses 10 digits. Amazon Logistics numbers start with TBA.
      </Answer>

      <h2>Tracking number formats by carrier</h2>
      <Table
        head={["Carrier", "Format", "Example"]}
        rows={[
          ["UPS", "1Z + 16 letters and digits (18 total)", "1Z999AA10123456784"],
          ["USPS", "20 to 22 digits, often starting 92–95", "9400 1000 0000 0000 0000 00"],
          ["USPS international", "2 letters, 9 digits, US", "EA123456789US"],
          ["FedEx", "12 digits (Express) or 15 digits (Ground)", "771234567890"],
          ["DHL Express", "10 digits", "1234567890"],
          ["Amazon Logistics", "TBA + 12 digits", "TBA123456789012"],
        ]}
      />
      <p>
        Carriers change and extend their formats, and some overlap: a 20-digit number can be USPS or FedEx, and any 10-digit number could be DHL Express or
        something else entirely. When a number fits more than one carrier, the finder shows every match instead of guessing, and the carrier&apos;s own site is the
        final word.
      </p>

      <h2>What isn&apos;t a tracking number</h2>
      <ul>
        <li>Amazon order numbers, like 113-4567890-1234567. Track those from your orders page.</li>
        <li>Phone numbers, including the ones in delivery texts. A real courier won&apos;t ask you to call a number to release a parcel.</li>
        <li>Short codes like a locker PIN or a 4 to 6 digit delivery code. Those are for collecting the parcel, not tracking it.</li>
      </ul>

      <h2>Watch out for fake delivery texts</h2>
      <p>
        &ldquo;Your parcel is held, pay a small fee to redeliver&rdquo; is one of the most common scam texts. Real carriers rarely ask for a fee by text. Check the
        number on the carrier&apos;s own site rather than tapping a link, or paste the text into our <Link href="/tools/scam-text-checker">scam text checker</Link>.
      </p>

      <h2>When tracking says delivered but it isn&apos;t there</h2>
      <p>
        Carriers often mark a parcel delivered a little before it arrives, so wait until the end of the day. Then check around the door, with neighbours and the
        mailroom, and look at the delivery photo if the carrier took one. If it&apos;s still missing, contact the seller first: for most orders, they are the one who
        files the claim with the carrier.
      </p>

      <h2>Never lose a tracking number again</h2>
      <p>
        Delivery notifications vanish from Notification Center after a few days, often before the parcel does. <Link href="/">Notifile</Link> keeps every one on
        your Mac and files them under Deliveries, so the tracking number is a search away when the courier says it was delivered and it wasn&apos;t.
      </p>
    </>
  );
}

export function TrackingPreview() {
  return (
    <div className="w-[240px] space-y-2">
      {[
        ["1Z999AA10123456784", "UPS"],
        ["9400100000000000000000", "USPS"],
        ["TBA123456789012", "Amazon"],
      ].map(([n, c]) => (
        <div key={n} className="flex items-center justify-between gap-3">
          <span className="truncate rounded-[4px] px-1 font-mono text-[11.5px] text-ink" style={{ background: "color-mix(in srgb, var(--cat-deliveries) 22%, transparent)" }}>
            {n}
          </span>
          <span className="shrink-0 text-[12px] text-ink-muted">{c} →</span>
        </div>
      ))}
    </div>
  );
}
