import { Fragment } from "react";

/** The text with the given phrases marked by a soft tint of `color`. Longest phrases win; case-insensitive. */
export function Marked({ text, marks, color }: { text: string; marks: string[]; color: string }) {
  const words = [...new Set(marks.filter((m) => m && m.trim().length > 0))].sort((a, b) => b.length - a.length);
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((t, i) =>
        words.some((w) => w.toLowerCase() === t.toLowerCase()) ? (
          <mark key={i} className="rounded-[4px] px-0.5 text-ink" style={{ background: `color-mix(in srgb, ${color} 24%, transparent)` }}>
            {t}
          </mark>
        ) : (
          <Fragment key={i}>{t}</Fragment>
        ),
      )}
    </>
  );
}

/** A label/value row inside a result list, split by hairlines. */
export function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3 text-[14px] first:border-t-0">
      <span className="shrink-0 text-ink-muted">{k}</span>
      <span className="min-w-0 text-right font-medium break-words text-ink">{children}</span>
    </div>
  );
}
