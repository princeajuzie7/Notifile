"use client";

import { Database, Lock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { KINDS, NOTES } from "@/lib/categories";
import { useVisible } from "@/lib/use-scale";
import { cn } from "@/lib/utils";
import { AppMark, Chapter, Section } from "./primitives";

/** Three steps, each with the piece of macOS it touches: the one permission, the store macOS already keeps, the filing. */
export function How() {
  const { ref, visible } = useVisible<HTMLDivElement>(0.3);
  return (
    <Section id="how">
      <Chapter n="02" kicker="How it works" title="One permission." soft="Then it files on its own.">
        <p>
          macOS already writes every notification to Notification Center&apos;s own database on your Mac. Notifile reads that file, read-only, every few seconds, and
          copies out anything new before macOS deletes it.
        </p>
      </Chapter>

      <div ref={ref} className="mt-14 grid gap-4 lg:grid-cols-3">
        <Step n="1" title="Allow Full Disk Access" body="Once, in System Settings. Onboarding shows you where, and moves on by itself the moment access lands.">
          <Access on={visible} />
        </Step>
        <Step n="2" title="It reads what macOS keeps" body="The same store Notification Center draws from. Read-only: Notifile never changes or deletes anything there.">
          <Store on={visible} />
        </Step>
        <Step n="3" title="Files each one, on your Mac" body="Rules on your Mac sort every notification into a category in milliseconds. No model, no network, nothing uploaded.">
          <Filing on={visible} />
        </Step>
      </div>

      <p className="mt-6 flex items-start gap-2.5 rounded-[16px] border border-dashed border-line-strong/40 px-5 py-4 text-[14px] leading-relaxed text-ink-muted">
        <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-ink-muted" />
        <span>
          <span className="font-medium text-ink">What it can&apos;t do:</span> macOS doesn&apos;t let any app hold back or restyle another app&apos;s banners, so Notifile
          doesn&apos;t stop them. It files them afterwards, and the Attention page tells you which apps to silence first.
        </span>
      </p>
    </Section>
  );
}

function Step({ n, title, body, children }: { n: string; title: string; body: string; children: React.ReactNode }) {
  return (
    <article className="rounded-[28px] border border-line bg-raised p-2.5">
      <div className="dot-field relative flex h-[250px] items-center justify-center overflow-hidden rounded-[20px] bg-surface">{children}</div>
      <div className="px-3 pt-5 pb-3">
        <p className="font-mono text-[11.5px] text-ember-text tabular">0{n}</p>
        <h3 className="mt-1.5 font-display text-[21px] leading-tight font-bold tracking-[-0.025em] text-ink">{title}</h3>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{body}</p>
      </div>
    </article>
  );
}

/** System Settings › Privacy › Full Disk Access, with Notifile's switch flipping on. */
function Access({ on }: { on: boolean }) {
  const [flip, setFlip] = useState(false);
  useEffect(() => {
    if (!on) return;
    const a = setTimeout(() => setFlip(true), 900);
    const t = setInterval(() => {
      setFlip(false);
      setTimeout(() => setFlip(true), 900);
    }, 4200);
    return () => {
      clearTimeout(a);
      clearInterval(t);
    };
  }, [on]);
  return (
    <div className="w-[290px] rounded-[14px] bg-surface p-3 shadow-[var(--shadow-card)] rim">
      <div className="flex items-center gap-2 px-1">
        <Lock className="size-3.5 text-ink-muted" />
        <p className="text-[12.5px] font-semibold text-ink">Full Disk Access</p>
      </div>
      <div className="mt-2.5 divide-y divide-line overflow-hidden rounded-[10px] bg-raised rim">
        {[
          { name: "Terminal", mark: "terminal", on: true },
          { name: "Notifile", icon: true, on: flip },
          { name: "Timecard", app: "/apps/timecard.png", on: true },
        ].map((r) => (
          <div key={r.name} className={cn("flex items-center gap-2.5 px-3 py-2.5", r.icon && "relative")}>
            {r.icon ? (
              <Image src="/logo.png" unoptimized alt="" width={24} height={24} />
            ) : r.app ? (
              <Image src={r.app} alt="" width={22} height={22} className="mx-px rounded-[5px]" />
            ) : (
              <AppMark mark={r.mark} size={22} className="mx-px" />
            )}
            <span className={cn("flex-1 text-[13px]", r.icon ? "font-semibold text-ink" : "text-ink-muted")}>{r.name}</span>
            <span className={cn("relative h-[20px] w-[34px] rounded-full transition-colors duration-300", r.on ? "bg-ember" : "bg-line")}>
              <span className={cn("absolute top-[2px] size-4 rounded-full bg-white shadow transition-[left] duration-300", r.on ? "left-[16px]" : "left-[2px]")} />
            </span>
            {r.icon && (
              <motion.svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute size-5 drop-shadow"
                initial={false}
                animate={flip ? { right: 26, top: 22, opacity: 0 } : { right: 4, top: 30, opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <path d="M4 3l14 8-6 1.5L9 19z" fill="#fff" stroke="#12131c" strokeWidth="1.3" strokeLinejoin="round" />
              </motion.svg>
            )}
          </div>
        ))}
      </div>
      <p className={cn("mt-2.5 px-1 text-[11.5px] transition-colors", flip ? "text-ember-text" : "text-ink-faint")}>
        {flip ? "Access granted. Filing starts now." : "Waiting for access…"}
      </p>
    </div>
  );
}

/** The usernoted store with rows streaming out of it, read-only. */
function Store({ on }: { on: boolean }) {
  const [rows, setRows] = useState<number[]>([0, 1, 2]);
  useEffect(() => {
    if (!on) return;
    let i = 3;
    const t = setInterval(() => setRows((r) => [...r.slice(-2), i++]), 1300);
    return () => clearInterval(t);
  }, [on]);
  return (
    <div className="w-[300px]">
      <div className="flex items-center gap-2.5 rounded-[12px] bg-surface px-3 py-2.5 shadow-[var(--shadow-card)] rim">
        <Database className="size-4 text-ember-text" />
        <p className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-ink-muted">~/Library/Group Containers/group.com.apple.usernoted/db2/db</p>
        <span className="rounded-full bg-well px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-ink-muted">RO</span>
      </div>
      <div className="mx-auto h-5 w-px bg-gradient-to-b from-line-strong/60 to-transparent" />
      <div className="relative h-[132px] space-y-1.5">
        <AnimatePresence initial={false}>
          {rows.map((r) => {
            const n = NOTES[r % NOTES.length];
            return (
              <motion.div
                key={r}
                layout
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="flex items-center gap-2 rounded-[10px] bg-surface px-2.5 py-2 font-mono text-[10.5px] rim"
              >
                <AppMark mark={n.mark} size={18} />
                <span className="w-[64px] shrink-0 truncate text-ink">{n.app}</span>
                <span className="min-w-0 flex-1 truncate text-ink-muted">{n.body}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** One notification dropping into its category. */
function Filing({ on }: { on: boolean }) {
  const order = [0, 4, 1, 5, 7, 3];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setI((x) => (x + 1) % order.length), 1800);
    return () => clearInterval(t);
  }, [on, order.length]);
  const n = NOTES[order[i]];
  const shown = ["codes", "money", "people", "urgent", "deliveries", "noise"] as const;
  return (
    <div className="w-[300px]">
      <div className="relative h-[70px]">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, y: 44, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="absolute inset-x-0 flex gap-2.5 rounded-[14px] bg-surface p-3 shadow-[var(--shadow-card)] rim"
          >
            <AppMark mark={n.mark} size={28} />
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-ink">{n.title}</p>
              <p className="truncate text-[12px] text-ink-muted">{n.body}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-1.5">
        {shown.map((k) => {
          const K = KINDS[k];
          const Ico = K.icon;
          const hit = n.kind === k;
          return (
            <div
              key={k}
              className={cn("flex h-[52px] flex-col justify-center gap-1 rounded-[10px] px-2.5 transition-all duration-300", hit ? "bg-surface rim" : "bg-transparent")}
              style={hit ? { boxShadow: `inset 0 0 0 1px ${K.color}, 0 6px 18px -8px ${K.color}` } : { boxShadow: "inset 0 0 0 0.5px var(--line)" }}
            >
              <Ico className="size-3.5" style={{ color: K.color }} />
              <span className="truncate text-[11.5px] font-medium text-ink">{K.title}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
