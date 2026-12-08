import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { currentTier } from "@/lib/site";

export const alt = "Notifile: every notification, filed. Notification history and smart categories for Mac.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";


// The banners in the share card: one per category colour, stacked like the icon's cards.
const CARDS = [
  { who: "Chase", body: "Your sign-in code is 482 915", tag: "Codes", color: "#ffc647" },
  { who: "Tolu", body: "Are we still on for Saturday at 6?", tag: "People", color: "#6ea0ff" },
  { who: "PayPal", body: "You received $240.00 from Ada Obi", tag: "Money", color: "#4cd08a" },
];

export default async function Image() {
  const [iconFile, wallFile] = await Promise.all([readFile(join(process.cwd(), "assets/og-icon.png")), readFile(join(process.cwd(), "assets/og-wallpaper.jpg"))]);
  const icon = `data:image/png;base64,${iconFile.toString("base64")}`;
  const wall = `data:image/jpeg;base64,${wallFile.toString("base64")}`;
  const { tier } = currentTier();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0e0f15", color: "#f4f3f7" }}>
        <img src={wall} width={1200} height={630} alt="" style={{ position: "absolute", inset: 0, objectFit: "cover", opacity: 0.9 }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(14,15,21,.96) 0%, rgba(14,15,21,.85) 48%, rgba(14,15,21,.2) 100%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", width: 700 }}>
          <img src={icon} width={112} height={112} alt="" />
          <div style={{ marginTop: 34, fontSize: 82, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1, display: "flex", flexDirection: "column" }}>
            <span>Every notification,</span>
            <span style={{ color: "#fc841b" }}>filed.</span>
          </div>
          <div style={{ marginTop: 26, fontSize: 28, lineHeight: 1.35, color: "rgba(244,243,247,.7)" }}>Keeps what macOS deletes. Sorts it into smart categories. Stays on your Mac.</div>
          <div style={{ marginTop: 38, display: "flex", fontSize: 21, letterSpacing: "0.12em", color: "#ffa057" }}>{`FOR MAC · $${tier.price} ONCE · NO ACCOUNT`}</div>
        </div>
        <div style={{ position: "absolute", right: 60, top: 150, display: "flex", flexDirection: "column", gap: 14, width: 400 }}>
          {CARDS.map((c) => (
            <div
              key={c.who}
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "18px 20px",
                borderRadius: 22,
                background: "rgba(30,31,40,.78)",
                border: "1px solid rgba(255,255,255,.14)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 700 }}>
                <span>{c.who}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 500, color: "rgba(244,243,247,.75)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: 10, background: c.color }} />
                  {c.tag}
                </span>
              </div>
              <span style={{ marginTop: 6, fontSize: 19, color: "rgba(244,243,247,.72)" }}>{c.body}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
