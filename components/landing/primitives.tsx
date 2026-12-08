import Image from "next/image";
import { KINDS, type Kind } from "@/lib/categories";
import { cn } from "@/lib/utils";

/** Brand mark from svgl.app (public/brands). Light/dark variants swap with the theme, unless `onLight` pins the dark-ink one for a white tile. */
export function Brand({ name, size = 18, className, onLight }: { name: string; size?: number; className?: string; onLight?: boolean }) {
  const themed = ["github", "x", "vercel", "openai", "threads", "tiktok", "cursor"].includes(name);
  if (themed && onLight) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/brands/${name}-light.svg`} alt="" width={size} height={size} className={cn("shrink-0", className)} />;
  }
  if (themed) {
    return (
      <span className={cn("relative inline-block shrink-0", className)} style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/brands/${name}-light.svg`} alt="" width={size} height={size} className="absolute inset-0 dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/brands/${name}-dark.svg`} alt="" width={size} height={size} className="absolute inset-0 hidden dark:block" />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/brands/${name}.svg`} alt="" width={size} height={size} className={cn("shrink-0", className)} />;
}

/** Built-in marks for senders svgl doesn't carry: Apple's own apps and a couple of stores, drawn here. */
function BuiltIn({ name, size }: { name: string; size: number }) {
  switch (name) {
    case "messages":
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
          <defs>
            <linearGradient id="msg-g" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#6df36a" />
              <stop offset="1" stopColor="#0bbf2f" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14.5" fill="url(#msg-g)" />
          <path d="M32 14c-11.6 0-21 7.5-21 16.8 0 5.4 3.2 10.2 8.2 13.3-.5 2.8-2 5.5-4.4 7.5 4.4-.2 8.2-1.8 11-4.2 2 .5 4 .7 6.2.7 11.6 0 21-7.5 21-16.8S43.6 14 32 14Z" fill="#fff" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
          <rect width="64" height="64" rx="14.5" fill="#fff" />
          <rect x=".5" y=".5" width="63" height="63" rx="14" fill="none" stroke="#000" strokeOpacity=".08" />
          <text x="32" y="22" textAnchor="middle" fontSize="11" fontWeight="600" fill="#ff3b30" fontFamily="-apple-system, system-ui, sans-serif">
            FRI
          </text>
          <text x="32" y="51" textAnchor="middle" fontSize="30" fontWeight="300" fill="#1c1c1e" fontFamily="-apple-system, system-ui, sans-serif">
            4
          </text>
        </svg>
      );
    case "amazon":
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
          <rect width="64" height="64" rx="14.5" fill="#232f3e" />
          <path d="M18 27h28v19a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V27Z" fill="#c8915a" />
          <path d="M16 22h32v6H16z" fill="#e0a86c" />
          <path d="M29 22h6v8l-3-1.6-3 1.6z" fill="#f4d8b4" />
          <path d="M20 40c7 4.5 17 4.5 24 0" stroke="#ff9900" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M41 37.5l3.4 2.4-3.6 1.8" stroke="#ff9900" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "terminal":
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
          <rect width="64" height="64" rx="14.5" fill="#1d1e24" />
          <rect x=".5" y=".5" width="63" height="63" rx="14" fill="none" stroke="#fff" strokeOpacity=".14" />
          <text x="14" y="38" fontSize="18" fontWeight="700" fill="#4cd08a" fontFamily="ui-monospace, Menlo, monospace">
            $|
          </text>
        </svg>
      );
    default:
      return null;
  }
}

const BUILT_IN = new Set(["messages", "calendar", "amazon", "terminal"]);

/** An app's icon as it sits beside a notification: a rounded tile with the mark inside, or a monogram when there's no mark. */
export function AppMark({ mark, name, size = 32, className }: { mark?: string; name?: string; size?: number; className?: string }) {
  const r = size * 0.24;
  if (mark && BUILT_IN.has(mark)) {
    return (
      <span className={cn("inline-flex shrink-0 overflow-hidden", className)} style={{ width: size, height: size, borderRadius: r }}>
        <BuiltIn name={mark} size={size} />
      </span>
    );
  }
  if (mark) {
    return (
      // A white tile, the way macOS draws most app icons, so it sits beside the full-colour ones without a box around it.
      // The hairline only shows on white pages; on dark the tile's own edge is enough.
      <span
        className={cn("inline-flex shrink-0 items-center justify-center bg-white shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.1)] dark:shadow-none", className)}
        style={{ width: size, height: size, borderRadius: r }}
      >
        <Brand name={mark} size={Math.round(size * 0.58)} onLight />
      </span>
    );
  }
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center bg-well font-display font-bold text-ink-muted", className)}
      style={{ width: size, height: size, borderRadius: r, fontSize: size * 0.42 }}
    >
      {(name ?? "?").slice(0, 1)}
    </span>
  );
}

