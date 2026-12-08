"use client";

import NumberFlow from "@number-flow/react";
import { ArrowDown, BatteryFull, Search, Wifi } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { KIND_ORDER, KINDS, NOTES, type Kind, type Note } from "@/lib/categories";
import { PRICING, currentTier } from "@/lib/site";
import { useScale, useVisible } from "@/lib/use-scale";
import { cn } from "@/lib/utils";
import { BuyButton, SPIN } from "./buy-button";
import { AppMark, AppleMark, BellGlyph } from "./primitives";

export function Hero() {
  const { tier, index } = currentTier();
  return (
    <section className="relative -mt-16 overflow-hidden pt-32 sm:pt-40">
      {/* the ember glow the bell's badge throws, and a dot field fading out from the top */}
      <div className="dot-field pointer-events-none absolute inset-x-0 top-0 h-[640px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_0%,black_15%,transparent_75%)]" />
      <div className="pointer-events-none absolute top-[-160px] left-1/2 h-[560px] w-[980px] -translate-x-1/2 rounded-full bg-ember/20 blur-[130px] dark:bg-ember/15" />

      <div className="relative mx-auto max-w-[1200px] px-4 text-center sm:px-6">
        <div className="mx-auto mb-8 flex justify-center">
          <div className="relative">
            <span className="absolute inset-2 rounded-[28px] bg-ember/40 blur-2xl" />
            <Image src="/logo.png" unoptimized alt="Notifile" width={112} height={112} priority className="relative size-[96px] sm:size-[112px]" />
          </div>
        </div>

        <h1 className="mx-auto max-w-[980px] font-display text-[52px] leading-[0.98] font-bold tracking-[-0.05em] text-balance text-ink sm:text-[92px]">
          Every notification, <span className="ember-gradient">filed.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-[660px] text-[17.5px] leading-relaxed text-pretty text-ink-muted sm:text-[19.5px]">
          macOS deletes your notifications after a few days, and the moment you clear one. Notifile keeps every one, files it into Codes, Money, People and
          more, and shows you what actually needs you. No account. Nothing leaves your Mac.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <BuyButton />
          <a href="#why" className="inline-flex h-12 items-center gap-2 rounded-full bg-well px-6 text-[16px] font-medium text-ink transition-colors hover:bg-line">
            See what macOS forgets <ArrowDown className="size-4" />
          </a>
        </div>

        <p className="mt-6 font-mono text-[12.5px] text-ink-muted tabular">
          <span className="font-semibold text-ember-text">
            ${tier.price} for the first {tier.seats}
          </span>
          {PRICING.tiers.slice(index + 1).map((x) => (
            <span key={x.price}> · then ${x.price}</span>
          ))}{" "}
          · one-time payment
        </p>
      </div>

      <DesktopStage />
    </section>
  );
}

// The stage is drawn at one size and scaled to fit, so every position inside it is exact.
const W = 1120;
const H = 690;
const WIN = { x: 40, y: 58, w: 690, h: 590 };
const SIDE = 214;
const ROW = 33;
const ROW0 = 172; // first category row, from the window top
const BANNER = { x: W - 360 - 22, y: 46, w: 360 };

const START: Record<Kind, number> = { people: 16, codes: 2, money: 5, urgent: 1, deliveries: 3, builds: 5, noise: 20, other: 10 };
const CYCLE = 2900;

type Filed = Note & { id: number };

