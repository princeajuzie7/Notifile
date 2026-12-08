import { Brand } from "./primitives";

const ROW = [
  "whatsapp", "slack", "telegram", "discord", "gmail", "outlook", "teams", "zoom", "googlecalendar", "github", "vercel", "linear",
  "figma", "notion", "stripe", "paypal", "claude", "openai", "cursor", "instagram", "x", "youtube", "spotify", "linkedin",
  "supabase", "trello", "asana", "loom", "googlemeet", "reddit",
];

/** Every app that notifies, scrolling past: Notifile files them all, whatever sent them. */
export function Marquee() {
  return (
    <div className="mx-auto mt-24 max-w-[1200px] px-4 sm:px-6">
      <p className="text-center font-mono text-[11.5px] font-semibold tracking-[0.16em] text-ink-muted uppercase">Files notifications from every app on your Mac</p>
      <div className="relative mt-7 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max animate-[marquee_60s_linear_infinite] gap-3 hover:[animation-play-state:paused]">
          {[...ROW, ...ROW].map((b, i) => (
            <span key={i} className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-raised rim" aria-hidden={i >= ROW.length}>
              <Brand name={b} size={26} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
