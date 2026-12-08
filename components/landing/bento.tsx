"use client";

import { Ban, Clock, Download, FileSpreadsheet, Power, Search, Sliders, Trash2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { AppMark, Chapter, KindChip, Section } from "./primitives";

/** The small things, each shown rather than told. */
export function Bento() {
  return (
    <Section id="more">
      <Chapter n="14" kicker="And the rest" title="The small things," soft="done properly." />

      <div className="mt-12 grid gap-3 sm:gap-4 lg:grid-cols-12">
        <Tile span="lg:col-span-7" title="Search everything you were sent" body="Every notification, every app, back to the day you installed it. Type a word, a name or an amount.">
          <SearchDemo />
        </Tile>
        <Tile span="lg:col-span-5" title="Your rules win" body="“Always file this app as…” for anything Notifile gets wrong. It applies to everything that app sends.">
          <div className="w-[280px] space-y-2">
            {[
              { mark: "slack", app: "Slack", kind: "people" as const },
              { mark: "linear", app: "Linear", kind: "builds" as const },
              { mark: "", app: "Kuda", kind: "money" as const },
            ].map((r) => (
              <div key={r.app} className="flex items-center gap-2.5 rounded-[12px] bg-raised px-3 py-2 rim">
                <AppMark mark={r.mark || undefined} name={r.app} size={24} />
                <span className="flex-1 text-[13px] text-ink">
                  Always file <span className="font-semibold">{r.app}</span> as
                </span>
                <KindChip kind={r.kind} className="h-6 text-[11.5px]" />
              </div>
            ))}
          </div>
        </Tile>

        <Tile span="lg:col-span-4" title="Never file" body="Keep any app out completely. Banking apps are suggested the first time.">
          <div className="w-[230px] space-y-2">
            {["Bank of America", "Chase", "Wells Fargo"].map((b) => (
              <div key={b} className="flex items-center gap-2.5 rounded-[12px] bg-raised px-3 py-2 rim">
                <AppMark mark={b === "Bank of America" ? "bankofamerica" : undefined} name={b} size={22} />
                <span className="flex-1 text-[13px] text-ink">{b}</span>
                <Ban className="size-3.5 text-cat-urgent" />
              </div>
            ))}
          </div>
        </Tile>
        <Tile span="lg:col-span-4" title="Choose what matters" body="Pick which categories count as Matters. Codes, Money, People and Time-sensitive to start.">
          <Matters />
        </Tile>
        <Tile span="lg:col-span-4" title="Export to a spreadsheet" body="Every filed notification as CSV, with its category, and whether macOS deleted it or the sender unsent it.">
          <div className="w-[240px] overflow-hidden rounded-[12px] bg-raised font-mono text-[10px] rim">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-ink">
              <FileSpreadsheet className="size-3.5 text-cat-money" /> notifile-export.csv
            </div>
            {[
              ["Delivered", "App", "Category", "Unsent"],
              ["21:59", "WhatsApp", "People", "yes"],
              ["21:28", "Bank of America", "Money", "no"],
              ["20:56", "PayPal", "Money", "no"],
            ].map((r, i) => (
              <div key={i} className={cn("grid grid-cols-4 gap-2 px-3 py-1.5", i === 0 ? "text-ink-muted" : "text-ink")}>
                {r.map((c) => (
                  <span key={c} className="truncate">
                    {c}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Tile>

        <Tile span="lg:col-span-5" title="Keyboard first" body="Every screen is a shortcut away, and Ask is one more.">
          <div className="grid w-[290px] grid-cols-2 gap-1.5 text-[12.5px]">
            {[
              ["⌘1", "Brief"],
              ["⌘2", "Inbox"],
              ["⌘3", "Matters"],
              ["⌘4", "Attention"],
              ["⌘5", "Recap"],
              ["⌘K", "Ask"],
            ].map(([k, l]) => (
              <div key={k} className="flex items-center gap-2 rounded-[10px] bg-raised px-2.5 py-2 rim">
                <kbd className="rounded-[6px] bg-well px-1.5 py-0.5 font-mono text-[11px] text-ink shadow-[inset_0_-1px_0_var(--line)]">{k}</kbd>
                <span className="text-ink">{l}</span>
              </div>
            ))}
          </div>
        </Tile>
        <Tile span="lg:col-span-7" title="Settings, all on one page" body="History length, away length, the summary time, Apple Intelligence, login and menu bar. Nothing hidden.">
          <div className="w-[min(420px,100%)] divide-y divide-line overflow-hidden rounded-[14px] bg-raised text-[12.5px] rim">
            {[
              { i: Clock, l: "Keep history", v: "Forever" },
              { i: Power, l: "Open at login", toggle: true },
              { i: Sliders, l: "End-of-day summary", v: "6:00 PM" },
              { i: Download, l: "Catch unsent messages", toggle: true },
              { i: Trash2, l: "Delete everything…", danger: true },
            ].map((r) => (
              <div key={r.l} className="flex items-center gap-2.5 px-3.5 py-2.5">
                <r.i className={cn("size-3.5", r.danger ? "text-cat-urgent" : "text-ink-muted")} />
                <span className={cn("flex-1", r.danger ? "text-cat-urgent" : "text-ink")}>{r.l}</span>
                {r.v && <span className="rounded-[6px] bg-well px-2 py-0.5 font-mono text-[11px] text-ink-muted">{r.v}</span>}
                {r.toggle && (
                  <span className="relative h-[18px] w-[30px] rounded-full bg-ember">
                    <span className="absolute top-[2px] left-[14px] size-[14px] rounded-full bg-white shadow" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </Tile>
      </div>
    </Section>
  );
}

function Tile({ span, title, body, children }: { span: string; title: string; body: string; children: React.ReactNode }) {
  return (
    <article className={cn("rounded-[28px] border border-line bg-raised p-2.5", span)}>
      <div className="dot-field relative flex h-[240px] items-center justify-center overflow-hidden rounded-[20px] bg-surface px-4">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-surface to-transparent" />
        {children}
      </div>
      <div className="px-3 pt-5 pb-3">
        <h3 className="font-display text-[20px] leading-tight font-bold tracking-[-0.025em] text-ink">{title}</h3>
        <p className="mt-1.5 max-w-[460px] text-[14.5px] leading-relaxed text-ink-muted">{body}</p>
      </div>
    </article>
  );
}

const ALL = [
  { mark: "paypal", who: "PayPal", body: "You received $240.00 USD from Ada Obi", when: "Tue" },
  { mark: "stripe", who: "Stripe", body: "Payout of $1,284.50 is on its way", when: "Mon" },
  { mark: "messages", who: "Chase", body: "Your Chase sign-in code is 482915", when: "Today" },
  { mark: "whatsapp", who: "Tolu", body: "Are we still on for Saturday at 6?", when: "Today" },
  { mark: "amazon", who: "Amazon", body: "Your package was delivered", when: "12 Nov" },
  { mark: "github", who: "GitHub", body: "Build failed on main", when: "3 Oct" },
];

function SearchDemo() {
  const [q, setQ] = useState("$");
  const hits = ALL.filter((n) => (n.who + " " + n.body).toLowerCase().includes(q.toLowerCase())).slice(0, 3);
  return (
    <div className="w-[min(440px,100%)]">
      <label className="flex h-10 items-center gap-2 rounded-[12px] bg-raised px-3 rim focus-within:ring-2 focus-within:ring-ember/50">
        <Search className="size-4 text-ink-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notifications" className="flex-1 bg-transparent text-[14px] text-ink outline-none" placeholder="Search every notification" />
      </label>
      <div className="mt-2 space-y-1.5">
        {hits.map((h) => (
          <div key={h.who} className="flex items-center gap-2.5 rounded-[12px] bg-raised px-3 py-2 rim">
            <AppMark mark={h.mark} size={24} />
            <span className="text-[13px] font-semibold text-ink">{h.who}</span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink-muted">{h.body}</span>
            <span className="text-[11px] text-ink-faint">{h.when}</span>
          </div>
        ))}
        {hits.length === 0 && <p className="px-1 py-3 text-[13px] text-ink-muted">Nothing for &ldquo;{q}&rdquo;. Try Tolu, code or $.</p>}
      </div>
    </div>
  );
}

function Matters() {
  const [on, setOn] = useState<Record<string, boolean>>({ codes: true, money: true, people: true, urgent: true, builds: false, deliveries: false });
  return (
    <div className="flex w-[260px] flex-wrap justify-center gap-1.5">
      {(Object.keys(on) as (keyof typeof on)[]).map((k) => (
        <button key={k} onClick={() => setOn((o) => ({ ...o, [k]: !o[k] }))} className={cn("rounded-full transition-opacity", on[k] ? "opacity-100" : "opacity-40")}>
          <KindChip kind={k as "codes"} icon className={on[k] ? "shadow-[inset_0_0_0_1px_var(--ember)]" : undefined} />
        </button>
      ))}
    </div>
  );
}