/** A Mac on the Notifile wallpaper: banners land, Notifile files each one into its category, macOS forgets, Notifile keeps. */
function DesktopStage() {
  const { ref, scale } = useScale<HTMLDivElement>(W);
  const { ref: seenRef, visible } = useVisible<HTMLDivElement>(0.2);
  const reduce = useReducedMotion();
  const [counts, setCounts] = useState(START);
  const [list, setList] = useState<Filed[]>(() => NOTES.slice(3, 9).map((n, i) => ({ ...n, id: -i - 1 })));
  const [banner, setBanner] = useState<{ note: Filed; phase: "in" | "fly" } | null>(null);
  const [flash, setFlash] = useState<Kind | null>(null);
  const [kept, setKept] = useState(9527);
  const [mattered, setMattered] = useState(17);
  const [held, setHeld] = useState(14);
  const [cleared, setCleared] = useState<number | null>(null);
  const [ticks, setTicks] = useState<{ at: number; m: boolean }[]>(SEED_TICKS);
  const n = useRef(0);

  useEffect(() => {
    if (!visible) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const run = () => {
      const i = n.current++;
      const note: Filed = { ...NOTES[i % NOTES.length], id: i };
      setBanner({ note, phase: "in" });
      timers.push(setTimeout(() => setBanner({ note, phase: "fly" }), reduce ? 1200 : 1500));
      timers.push(
        setTimeout(() => {
          setBanner(null);
          setFlash(note.kind);
          setCounts((c) => ({ ...c, [note.kind]: c[note.kind] + 1 }));
          setList((l) => [note, ...l].slice(0, 7));
          setKept((k) => k + 1);
          if (note.matters) setMattered((m) => m + 1);
          setTicks((t) => [...t, { at: Math.min(0.985, 0.93 + (i % 8) * 0.007), m: note.matters }].slice(-60));
          // Every few notifications macOS clears its own store; Notifile still has them.
          if (i % 4 === 3) {
            const gone = 6 + (i % 5);
            setCleared(gone);
            setHeld((h) => Math.max(3, h + 1 - gone));
            timers.push(setTimeout(() => setCleared(null), 2200));
          } else setHeld((h) => h + 1);
        }, reduce ? 1300 : 2150),
      );
      timers.push(setTimeout(() => setFlash(null), 2900));
    };
    run();
    const loop = setInterval(run, CYCLE);
    return () => {
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [visible, reduce]);

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const target = (k: Kind) => ({ x: WIN.x + 26 - BANNER.x, y: WIN.y + ROW0 + KIND_ORDER.indexOf(k) * ROW + ROW / 2 - BANNER.y - 34 });

  return (
    <div ref={seenRef} className="relative mx-auto mt-16 max-w-[1200px] px-3 sm:mt-20 sm:px-6">
      <div className="pointer-events-none absolute inset-x-[10%] top-[20%] bottom-[-6%] rounded-full bg-ember/25 blur-[120px] dark:bg-ember/15" />
      <div
        ref={ref}
        className="relative overflow-hidden rounded-[14px] shadow-[0_0_0_0.5px_rgb(255_255_255/0.14),0_50px_100px_-30px_rgb(0_0_0/0.6)] sm:rounded-[22px]"
        style={{ height: H * scale }}
      >
        <div className="dark absolute top-0 left-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}>
          {/* wallpaper */}
          <div className="absolute inset-0 overflow-hidden bg-[#0b0b10]">
            <Image src="/wallpaper.webp" alt="" fill priority sizes="1200px" className="object-cover [animation:drift_22s_ease-in-out_infinite]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,transparent,rgb(0_0_0/0.35))]" />
          </div>

          <MenuBar ember={mattered > 0} />

          {/* The Notifile window */}
          <div className="absolute overflow-hidden rounded-[16px] shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_30px_70px_-20px_rgb(0_0_0/0.7)]" style={{ left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h }}>
            <div className="absolute inset-0 bg-[#0e0f15]/88 backdrop-blur-2xl" />
            <div className="relative flex h-full text-[#f4f3f7]">
              {/* sidebar */}
              <div className="relative h-full border-r border-white/[0.06] bg-white/[0.035]" style={{ width: SIDE }}>
                <div className="flex gap-[7px] px-4 pt-4">
                  {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                    <span key={c} className="size-3 rounded-full" style={{ background: c }} />
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 px-4">
                  <Image src="/logo.png" unoptimized alt="" width={22} height={22} />
                  <span className="text-[14px] font-bold">Notifile</span>
                </div>
                <div className="mt-3 space-y-px px-2 text-[13px]">
                  <SideRow label="Inbox" count={total} active />
                  <SideRow label="Matters" count={mattered} ember />
                </div>
                <p className="mt-2.5 px-4 text-[10.5px] font-semibold tracking-[0.06em] text-white/40 uppercase">Today</p>
                <div className="absolute inset-x-2" style={{ top: ROW0 }}>
                  {KIND_ORDER.map((k) => {
                    const K = KINDS[k];
                    const Ico = K.icon;
                    return (
                      <div key={k} className="relative flex items-center gap-2.5 rounded-[8px] px-2.5" style={{ height: ROW }}>
                        <AnimatePresence>
                          {flash === k && (
                            <motion.span
                              initial={{ opacity: 0.55 }}
                              animate={{ opacity: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.9 }}
                              className="absolute inset-0 rounded-[8px]"
                              style={{ background: `color-mix(in srgb, ${darkCat[k]} 35%, transparent)` }}
                            />
                          )}
                        </AnimatePresence>
                        <Ico className="relative size-[15px]" style={{ color: darkCat[k] }} />
                        <span className="relative flex-1 text-[13px]">{K.title}</span>
                        <span className="relative font-mono text-[11.5px] text-white/45 tabular">
                          <NumberFlow value={counts[k]} spinTiming={SPIN} />
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-white/[0.06] px-4 py-3 text-[11.5px]">
                  <span className="flex items-center gap-1.5 text-white/60">
                    <span className="size-1.5 animate-[breathe_1.6s_ease-in-out_infinite] rounded-full bg-[#fc841b]" /> Filing
                  </span>
                  <span className="font-mono text-white/45 tabular">
                    <NumberFlow value={kept} spinTiming={SPIN} /> kept
                  </span>
                </div>
              </div>

              {/* inbox */}
              <div className="relative min-w-0 flex-1">
                <div className="flex items-start justify-between px-5 pt-4">
                  <div>
                    <p className="text-[13px] font-semibold">Inbox</p>
                    <p className="text-[11.5px] text-white/45 tabular">
                      <NumberFlow value={total} /> today · <NumberFlow value={mattered} /> matter
                    </p>
                  </div>
                  <div className="flex h-7 w-[200px] items-center gap-1.5 rounded-[8px] bg-white/[0.07] px-2.5 text-[11.5px] whitespace-nowrap text-white/40">
                    <Search className="size-3" /> Search every notification
                  </div>
                </div>
                <p className="mt-5 px-5 text-[10.5px] font-semibold tracking-[0.06em] text-white/40 uppercase">Today</p>
                <div className="mt-1.5 px-2.5">
                  <AnimatePresence initial={false}>
                    {list.map((x) => (
                      <motion.div
                        key={x.id}
                        layout
                        initial={{ opacity: 0, y: -14, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="relative flex gap-3 rounded-[10px] px-2.5 py-[9px]"
                      >
                        <span className={cn("absolute top-[17px] left-[-2px] size-[6px] rounded-full", x.matters ? "bg-[#fc841b]" : "bg-transparent")} />
                        <AppMark mark={x.mark} size={30} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="truncate text-[13px] font-semibold">{x.title}</span>
                            <span className="shrink-0 text-[11px] text-white/40">{x.id >= 0 ? "now" : x.time}</span>
                          </div>
                          <p className="truncate text-[12.5px] text-white/70">{x.body}</p>
                          <p className="mt-0.5 text-[11px] text-white/40">
                            {x.app} · <span style={{ color: darkCat[x.kind] }}>{KINDS[x.kind].title}</span>
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#111219] to-transparent" />
              </div>
            </div>
          </div>

          {/* the day so far: every notification a tick, ember where it mattered */}
          <div className="banner-glass absolute rounded-[18px] p-4" style={{ left: BANNER.x, top: 300, width: BANNER.w }}>
            <div className="flex items-baseline justify-between">
              <p className="text-[12px] font-semibold text-white/85">Today</p>
              <p className="font-mono text-[10.5px] text-white/45 tabular">{ticks.length + 2} in · ember mattered</p>
            </div>
            <svg viewBox="0 0 328 70" className="mt-3 w-full" aria-hidden>
              <rect x={328 * 0.46} y="4" width={328 * 0.08} height="50" fill="#fff" opacity="0.05" rx="2" />
              <text x={328 * 0.5} y="2" textAnchor="middle" fontSize="8.5" fill="#fff" opacity="0.5" dominantBaseline="hanging" fontFamily="ui-monospace, monospace">
                1h 07m quiet
              </text>
              {ticks.map((t, i) => (
                <motion.line
                  key={i}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  style={{ originY: 1 }}
                  x1={t.at * 328}
                  x2={t.at * 328}
                  y1={t.m ? 14 : 26}
                  y2="54"
                  stroke={t.m ? "#fc841b" : "#fff"}
                  strokeOpacity={t.m ? 1 : 0.35}
                  strokeWidth="1.4"
                />
              ))}
              <line x1="0" x2="328" y1="54.5" y2="54.5" stroke="#fff" strokeOpacity="0.15" />
              {["9 AM", "12 PM", "3 PM", "6 PM", "9 PM"].map((l, i) => (
                <text key={l} x={18 + i * 74} y="67" fontSize="8" fill="#fff" opacity="0.4" fontFamily="ui-monospace, monospace">
                  {l}
                </text>
              ))}
            </svg>
          </div>

          {/* macOS forgets, Notifile keeps */}
          <div className="banner-glass absolute rounded-[18px] p-4" style={{ left: BANNER.x, top: 440, width: BANNER.w }}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-white/50">Notification Center holds</p>
                <p className="mt-1 font-display text-[34px] leading-none font-bold tracking-[-0.03em] text-white/80 tabular">
                  <NumberFlow value={held} spinTiming={SPIN} />
                </p>
              </div>
              <div>
                <p className="text-[11px] text-white/50">Notifile has kept</p>
                <p className="mt-1 font-display text-[34px] leading-none font-bold tracking-[-0.03em] text-[#ffa057] tabular">
                  <NumberFlow value={kept} spinTiming={SPIN} />
                </p>
              </div>
            </div>
            <div className="relative mt-3.5 h-7 overflow-hidden">
              <AnimatePresence mode="wait">
                {cleared ? (
                  <motion.p
                    key="c"
                    initial={{ y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -14, opacity: 0 }}
                    className="flex h-7 items-center gap-2 text-[12px] text-white/80"
                  >
                    <span className="rounded-full bg-[#ff6b5c]/20 px-2 py-0.5 font-mono text-[10.5px] text-[#ff8a7e]">−{cleared}</span>
                    macOS cleared {cleared}. Notifile still has them.
                  </motion.p>
                ) : (
                  <motion.p key="k" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="flex h-7 items-center text-[12px] text-white/50">
                    macOS keeps a few days. Notifile keeps them all.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* the banner */}
          <AnimatePresence>
            {banner && (
              <motion.div
                key={banner.note.id}
                // Glass never fades (Safari can leave backdrop-filter stuck at opacity 0): it slides in from off-stage and shrinks into its drawer.
                initial={{ x: 420 }}
                animate={
                  banner.phase === "in"
                    ? { x: 0, y: 0, scale: 1 }
                    : { ...target(banner.note.kind), scale: 0.06, transition: { duration: 0.62, ease: [0.55, 0, 0.75, 0.35] } }
                }
                exit={{ scale: 0, transition: { duration: 0 } }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                className="banner-glass absolute z-20 flex gap-3 rounded-[18px] p-3.5"
                style={{ left: BANNER.x, top: BANNER.y, width: BANNER.w, transformOrigin: "0% 50%" }}
              >
                <AppMark mark={banner.note.mark} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13.5px] font-semibold">{banner.note.title}</span>
                    <span className="text-[11px] text-white/50">now</span>
                  </div>
                  <p className="line-clamp-2 text-[13px] leading-snug text-white/80">{banner.note.body}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* where the filed banner lands: the category chip floats up beside the banner slot */}
          <AnimatePresence>
            {banner?.phase === "in" && (
              <motion.div
                key={`chip-${banner.note.id}`}
                initial={{ y: -6, scale: 0.9 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ scale: 0, transition: { duration: 0.1 } }}
                className="absolute z-20 flex items-center gap-2 text-[11.5px] text-white/85"
                style={{ left: BANNER.x + 6, top: BANNER.y + 100 }}
              >
                <span className="banner-glass flex h-6 items-center gap-1.5 rounded-full px-2.5">
                  <span className="size-1.5 rounded-full" style={{ background: darkCat[banner.note.kind] }} />
                  Filing to {KINDS[banner.note.kind].title}
                </span>
                {banner.note.matters && <span className="banner-glass flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[#ffa057]">● Matters</span>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Category marks as the dark theme draws them; the stage is always dark glass over the wallpaper.
const darkCat: Record<Kind, string> = {
  codes: "#ffc647",
  money: "#4cd08a",
  people: "#6ea0ff",
  deliveries: "#d9a066",
  builds: "#a98bff",
  urgent: "#ff6b5c",
  noise: "#8b8d9e",
  other: "#6b6d7c",
};

// A fixed day of ticks, so the ribbon draws the same every time.
const SEED_TICKS = Array.from({ length: 34 }, (_, i) => {
  const r = ((i * 7919) % 97) / 97;
  const at = 0.04 + (i / 34) * 0.86 + r * 0.02;
  return { at: at > 0.46 && at < 0.54 ? at + 0.09 : at, m: i % 4 === 1 };
});

function SideRow({ label, count, active, ember }: { label: string; count: number; active?: boolean; ember?: boolean }) {
  return (
    <div className={cn("flex h-[30px] items-center gap-2.5 rounded-[8px] px-2.5", active && "bg-white/[0.08]")}>
      {ember ? <span className="mx-[4px] size-[7px] rounded-full bg-[#fc841b]" /> : <span className="size-[15px] rounded-[4px] border border-white/40" />}
      <span className="flex-1">{label}</span>
      <span className={cn("font-mono text-[11.5px] tabular", ember ? "font-semibold text-[#ffa057]" : "text-white/45")}>
        <NumberFlow value={count} spinTiming={SPIN} />
      </span>
    </div>
  );
}

/** The macOS menu bar, with Notifile's bell among the status items. */
function MenuBar({ ember }: { ember: boolean }) {
  return (
    <div className="absolute inset-x-0 top-0 flex h-[30px] items-center gap-5 bg-black/25 px-4 text-[13px] text-white backdrop-blur-xl">
      <AppleMark className="h-[14px] -translate-y-px" />
      <span className="font-bold">Notifile</span>
      {["File", "Edit", "View", "Go", "Window", "Help"].map((m) => (
        <span key={m} className="text-white/90">
          {m}
        </span>
      ))}
      <div className="ml-auto flex items-center gap-4 text-white/90">
        <span className="relative flex items-center">
          <span className="absolute -inset-1.5 rounded-[6px] bg-white/15" />
          <BellGlyph dot={ember} className="relative size-[17px]" />
        </span>
        <Wifi className="size-[15px]" />
        <BatteryFull className="size-[19px]" />
        <span className="tabular">Fri 4 Dec 9:41</span>
      </div>
    </div>
  );
}
