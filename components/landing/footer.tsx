import Image from "next/image";
import { DEVELOPER, FAMILY, NAV, SITE } from "@/lib/site";
import { TOOLS } from "@/lib/tools";
import { BuyButton } from "./buy-button";
import { Brand } from "./primitives";

// The tools worth a footer link on every page; the rest live on /tools.
const FEATURED_TOOLS = [
  "mac-notification-history",
  "deleted-whatsapp-message-checker",
  "read-without-seen",
  "notification-cost-calculator",
  "verification-code-scam-checker",
  "scam-text-checker",
  "notification-wrapped",
  "macos-notification-preview",
];

export function Footer() {
  return (
    <footer className="mt-40 overflow-hidden border-t border-line">
      {/* last call */}
      <div className="relative">
        <div className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-ember/15 blur-[120px]" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col items-center px-6 pt-24 text-center">
          <Image src="/logo.png" unoptimized alt="" width={96} height={96} className="drop-shadow-[0_14px_34px_rgba(252,132,27,.4)]" />
          <h2 className="mt-8 max-w-2xl font-display text-[40px] leading-[1.04] font-bold tracking-[-0.04em] text-ink sm:text-[54px]">
            The next code you need is already filed.
          </h2>
          <p className="mt-4 text-[16px] text-ink-muted">Every notification, kept and sorted, from the minute you install it.</p>
          <BuyButton className="mt-8" />
        </div>
      </div>

      <div className="mx-auto mt-28 grid max-w-[1200px] gap-10 px-6 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1.25fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/logo.png" unoptimized alt="" width={26} height={26} />
            <span className="font-display text-[16px] font-bold text-ink">{SITE.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-ink-muted">{SITE.tagline} Notification history, smart categories and attention insights for Mac.</p>
          <div className="mt-7">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-ink-muted">MADE BY</p>
            <p className="mt-1.5 text-[15px] font-semibold text-ink">{DEVELOPER.name}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEVELOPER.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener me"
                  aria-label={`${DEVELOPER.name} on ${s.name}`}
                  className="flex h-9 items-center gap-2 rounded-full bg-raised pr-3.5 pl-1 text-[12.5px] text-ink-muted transition-colors hover:bg-well hover:text-ink"
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-surface shadow-[0_0_0_1px_var(--line)]">
                    <Brand name={s.brand} size={13} />
                  </span>
                  <span className="font-mono">{s.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
        <Column title="Notifile" links={NAV.filter((n) => n.href !== "/tools").map((n) => ({ href: n.href, label: n.label }))} />
        <Column
          title="Free tools"
          links={[
            ...FEATURED_TOOLS.map((slug) => TOOLS.find((t) => t.slug === slug))
              .filter((t) => t !== undefined)
              .map((t) => ({ href: `/tools/${t.slug}`, label: t.name })),
            { href: "/tools", label: `All ${TOOLS.length} free tools` },
          ]}
        />
        <Column
          title="Support"
          links={[
            { href: SITE.download, label: "Download" },
            { href: `mailto:${SITE.email}`, label: "Email" },
            { href: "/#privacy", label: "What stays on your Mac" },
            { href: "/terms", label: "Terms" },
            { href: "/llms.txt", label: "llms.txt" },
          ]}
        />
        <div>
          <p className="text-[14px] font-semibold text-ink">My other products</p>
          <ul className="mt-4 space-y-2.5 text-[14px] text-ink-muted">
            {FAMILY.map((a) => (
              <li key={a.name}>
                <a href={a.url} target="_blank" rel="noopener" className="flex items-center gap-2 transition-colors hover:text-ink">
                  <Image src={a.icon} alt="" width={16} height={16} className="rounded-[4px]" />
                  {a.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-14 flex max-w-[1200px] flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-8 text-[13px] text-ink-muted">
        <span>
          © {new Date().getFullYear()} {SITE.name}. Made on a Mac, for Macs.
        </span>
        <span className="text-[12px]">Not affiliated with Apple. Mac and macOS are trademarks of Apple Inc.</span>
      </div>
    </footer>
  );
}

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="text-[14px] font-semibold text-ink">{title}</p>
      <ul className="mt-4 space-y-2.5 text-[14px] text-ink-muted">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className="transition-colors hover:text-ink">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
