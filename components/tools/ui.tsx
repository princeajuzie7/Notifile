"use client";

import { Check, Download, Link2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { notify } from "@/lib/stored";
import { cn } from "@/lib/utils";

/*
 * The kit every tool is built from, so all 25 read as one product.
 *  - Panel: the raised surface the inputs sit on (no borders, no gradients).
 *  - Field / NumberField / TextArea / Segmented / Toggle: the inputs.
 *  - Figure / Figures: big numbers, split by hairlines.
 *  - Digest: the result, drawn as Notifile's own "While you were away" card. downloadDigest saves it as a PNG.
 */

export const field =
  "h-11 w-full rounded-[12px] bg-surface px-4 text-[15px] text-ink shadow-[0_0_0_1px_var(--line)] outline-none transition-shadow placeholder:text-ink-faint focus:shadow-[0_0_0_2px_var(--ember)]";
export const numberField = "h-11 w-full rounded-[12px] bg-surface px-4 font-mono text-[20px] font-semibold text-ink tabular shadow-[0_0_0_1px_var(--line)] outline-none focus:shadow-[0_0_0_2px_var(--ember)]";

/** Tool layout: inputs on the left, the digest on the right (sticky). */
export function ToolGrid({ children, side }: { children: React.ReactNode; side?: React.ReactNode }) {
  if (!side) return <div className="space-y-4">{children}</div>;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
      <div className="space-y-4">{children}</div>
      <div className="space-y-3 lg:sticky lg:top-24">{side}</div>
    </div>
  );
}

