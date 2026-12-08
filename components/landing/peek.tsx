import Image from "next/image";
import { AppMark, Brand, Chapter, Section } from "./primitives";

const APPS = ["whatsapp", "slack", "telegram", "instagram", "discord", "gmail"];

/** Reading in Notifile doesn't open the app, so the sender still sees Delivered, not Read. */
export function Peek() {
  return (
    <Section id="peek">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <Chapter n="09" kicker="Read without opening" title="Read every message here." soft="Nothing gets marked as read.">
            <p>
              The full message is already in the notification, so you can read it in Notifile without opening WhatsApp, Slack, Instagram or any other app. Because the app
              never opens, nothing is marked as read: no blue ticks, no &ldquo;Seen&rdquo;. Reply when you&apos;re ready.
            </p>
          </Chapter>

          <div className="mt-7 flex items-center gap-2">
            {APPS.map((b) => (
              <span key={b} className="flex size-10 items-center justify-center rounded-[12px] bg-raised rim">
                <Brand name={b} size={20} />
              </span>
            ))}
            <span className="ml-1 text-[13px] text-ink-muted">and any app that notifies</span>
          </div>

          <div className="mt-8 rounded-[18px] border border-line px-5 py-4">
            <p className="text-[13.5px] font-medium text-ink">Good to know</p>
            <ul className="mt-2 space-y-1.5 text-[13.5px] leading-relaxed text-ink-muted">
              <li>You see what the app put in its notification. Photos and voice notes show as &ldquo;Photo&rdquo; or &ldquo;Voice message&rdquo;.</li>
              <li>Muted chats don&apos;t send notifications, so they won&apos;t be here.</li>
              <li>If an app is set to hide message previews, you&apos;ll only see who it&apos;s from.</li>
            </ul>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* what Tolu sees */}
          <div className="overflow-hidden rounded-[24px] border border-line bg-raised">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <span className="flex size-[26px] items-center justify-center rounded-full bg-[#25d366]/15 font-display text-[12px] font-bold text-[#25d366]">T</span>
              <div>
                <p className="text-[13.5px] font-semibold text-ink">Tolu&apos;s phone</p>
                <p className="text-[11px] text-ink-faint">WhatsApp · chat with you</p>
              </div>
            </div>
            <div className="flex h-[260px] flex-col justify-end gap-2 p-4">
              <p className="ml-auto w-fit max-w-[90%] rounded-[14px] rounded-br-[5px] bg-[#d9fdd3] px-3 py-2 text-[13.5px] text-[#111b21] dark:bg-[#005c4b] dark:text-[#e9edef]">
                Did you see the photos from Saturday? Also, are we still on for 6?
                <span className="mt-1 flex items-center justify-end gap-1 text-[10.5px] text-[#667781] dark:text-[#8696a0]">
                  9:41 PM <Ticks />
                </span>
              </p>
              <p className="ml-auto text-[11.5px] text-ink-muted">
                Delivered, <span className="font-medium text-ink">not read</span>
              </p>
            </div>
          </div>

          {/* what you see */}
          <div className="overflow-hidden rounded-[24px] border border-line bg-raised">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Image src="/logo.png" unoptimized alt="" width={26} height={26} />
              <div>
                <p className="text-[13.5px] font-semibold text-ink">Your Mac</p>
                <p className="text-[11px] text-ink-faint">Notifile · People</p>
              </div>
            </div>
            <div className="flex h-[260px] flex-col justify-end gap-3 p-4">
              <div className="flex gap-3 rounded-[14px] bg-surface p-3 rim">
                <AppMark mark="whatsapp" size={30} />
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[13.5px] font-semibold text-ink">Tolu</p>
                    <span className="text-[11px] text-ink-faint">9:41 PM</span>
                  </div>
                  <p className="mt-0.5 text-[13.5px] leading-snug text-ink">Did you see the photos from Saturday? Also, are we still on for 6?</p>
                </div>
              </div>
              <p className="text-[11.5px] text-ink-muted">
                Read in full. <span className="font-medium text-ink">WhatsApp never opened.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/** WhatsApp's double tick, grey: delivered, not read. */
function Ticks() {
  return (
    <svg viewBox="0 0 16 11" className="h-[10px] w-[15px]" aria-label="Delivered" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 6l3 3 6-7" />
      <path d="M6.5 8.5l.5.5 6-7" />
    </svg>
  );
}