/** "01" chapter marker + headline, the way every section opens. `soft` continues the sentence in muted ink, like the app's Headline. */
export function Chapter({
  n,
  kicker,
  title,
  soft,
  children,
  className,
  center,
}: {
  n: string;
  kicker?: string;
  title: React.ReactNode;
  soft?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  center?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center", className)}>
      <p className={cn("flex items-center gap-2.5 font-mono text-[12.5px] font-semibold tracking-wider text-ember-text tabular", center && "justify-center")}>
        {n}
        {kicker && (
          <>
            <span className="h-px w-6 bg-line-strong/50" />
            <span className="tracking-[0.14em] text-ink-muted uppercase">{kicker}</span>
          </>
        )}
      </p>
      <h2 className="mt-5 font-display text-[38px] leading-[1.04] font-bold tracking-[-0.035em] text-balance text-ink sm:text-[52px]">
        {title} {soft && <span className="text-ink-muted/80">{soft}</span>}
      </h2>
      {children && <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-pretty text-ink-muted">{children}</div>}
    </div>
  );
}

/** Category label with its mark: a dot or the icon in the category colour; the word stays ink. */
export function KindChip({ kind, count, icon, className }: { kind: Kind; count?: number; icon?: boolean; className?: string }) {
  const k = KINDS[kind];
  const Ico = k.icon;
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full bg-glass px-2.5 text-[12.5px] font-medium text-ink rim", className)}>
      {icon ? <Ico className="size-3.5" style={{ color: k.color }} /> : <span className="size-2 rounded-full" style={{ background: k.color }} />}
      {k.title}
      {count !== undefined && <span className="font-mono text-[11.5px] text-ink-muted tabular">{count}</span>}
    </span>
  );
}

/** The ember "matters" dot. Glows; use once per view. */
export function MattersDot({ className }: { className?: string }) {
  return <span className={cn("inline-block size-2 rounded-full bg-ember shadow-[0_0_10px_var(--ember)]", className)} />;
}

/** A macOS window around a real screenshot from the app, light and dark. */
export function MacWindow({ name, alt, className, priority }: { name: string; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden rounded-[14px] bg-surface shadow-[0_0_0_0.5px_var(--line-strong),0_40px_80px_-30px_rgb(0_0_0/0.55)] sm:rounded-[18px]", className)}>
      <Image src={`/screens/${name}-light.webp`} alt={alt} width={1920} height={1230} priority={priority} sizes="(max-width: 1200px) 100vw, 1150px" className="block h-auto w-full dark:hidden" />
      <Image src={`/screens/${name}-dark.webp`} alt={alt} width={1920} height={1230} priority={priority} sizes="(max-width: 1200px) 100vw, 1150px" className="hidden h-auto w-full dark:block" />
    </div>
  );
}

/** Notifile's bell, as a template glyph for the menu bar and small marks. */
export function BellGlyph({ className, dot }: { className?: string; dot?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 3.2c-3.3 0-5.6 2.5-5.6 5.8v3.6L4.7 15.4c-.4.7.1 1.6.9 1.6h12.8c.8 0 1.3-.9.9-1.6l-1.7-2.8V9c0-3.3-2.3-5.8-5.6-5.8Z" fill="currentColor" />
      <path d="M9.6 18.4a2.5 2.5 0 0 0 4.8 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {dot && <circle cx="18.2" cy="5.6" r="3.4" fill="#fc841b" stroke="#0e0f15" strokeWidth="1.4" />}
    </svg>
  );
}

export function AppleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 814 1000" className={className} fill="currentColor" aria-hidden="true">
      <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-163.9-39.5c-77.9 0-105.8 40.6-162.9 40.6s-105.1-57-155.5-127.5C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 139.5-71.3z" />
    </svg>
  );
}

/** Section wrapper: one width, one rhythm. */
export function Section({ id, children, className }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-32 sm:px-6 sm:pt-40", className)}>
      {children}
    </section>
  );
}
