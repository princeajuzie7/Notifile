"use client";

import { BatteryFull, Check, Wifi } from "lucide-react";
import Image from "next/image";
import { AppleMark, BellGlyph, Chapter, Section } from "./primitives";

export function MenuBarSection() {
  return (
    <Section id="menubar">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
        <div>
          <Chapter n="11" kicker="Menu bar" title="One click on the bell." soft="The latest code, ready to copy.">
            <p>
              The bell in your menu bar turns ember when something matters. Click it for today at a glance: what matters, every category as one bar, and the last code you
              were sent, so a sign-in never sends you hunting.
            </p>
          </Chapter>
          <ul className="mt-8 space-y-3 text-[15px] text-ink">
            {[
              "An ember dot on the bell when something matters",
              "The newest one-time code, one click to copy",
              "Opens at login, and the icon can be hidden",
              "Keyboard first: ⌘1 Brief to ⌘5 Recap, ⌘K to ask",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="flex size-5 items-center justify-center rounded-full bg-ember-soft">
                  <Check className="size-3 text-ember-text" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-line">
          <Image src="/wallpaper.webp" alt="" fill sizes="600px" className="object-cover object-right" />
          <div className="relative flex h-[30px] items-center gap-4 bg-black/30 px-4 text-[12.5px] text-white backdrop-blur-xl">
            <AppleMark className="h-[13px] -translate-y-px" />
            <span className="font-bold">Finder</span>
            <span className="hidden text-white/85 sm:inline">File</span>
            <span className="hidden text-white/85 sm:inline">Edit</span>
            <div className="ml-auto flex items-center gap-3.5">
              <span className="relative flex items-center">
                <span className="absolute -inset-1.5 rounded-[6px] bg-white/20" />
                <BellGlyph dot className="relative size-[16px]" />
              </span>
              <Wifi className="size-[14px]" />
              <BatteryFull className="size-[18px]" />
              <span className="tabular">9:41</span>
            </div>
          </div>
          <div className="relative flex justify-end px-4 pt-2 pb-8 sm:pr-14">
            <div className="w-[300px] overflow-hidden rounded-[16px] shadow-[0_0_0_0.5px_rgb(255_255_255/0.2),0_30px_60px_-20px_rgb(0_0_0/0.7)]">
              <Image src="/screens/menubar-dark.webp" alt="Notifile's menu bar panel: 17 matter, 62 came in today, the Chase code 482 915 ready to copy" width={680} height={1036} className="hidden h-auto w-full dark:block" />
              <Image src="/screens/menubar-light.webp" alt="Notifile's menu bar panel: 17 matter, 62 came in today, the Chase code 482 915 ready to copy" width={680} height={1036} className="block h-auto w-full dark:hidden" />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