export function Panel({ title, children, className, aside }: { title?: string; children: React.ReactNode; className?: string; aside?: React.ReactNode }) {
  return (
    <div className={cn("rounded-[24px] bg-raised p-6 sm:p-8", className)}>
      {(title || aside) && (
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          {title && <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-ink-muted uppercase">{title}</p>}
          {aside}
        </div>
      )}
      {children}
    </div>
  );
}

export function Label({ text, hint, children, className }: { text: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-[15px] font-medium text-ink">{text}</span>
      <span className="mt-2.5 block">{children}</span>
      {hint && <span className="mt-2 block text-[12.5px] leading-relaxed text-ink-muted">{hint}</span>}
    </label>
  );
}

export function NumberField({
  value,
  onChange,
  min = 0,
  max = 1_000_000,
  prefix,
  suffix,
  label,
  step = 1,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  step?: number;
}) {
  return (
    <span className="flex h-11 items-center rounded-[12px] bg-surface px-4 shadow-[0_0_0_1px_var(--line)] focus-within:shadow-[0_0_0_2px_var(--ember)]">
      {prefix && <span className="mr-1 font-mono text-[17px] text-ink-muted">{prefix}</span>}
      <input
        type="number"
        inputMode="decimal"
        aria-label={label}
        value={Number.isFinite(value) ? value : ""}
        step={step}
        min={min}
        max={max}
        onChange={(e) => {
          const n = Number(e.target.value);
          onChange(Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min);
        }}
        className="w-full min-w-0 bg-transparent font-mono text-[20px] font-semibold text-ink tabular outline-none"
      />
      {suffix && <span className="ml-2 shrink-0 text-[12.5px] text-ink-muted">{suffix}</span>}
    </span>
  );
}

export function TextArea({ value, onChange, placeholder, label, rows = 4 }: { value: string; onChange: (s: string) => void; placeholder?: string; label: string; rows?: number }) {
  return (
    <textarea
      aria-label={label}
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="block w-full resize-y rounded-[14px] bg-surface px-4 py-3 text-[15.5px] leading-relaxed text-ink shadow-[0_0_0_1px_var(--line)] outline-none placeholder:text-ink-faint focus:shadow-[0_0_0_2px_var(--ember)]"
    />
  );
}

/** A pill switcher. The selected option is ink on surface; no colour. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[20px] bg-surface p-1 shadow-[0_0_0_1px_var(--line)]">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn("h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors", value === o.id ? "bg-ink text-surface" : "text-ink-muted hover:text-ink")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Chips for picking examples ("Try one"). */
export function Examples({ items, onPick, active }: { items: { label: string; value: string }[]; onPick: (v: string) => void; active?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-[12.5px] text-ink-muted">Try one:</span>
      {items.map((x) => (
        <button
          key={x.label}
          type="button"
          onClick={() => onPick(x.value)}
          className={cn("h-8 rounded-full px-3 text-[12.5px] transition-colors", active === x.value ? "bg-ink text-surface" : "bg-surface text-ink-muted shadow-[0_0_0_1px_var(--line)] hover:text-ink")}
        >
          {x.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn("relative h-[24px] w-[42px] shrink-0 rounded-full transition-colors", on ? "bg-ember" : "bg-line-strong/40")}>
      <span className={cn("absolute top-[3px] size-[18px] rounded-full bg-white shadow transition-[left]", on ? "left-[21px]" : "left-[3px]")} />
    </button>
  );
}

/** Big numbers in a row, split by hairlines, like the app's Attention screen. */
export function Figures({ items }: { items: { label: string; value: React.ReactNode; ember?: boolean; note?: React.ReactNode }[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[16px] bg-line sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {items.map((x) => (
        <div key={x.label} className="bg-surface px-5 py-4">
          <p className="text-[12.5px] text-ink-muted">{x.label}</p>
          <p className={cn("mt-1 font-display text-[30px] leading-tight font-bold tracking-[-0.03em] tabular", x.ember ? "text-ember-text" : "text-ink")}>{x.value}</p>
          {x.note && <p className="mt-1 text-[12px] text-ink-muted">{x.note}</p>}
        </div>
      ))}
    </div>
  );
}

/** A verdict line: a coloured dot and words. Tones are the category marks, not new colours. */
export function Verdict({ tone, title, children }: { tone: "safe" | "warn" | "danger" | "info"; title: string; children?: React.ReactNode }) {
  const color = { safe: "var(--cat-money)", warn: "var(--cat-codes)", danger: "var(--cat-urgent)", info: "var(--cat-people)" }[tone];
  return (
    <div className="flex gap-3.5">
      <span className="mt-[9px] size-2.5 shrink-0 rounded-full" style={{ background: color, boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 18%, transparent)` }} />
      <div>
        <p className="font-display text-[24px] leading-tight font-bold tracking-[-0.02em] text-ink">{title}</p>
        {children && <div className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{children}</div>}
      </div>
    </div>
  );
}

/** Numbered steps for guides that walk through macOS settings. */
export function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {items.map((s, i) => (
        <li key={i} className="flex gap-3.5 text-[15px] leading-relaxed text-ink">
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-well font-mono text-[11px] text-ink-muted tabular">{i + 1}</span>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

/** A macOS menu path, e.g. ["System Settings", "Notifications"]. */
export function MenuPath({ parts }: { parts: string[] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1 rounded-[7px] bg-well px-1.5 py-0.5 text-[13.5px] font-medium text-ink">
      {parts.map((p, i) => (
        <span key={p} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-ink-faint">›</span>}
          {p}
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ URL state ---------------------------------------------------------- */

/** Read one value from ?query, clamped. Tools keep their inputs in the URL so results can be shared. */
export function readNum(q: URLSearchParams, key: string, lo: number, hi: number, fallback: number) {
  const v = Number(q.get(key));
  return q.has(key) && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
}

export function writeQuery(values: Record<string, string | number | boolean | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(values)) if (v !== undefined && v !== "" && v !== false) p.set(k, String(v));
  const s = p.toString();
  history.replaceState(null, "", s ? `?${s}` : location.pathname);
  notify();
}

export function CopyLink({ className }: { className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(location.href);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className={cn("inline-flex h-10 items-center justify-center gap-2 rounded-full bg-well px-4 text-[13.5px] font-medium text-ink transition-colors hover:bg-line", className)}
    >
      {done ? <Check className="size-4 text-ember-text" /> : <Link2 className="size-4" />}
      {done ? "Link copied" : "Copy link to this result"}
    </button>
  );
}

/* ------------------------------------------------------------------ The digest ---------------------------------------------------------- */

export type DigestData = {
  /** Small line at the top, e.g. "Your notification bill". */
  label: string;
  /** The big number or word. */
  headline: string;
  /** Muted words after the headline, like the app's Headline: "a year." */
  rest?: string;
  rows: [string, string][];
  /** One pill at the bottom: ember for what matters, muted otherwise. */
  tag?: { text: string; ember?: boolean };
  /** Footnote, e.g. the source. */
  note?: string;
};

/** The result, drawn as Notifile's own digest card. */
export function Digest({ data, file, className }: { data: DigestData; file: string; className?: string }) {
  return (
    <div className={className}>
      <div className="rounded-[22px] bg-raised p-5 shadow-[0_0_0_1px_var(--line),0_30px_60px_-30px_rgb(0_0_0/0.5)]">
        <div className="flex items-center gap-2">
          <Image src="/logo.png" unoptimized alt="" width={20} height={20} />
          <span className="text-[12px] font-medium text-ink-muted">{data.label}</span>
        </div>
        <p className="mt-4 font-display text-[40px] leading-[1.02] font-bold tracking-[-0.04em] text-ink tabular">
          {data.headline} {data.rest && <span className="text-ink-muted/80">{data.rest}</span>}
        </p>
        <div className="mt-5">
          {data.rows.map(([k, v], i) => (
            <div key={i} className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 text-[13.5px]">
              <span className="text-ink-muted">{k}</span>
              <span className="text-right font-medium text-ink tabular">{v}</span>
            </div>
          ))}
        </div>
        {(data.tag || data.note) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {data.tag && (
              <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-semibold", data.tag.ember ? "bg-ember-soft text-ember-text" : "bg-well text-ink-muted")}>
                {data.tag.ember && <span className="size-1.5 rounded-full bg-ember" />}
                {data.tag.text}
              </span>
            )}
            {data.note && <span className="text-[11px] text-ink-faint">{data.note}</span>}
          </div>
        )}
      </div>
      <div className="mt-3 grid gap-2">
        <button
          type="button"
          onClick={() => downloadDigest(data, file)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink text-[13.5px] font-medium text-surface transition-opacity hover:opacity-90"
        >
          <Download className="size-4" /> Save as image
        </button>
        <CopyLink />
      </div>
    </div>
  );
}

/** Draws the digest onto a canvas (always the dark card) and downloads it. 2x for crisp sharing. */
export async function downloadDigest(d: DigestData, file: string) {
  const W = 760;
  const S = 2;
  const pad = 44;
  const rowH = 48;
  const H = pad * 2 + 46 + 24 + 130 + d.rows.length * rowH + (d.tag || d.note ? 60 : 0) + 40;
  const c = document.createElement("canvas");
  c.width = W * S;
  c.height = H * S;
  const x = c.getContext("2d")!;
  x.scale(S, S);
  const sans = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif";
  const round = "ui-rounded, 'SF Pro Rounded', -apple-system, Inter, system-ui, sans-serif";

  x.fillStyle = "#0e0f15";
  x.fillRect(0, 0, W, H);
  x.fillStyle = "#171821";
  rr(x, 20, 20, W - 40, H - 40, 34);
  x.fill();

  const logo = await loadImage("/logo.png").catch(() => null);
  let y = pad + 20;
  if (logo) x.drawImage(logo, pad + 20, y - 4, 30, 30);
  x.fillStyle = "#a5a6b5";
  x.font = `500 18px ${sans}`;
  x.textBaseline = "middle";
  x.fillText(d.label, pad + 60, y + 11);

  y += 70;
  x.textBaseline = "alphabetic";
  x.font = `700 64px ${round}`;
  x.fillStyle = "#f4f3f7";
  const head = d.headline;
  x.fillText(head, pad + 20, y + 40);
  if (d.rest) {
    const w = x.measureText(head + " ").width;
    x.font = `700 36px ${round}`;
    x.fillStyle = "#8b8c9a";
    x.fillText(d.rest, pad + 20 + w, y + 40);
  }

  y += 100;
  x.font = `400 19px ${sans}`;
  for (const [k, v] of d.rows) {
    x.fillStyle = "#2c2e3a";
    x.fillRect(pad + 20, y, W - pad * 2 - 40, 1);
    x.fillStyle = "#a5a6b5";
    x.fillText(k, pad + 20, y + 31);
    x.fillStyle = "#f4f3f7";
    x.font = `600 19px ${sans}`;
    const vw = x.measureText(v).width;
    x.fillText(v, W - pad - 20 - vw, y + 31);
    x.font = `400 19px ${sans}`;
    y += rowH;
  }

  if (d.tag) {
    y += 14;
    x.font = `600 17px ${sans}`;
    const tw = x.measureText(d.tag.text).width + (d.tag.ember ? 46 : 30);
    x.fillStyle = d.tag.ember ? "#3a1e0a" : "#21232e";
    rr(x, pad + 20, y, tw, 36, 18);
    x.fill();
    if (d.tag.ember) {
      x.fillStyle = "#fc841b";
      x.beginPath();
      x.arc(pad + 38, y + 18, 5, 0, Math.PI * 2);
      x.fill();
    }
    x.fillStyle = d.tag.ember ? "#ffa057" : "#a5a6b5";
    x.fillText(d.tag.text, pad + 20 + (d.tag.ember ? 32 : 15), y + 24);
  }
  x.font = `400 15px ${sans}`;
  x.fillStyle = "#6c6e80";
  const foot = d.note ? `${d.note} · notifile.app/tools` : "notifile.app/tools";
  x.fillText(foot, W - pad - 20 - x.measureText(foot).width, H - pad - 4);

  const a = document.createElement("a");
  a.download = file;
  a.href = c.toDataURL("image/png");
  a.click();
}

function rr(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + w, Y, X + w, Y + h, r);
  x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r);
  x.arcTo(X, Y, X + w, Y, r);
  x.closePath();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new window.Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}
