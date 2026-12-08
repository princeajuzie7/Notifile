import { Fragment } from "react";

export type Hit = { start: number; end: number; color: string; title?: string };

/** The text with the matched spans tinted in a category colour, like the homepage's Smart categories. */
export function Marked({ text, hits }: { text: string; hits: Hit[] }) {
  const sorted = [...hits].sort((a, b) => a.start - b.start || b.end - a.end);
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const h of sorted) {
    if (h.start < at) continue; // overlapping: keep the first
    if (h.start > at) out.push(<Fragment key={`t${at}`}>{text.slice(at, h.start)}</Fragment>);
    out.push(
      <mark
        key={`m${h.start}`}
        title={h.title}
        className="rounded-[4px] px-0.5 text-ink"
        style={{ background: `color-mix(in srgb, ${h.color} 24%, transparent)`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
      >
        {text.slice(h.start, h.end)}
      </mark>,
    );
    at = h.end;
  }
  if (at < text.length) out.push(<Fragment key={`t${at}`}>{text.slice(at)}</Fragment>);
  return <>{out}</>;
}

/** Every match of a regex as a hit. */
export function hitsFor(text: string, re: RegExp, color: string, title?: string): Hit[] {
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  const out: Hit[] = [];
  for (const m of text.matchAll(g)) if (m[0]) out.push({ start: m.index!, end: m.index! + m[0].length, color, title });
  return out;
}

/** The text box with marks drawn under it, so you can edit and still see what was flagged. */
export function MarkedPreview({ text, hits, empty }: { text: string; hits: Hit[]; empty: string }) {
  return (
    <div className="min-h-[88px] rounded-[14px] bg-surface px-4 py-3 text-[15.5px] leading-relaxed whitespace-pre-wrap text-ink-muted shadow-[0_0_0_1px_var(--line)]">
      {text.trim() ? <Marked text={text} hits={hits} /> : <span className="text-ink-faint">{empty}</span>}
    </div>
  );
}
