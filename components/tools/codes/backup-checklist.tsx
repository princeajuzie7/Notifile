"use client";

import { Check, Printer, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Answer, Table } from "@/components/seo";
import { useStored } from "@/lib/stored";
import { cn } from "@/lib/utils";
import { Figures, MenuPath, Panel, ToolGrid } from "../ui";

type Item = { id: string; title: string; how: React.ReactNode };

const SECTIONS: { title: string; text: string; items: Item[] }[] = [
  {
    title: "Get codes on more than one device",
    text: "So a lost or broken phone doesn't lock you out.",
    items: [
      {
        id: "forwarding",
        title: "Forward texts from your iPhone to your Mac",
        how: (
          <>
            On iPhone: <MenuPath parts={["Settings", "Apps", "Messages", "Text Message Forwarding"]} />, then turn on your Mac. SMS codes then reach your Mac too.
          </>
        ),
      },
      {
        id: "icloud-messages",
        title: "Turn on Messages in iCloud",
        how: (
          <>
            On iPhone: <MenuPath parts={["Settings", "your name", "iCloud", "Messages"]} />. Your message history, codes included, syncs to your other Apple devices.
          </>
        ),
      },
      {
        id: "trusted-number",
        title: "Add a second trusted phone number to your Apple Account",
        how: (
          <>
            <MenuPath parts={["Settings", "your name", "Sign-In & Security", "Two-Factor Authentication"]} />. Add a number you can reach if your own phone is lost,
            like a partner&apos;s.
          </>
        ),
      },
    ],
  },
  {
    title: "Move off text messages where you can",
    text: "Texts can be intercepted or redirected by SIM swaps. App-based methods can't.",
    items: [
      {
        id: "authenticator",
        title: "Use an authenticator app that backs up",
        how: "Apple Passwords, Google Authenticator, 1Password and others can sync codes across devices. Turn sync or backup on, so a new phone gets your codes back.",
      },
      {
        id: "passkeys",
        title: "Switch to passkeys for the accounts that offer them",
        how: "Passkeys sign you in with Face ID or Touch ID, sync through iCloud Keychain or your password manager, and can't be phished like codes can.",
      },
      {
        id: "carrier-pin",
        title: "Set a SIM PIN or port-out PIN with your carrier",
        how: "Ask your mobile carrier for a number transfer PIN. It makes it much harder for someone to move your number to their SIM.",
      },
    ],
  },
  {
    title: "Keep a way back in",
    text: "For the day every device is gone.",
    items: [
      {
        id: "recovery-codes",
        title: "Save recovery codes for your important accounts",
        how: "Google, Microsoft, GitHub, banks and most password managers give you one-time backup codes. Print them or store them somewhere safe and offline.",
      },
      {
        id: "recovery-contact",
        title: "Set up an Apple Account recovery contact or key",
        how: (
          <>
            <MenuPath parts={["Settings", "your name", "Sign-In & Security", "Account Recovery"]} />. A recovery contact can help you get back in if you&apos;re
            locked out.
          </>
        ),
      },
      {
        id: "email-recovery",
        title: "Check the recovery email and phone on your email account",
        how: "Your email account resets everything else, so make sure its own recovery details are current.",
      },
    ],
  },
];

const ALL = SECTIONS.flatMap((s) => s.items);
const EMPTY: { done: Record<string, boolean> } = { done: {} };

