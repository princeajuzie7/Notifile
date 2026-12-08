"use client";

import { Minus, Plus, X } from "lucide-react";
import { AppMark } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { APPS, type App } from "./apps";

/** The apps you have: tap to add, then set how many notifications each sends (and, optionally, how many matter). */
export function AppPicker({
  picks,
  onChange,
  withMatters,
}: {
  picks: { app: App; perDay: number; matters: number }[];
  onChange: (next: { app: App; perDay: number; matters: number }[]) => void;
  withMatters?: boolean;
}) {
  const has = (id: string) => picks.some((p) => p.app.id === id);
  const update = (id: string, patch: Partial<{ perDay: number; matters: number }>) => onChange(picks.map((p) => (p.app.id === id ? { ...p, ...patch } : p)));

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {APPS.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={has(a.id)}
            onClick={() => (has(a.id) ? onChange(picks.filter((p) => p.app.id !== a.id)) : onChange([...picks, { app: a, perDay: a.perDay, matters: a.matters }]))}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full pr-3.5 pl-1.5 text-[13px] transition-colors",
              has(a.id) ? "bg-ink font-medium text-surface" : "bg-surface text-ink-muted shadow-[0_0_0_1px_var(--line)] hover:text-ink",
            )}
          >
            <AppMark mark={a.mark} name={a.name} size={24} className="!rounded-full" />
            {a.name}
          </button>
        ))}
      </div>

      {picks.length > 0 && (
        <div className="mt-6">
          <div className="hidden grid-cols-[1fr_150px_130px_28px] gap-4 px-1 pb-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-ink-faint uppercase sm:grid">
            <span>App</span>
            <span>A day</span>
            {withMatters ? <span>Matter</span> : <span />}
            <span />
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {picks.map((p) => (
              <li key={p.app.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[1fr_150px_130px_28px]">
                <span className="flex min-w-0 items-center gap-2.5">
                  <AppMark mark={p.app.mark} name={p.app.name} size={28} />
                  <span className="truncate text-[14.5px] font-medium text-ink">{p.app.name}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${p.app.name}`}
                  onClick={() => onChange(picks.filter((x) => x.app.id !== p.app.id))}
                  className="flex size-7 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-well hover:text-ink sm:order-last"
                >
                  <X className="size-3.5" />
                </button>
                <Stepper label={`${p.app.name} notifications a day`} value={p.perDay} onChange={(perDay) => update(p.app.id, { perDay })} />
                {withMatters ? (
                  <label className="flex items-center gap-2 text-[12.5px] text-ink-muted">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={p.matters}
                      aria-label={`Share of ${p.app.name} notifications that matter`}
                      onChange={(e) => update(p.app.id, { matters: Number(e.target.value) })}
                      className="h-1.5 w-full min-w-0 cursor-pointer accent-[var(--ember)]"
                    />
                    <span className="w-9 shrink-0 text-right font-mono text-ink tabular">{p.matters}%</span>
                  </label>
                ) : (
                  <span className="hidden sm:block" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const step = value >= 50 ? 10 : value >= 10 ? 5 : 1;
  return (
    <span className="flex h-9 w-[150px] items-center rounded-full bg-surface shadow-[0_0_0_1px_var(--line)]">
      <button type="button" aria-label={`Fewer: ${label}`} onClick={() => onChange(Math.max(0, value - step))} className="flex size-9 items-center justify-center text-ink-muted hover:text-ink">
        <Minus className="size-3.5" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Math.min(500, Math.max(0, Math.round(Number(e.target.value) || 0))))}
        className="w-full min-w-0 bg-transparent text-center font-mono text-[15px] font-semibold text-ink tabular outline-none"
      />
      <button type="button" aria-label={`More: ${label}`} onClick={() => onChange(Math.min(500, value + step))} className="flex size-9 items-center justify-center text-ink-muted hover:text-ink">
        <Plus className="size-3.5" />
      </button>
    </span>
  );
}
