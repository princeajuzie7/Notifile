"use client";

import { Ban, Undo2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useVisible } from "@/lib/use-scale";
import { AppMark, Brand, Chapter, MacWindow, Section } from "./primitives";

/** A message arrives, the sender deletes it, the chat shows a hole, Notifile still has the words. Loops while on screen. */
export function Unsent() {
  const { ref, visible } = useVisible<HTMLDivElement>(0.4);
  const [step, setStep] = useState(0); // 0 arrives, 1 unsent, 2 kept
  useEffect(() => {
    if (!visible) return;
    const t = setInterval(() => setStep((s) => (s + 1) % 3), 2200);
    return () => clearInterval(t);
  }, [visible]);

  return (
    <Section id="unsent">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Chapter n="09" kicker="Unsent messages" title="They unsent it." soft="You still read it.">
            <p>
              When someone deletes a message after sending it, the chat shows a gap and macOS drops the notification. If the rest of the conversation is still there, Notifile
              knows the difference: it keeps the message and marks it <span className="font-semibold text-ink">Unsent</span>.
            </p>
            <p>Works with WhatsApp, Messages, Telegram and anything else that notifies. Turn it off in Settings any time.</p>
          </Chapter>
          <div className="mt-7 flex items-center gap-2">
            {["whatsapp", "telegram", "slack", "discord"].map((b) => (
              <span key={b} className="flex size-10 items-center justify-center rounded-[12px] bg-raised rim">
                <Brand name={b} size={20} />
              </span>
            ))}
            <span className="flex size-10 items-center justify-center overflow-hidden rounded-[12px]">
              <AppMark mark="messages" size={40} />
            </span>
          </div>
        </div>

        <div ref={ref} className="grid gap-3 sm:grid-cols-2">
          {/* the chat */}
          <div className="overflow-hidden rounded-[24px] border border-line bg-raised">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <AppMark mark="whatsapp" size={26} />
              <div>
                <p className="text-[13.5px] font-semibold text-ink">Tolu</p>
                <p className="text-[11px] text-ink-faint">WhatsApp</p>
              </div>
            </div>
            <div className="flex h-[280px] flex-col justify-end gap-2 p-4">
              <Bubble>Are we still on for Saturday?</Bubble>
              <AnimatePresence mode="wait">
                {step === 0 ? (
                  <motion.div key="m" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, filter: "blur(6px)", scale: 0.95 }}>
                    <Bubble>Honestly I&apos;d rather we skip the cinema and just do dinner</Bubble>
                  </motion.div>
                ) : (
                  <motion.div key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Bubble deleted>
                      <Ban className="mr-1.5 inline size-3.5 -translate-y-px" />
                      This message was deleted
                    </Bubble>
                  </motion.div>
                )}
              </AnimatePresence>
              <Bubble>I&apos;ll book the table for 6</Bubble>
            </div>
          </div>

          {/* Notifile */}
          <div className="overflow-hidden rounded-[24px] border border-line bg-raised">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Image src="/logo.png" unoptimized alt="" width={26} height={26} />
              <div>
                <p className="text-[13.5px] font-semibold text-ink">Notifile</p>
                <p className="text-[11px] text-ink-faint">People · Tolu</p>
              </div>
            </div>
            <div className="flex h-[280px] flex-col justify-end gap-3 p-4">
              <Row time="9:58 PM" text="Are we still on for Saturday?" />
              <motion.div
                animate={step >= 1 ? { boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--ember) 55%, transparent)" } : { boxShadow: "inset 0 0 0 0px transparent" }}
                className="rounded-[12px] bg-surface p-3"
              >
                <Row time="9:59 PM" text="Honestly I'd rather we skip the cinema and just do dinner" />
                <AnimatePresence>
                  {step >= 1 && (
                    <motion.span
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-ember-soft px-2 py-0.5 text-[11.5px] font-semibold text-ember-text"
                    >
                      <Undo2 className="size-3" /> Unsent · kept by Notifile
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
              <Row time="10:01 PM" text="I'll book the table for 6" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-24 grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:order-2">
          <Chapter n="10" kicker="The whole inbox" title="Search every notification" soft="you ever got.">
            <p>
              The Inbox holds everything, by day or by app. Codes are set in threes with a copy button. Group chats keep each sender. Refile one notification, or tell Notifile
              to always file an app a certain way.
            </p>
          </Chapter>
        </div>
        <MacWindow name="inbox" alt="Notifile's Inbox: every notification by day, with the Chase code 482 915 open and ready to copy" className="lg:order-1" />
      </div>
    </Section>
  );
}

function Bubble({ children, deleted }: { children: React.ReactNode; deleted?: boolean }) {
  return (
    <p
      className={
        deleted
          ? "w-fit max-w-[90%] rounded-[16px] rounded-bl-[5px] bg-surface px-3 py-2 text-[13px] text-ink-faint italic rim"
          : "w-fit max-w-[90%] rounded-[16px] rounded-bl-[5px] bg-surface px-3 py-2 text-[13.5px] text-ink rim"
      }
    >
      {children}
    </p>
  );
}

function Row({ time, text }: { time: string; text: string }) {
  return (
    <div className="flex gap-3 text-[13px]">
      <span className="w-14 shrink-0 font-mono text-[10.5px] leading-[19px] text-ink-faint tabular">{time}</span>
      <span className="text-ink">{text}</span>
    </div>
  );
}