export function BackupChecklist() {
  const [state, setState] = useStored("notifile:2fa-checklist", EMPTY);
  const done = ALL.filter((i) => state.done[i.id]).length;
  const toggle = (id: string) => setState({ done: { ...state.done, [id]: !state.done[id] } });

  return (
    <ToolGrid>
      <Panel
        aside={
          <div className="flex gap-2 print:hidden">
            <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center gap-2 rounded-full bg-well px-3.5 text-[13px] font-medium text-ink hover:bg-line">
              <Printer className="size-4" /> Print
            </button>
            {done > 0 && (
              <button type="button" onClick={() => setState(EMPTY)} className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-[13px] text-ink-muted hover:text-ink">
                <RotateCcw className="size-3.5" /> Reset
              </button>
            )}
          </div>
        }
        title="Your checklist"
      >
        <div className="print:hidden">
          <Figures
            items={[
              { label: "Done", value: `${done} of ${ALL.length}`, ember: done === ALL.length },
              { label: "Left to do", value: ALL.length - done },
            ]}
          />
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-well" aria-hidden>
            <div className="h-full rounded-full bg-ember transition-[width] duration-300" style={{ width: `${(done / ALL.length) * 100}%` }} />
          </div>
        </div>

        <div className="mt-8 space-y-10">
          {SECTIONS.map((s) => (
            <section key={s.title}>
              <p className="text-[17px] font-semibold tracking-[-0.01em] text-ink">{s.title}</p>
              <p className="mt-0.5 text-[13.5px] text-ink-muted">{s.text}</p>
              <ul className="mt-4 space-y-1">
                {s.items.map((it) => {
                  const on = !!state.done[it.id];
                  return (
                    <li key={it.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => toggle(it.id)}
                        className="flex w-full gap-3.5 rounded-[14px] px-3 py-3 text-left transition-colors hover:bg-surface"
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex size-[22px] shrink-0 items-center justify-center rounded-full transition-colors",
                            on ? "bg-ember text-on-ember" : "shadow-[inset_0_0_0_1.5px_var(--line-strong)]",
                          )}
                        >
                          {on && <Check className="size-3.5" strokeWidth={3} />}
                        </span>
                        <span className="min-w-0">
                          <span className={cn("block text-[15px] font-medium", on ? "text-ink-muted line-through decoration-line-strong/60" : "text-ink")}>{it.title}</span>
                          <span className="mt-1 block text-[13.5px] leading-relaxed text-ink-muted">{it.how}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-8 text-[12.5px] leading-relaxed text-ink-muted print:hidden">Your ticks are saved in this browser only. Menu names are from recent versions of iOS and may differ slightly on yours.</p>
      </Panel>
    </ToolGrid>
  );
}

export function BackupChecklistGuide() {
  return (
    <>
      <Answer q="How do I keep getting 2FA codes if I lose my phone?">
        Get codes on more than one device before you need them: forward texts from your iPhone to your Mac, use an authenticator app that syncs or backs up, and save
        each account&apos;s recovery codes somewhere offline. Then a lost phone is an inconvenience, not a lockout.
      </Answer>

      <h2>Why losing your phone can lock you out</h2>
      <p>
        Two-factor authentication asks for something you know, your password, and something you have, usually your phone. If the only copy of that second factor is a
        single phone, losing it leaves you with no way to prove it&apos;s you. Account recovery then means waiting days, answering questions, or sometimes losing the
        account.
      </p>

      <h2>Which second factor to use</h2>
      <Table
        head={["Method", "If you lose your phone"]}
        rows={[
          ["Text message codes", "Lost unless texts also reach another device"],
          ["Authenticator app, no backup", "Lost"],
          ["Authenticator app with sync", "Back on your new phone"],
          ["Passkeys in iCloud Keychain", "Back on any of your Apple devices"],
          ["Printed recovery codes", "Work anywhere, once each"],
        ]}
      />

      <h2>An order that works</h2>
      <ol>
        <li>Start with the accounts that unlock everything else: your email, your Apple Account or Google account, and your password manager.</li>
        <li>Then your bank and payment apps, where a lockout costs the most.</li>
        <li>Then work, social and shopping accounts, whenever you next sign in to each.</li>
      </ol>
      <p>
        For each one, check which second factor it uses, add a backup where it offers one, and save its recovery codes. It takes a few minutes per account, and you only
        do it once.
      </p>

      <h2>Text message codes and SIM swaps</h2>
      <p>
        SMS codes are better than nothing, but they belong to your phone number, and a scammer who talks your carrier into moving that number to their SIM gets your
        codes too. A carrier PIN makes that harder, and moving important accounts to an authenticator app or passkeys removes the risk.
      </p>

      <h2>Codes on your Mac</h2>
      <p>
        With Text Message Forwarding on, SMS codes reach your Mac as notifications, then disappear when you clear them. <Link href="/">Notifile</Link> files each one
        in its Codes category and keeps it, so you can copy the latest code from the menu bar and check which codes arrived, and when.
      </p>
    </>
  );
}

export function BackupChecklistPreview() {
  return (
    <div className="w-[230px] space-y-2">
      {["Forward texts to your Mac", "Authenticator with backup", "Save recovery codes"].map((t, i) => (
        <p key={t} className="flex items-center gap-2.5 text-[13px]">
          <span className={cn("flex size-[18px] items-center justify-center rounded-full", i < 2 ? "bg-ember text-on-ember" : "shadow-[inset_0_0_0_1.5px_var(--line-strong)]")}>
            {i < 2 && <Check className="size-3" strokeWidth={3} />}
          </span>
          <span className={i < 2 ? "text-ink-muted line-through decoration-line-strong/60" : "text-ink"}>{t}</span>
        </p>
      ))}
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-well">
        <div className="h-full w-[66%] rounded-full bg-ember" />
      </div>
    </div>
  );
}
