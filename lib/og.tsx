import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };

/** The share card for tool pages: graphite, the icon, one ember label, the name and the answer. */
export async function card({ kicker, title, sub, foot }: { kicker: string; title: string; sub: string; foot: string }) {
  const icon = `data:image/png;base64,${(await readFile(join(process.cwd(), "assets/og-icon.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 90px", color: "#f4f3f7", background: "#0e0f15" }}>
        <div style={{ position: "absolute", top: -220, right: -120, width: 760, height: 560, borderRadius: 999, background: "rgba(252,132,27,.16)", filter: "blur(120px)", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
          <img src={icon} width={76} height={76} alt="" />
          <div style={{ display: "flex", fontSize: 22, letterSpacing: "0.16em", color: "#ffa057", fontWeight: 600 }}>{kicker}</div>
        </div>
        <div style={{ marginTop: 44, fontSize: 76, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1.03, display: "flex", maxWidth: 1020 }}>{title}</div>
        <div style={{ marginTop: 22, fontSize: 31, color: "rgba(244,243,247,.62)", maxWidth: 960, display: "flex" }}>{sub}</div>
        <div style={{ marginTop: 48, display: "flex", fontSize: 21, letterSpacing: "0.14em", color: "#8b8c9a" }}>{foot}</div>
      </div>
    ),
    size,
  );
}
