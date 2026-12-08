import type { Metadata } from "next";
import Image from "next/image";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

export default function Thanks() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-6 text-center">
      <Image src="/logo.png" unoptimized alt="" width={96} height={96} className="drop-shadow-[0_14px_34px_rgba(252,132,27,.4)]" />
      <h1 className="mt-8 font-display text-[44px] leading-[1.04] font-bold tracking-[-0.04em] text-ink">Filed under Money.</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">
        Thank you. Your licence key is on its way by email. Download Notifile, open it, paste the key, and allow Full Disk Access when it asks.
      </p>
      <a href={SITE.download} className="mt-8 inline-flex h-12 items-center rounded-full bg-ember px-6 text-[16px] font-semibold text-on-ember shadow-[var(--shadow-glow)]">
        Download Notifile
      </a>
      <p className="mt-6 text-[13.5px] text-ink-muted">
        No email after a few minutes? Check spam, or write to{" "}
        <a href={`mailto:${SITE.email}`} className="text-ink underline underline-offset-4">
          {SITE.email}
        </a>
        .
      </p>
    </main>
  );
}
