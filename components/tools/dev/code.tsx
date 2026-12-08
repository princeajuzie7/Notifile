"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** A code block with a copy button, for commands and snippets. */
export function CodeBlock({ code, label, className }: { code: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className={cn("overflow-hidden rounded-[14px] bg-well", className)}>
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">{label}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface px-3 text-[12.5px] font-medium text-ink shadow-[0_0_0_1px_var(--line)] transition-colors hover:bg-raised"
        >
          {done ? <Check className="size-3.5 text-ember-text" /> : <Copy className="size-3.5" />}
          {done ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="px-4 pt-2.5 pb-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** Static code for guides (server-safe, no copy button). */
export function Code({ children }: { children: string }) {
  return (
    <pre className="mt-5 overflow-x-auto rounded-[14px] bg-well px-4 py-3.5 font-mono text-[13px] leading-relaxed text-ink">
      <code>{children}</code>
    </pre>
  );
}
