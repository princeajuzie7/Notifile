"use client";

import NumberFlow from "@number-flow/react";
import { useMacs } from "@/lib/macs";
import { checkoutUrl, currentTier } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AppleMark } from "./primitives";

// A springy spin for the digits, like a card settling onto its stack.
export const SPIN = { duration: 750, easing: "linear(0, 0.6 12%, 1.03 30%, 1.01 45%, 1)" };

/** The one ember element: ember fill, graphite text (never white), a rim of light. Follows the Mac count picked in the pricing card. */
export function BuyButton({ compact, className }: { compact?: boolean; className?: string }) {
  const macs = useMacs();
  const { tier } = currentTier();
  const total = tier.price * macs;
  return (
    <a
      href={checkoutUrl(macs)}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-ember font-semibold whitespace-nowrap text-on-ember transition-transform active:translate-y-px",
        "shadow-[inset_0_1px_0_rgba(255,255,255,.38),inset_0_0_0_1px_rgba(255,255,255,.14),var(--shadow-glow)]",
        compact ? "h-9 px-4 text-[13.5px]" : "h-12 px-6 text-[16px]",
        className,
      )}
    >
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <AppleMark className={compact ? "h-[14px] -translate-y-px" : "h-[17px] -translate-y-px"} />
      <span className="relative">
        {compact ? (
          <>
            <span className="max-sm:hidden">{macs > 1 ? `Get ${macs} Macs` : "Get Notifile"}</span>
            <span className="sm:hidden">Get</span>
          </>
        ) : macs > 1 ? (
          `Get Notifile on ${macs} Macs for`
        ) : (
          "Get Notifile for"
        )}{" "}
        <NumberFlow value={total} prefix="$" className="tabular" spinTiming={SPIN} />
      </span>
    </a>
  );
}
