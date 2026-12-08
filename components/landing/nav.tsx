"use client";

import { ArrowRight, ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FAMILY, NAV, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { BuyButton } from "./buy-button";

/** A slim strip above the nav: the other apps from the same desk (hover one for its pitch), and what's new on the right. */
export function FamilyBar() {
  const [hover, setHover] = useState<string | null>(null);
  return (
    <div className="relative z-[60] border-b border-line/70 bg-raised/60">
      <div className="mx-auto flex h-9 max-w-[1200px] items-center gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6">
        <span className="mr-2 hidden shrink-0 items-center gap-2 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-ink-muted uppercase sm:flex">
          <span className="relative flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-ember/60" />
            <span className="relative size-1.5 rounded-full bg-ember" />
          </span>
          My other products
        </span>
        {FAMILY.map((app) => (
          <a
            key={app.name}
            href={app.url}
            target="_blank"
            rel="noopener"
            onMouseEnter={() => setHover(app.name)}
            onMouseLeave={() => setHover(null)}
            className="group flex h-7 shrink-0 items-center gap-2 rounded-full pr-2.5 pl-1 text-[13px] font-medium text-ink transition-colors hover:bg-well"
          >
            <Image src={app.icon} alt="" width={20} height={20} className="size-5 rounded-[5px] object-cover" />
            {app.name}
            <AnimatePresence initial={false}>
              {hover === app.name && (
                <motion.span
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  className="overflow-hidden font-normal whitespace-nowrap text-ink-muted"
                >
                  <span className="pl-0.5">· {app.pitch}</span>
                </motion.span>
              )}
            </AnimatePresence>
            <ArrowUpRight className="size-3 text-ink-muted transition-transform group-hover:translate-x-px group-hover:-translate-y-px group-hover:text-ink" />
          </a>
        ))}
        <a href="#pricing" className="group ml-auto hidden h-7 shrink-0 items-center gap-2.5 rounded-full pr-2 pl-1 text-[13px] text-ink-muted transition-colors hover:bg-well hover:text-ink md:flex">
          <span className="rounded-full border border-ember/40 px-2 py-px font-mono text-[10.5px] font-semibold tracking-wide text-ember-text tabular">v{SITE.version}</span>
          <span>
            <span className="font-medium text-ink">Notifile 1.0</span> is out
          </span>
          <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", esc);
    wide.addEventListener("change", close);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      wide.removeEventListener("change", close);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        open ? "border-line bg-surface" : scrolled ? "border-line/60 bg-surface/65 backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-8 px-4 sm:px-6 lg:gap-10">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Notifile home">
          <Image src="/logo.png" unoptimized alt="" width={32} height={32} className="drop-shadow-[0_4px_12px_rgba(252,132,27,.35)]" priority />
          <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-ink">{SITE.name}</span>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex xl:gap-7">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-[14px] whitespace-nowrap text-ink-muted transition-colors hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <BuyButton compact />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-well lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-surface px-4 pt-2 pb-10 lg:hidden">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 text-[19px] font-medium tracking-[-0.01em] text-ink">
              {n.label}
            </a>
          ))}
          <BuyButton className="mt-6 w-full" />
        </nav>
      )}
    </header>
  );
}

function ThemeToggle() {
  const flip = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  };
  return (
    <button onClick={flip} aria-label="Toggle dark mode" className="flex size-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-well hover:text-ink">
      <Moon className="size-[17px] dark:hidden" />
      <Sun className="hidden size-[17px] dark:block" />
    </button>
  );
}
