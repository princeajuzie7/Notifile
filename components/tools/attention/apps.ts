/**
 * Apps the attention tools let you pick. `perDay` and `matters` are only a starting guess for the inputs (you change them),
 * never presented as statistics. `kind` drives the Wrapped position line and the quieting advice.
 */
export type AppKind = "chat" | "work" | "mail" | "social" | "media" | "dev";
export type App = { id: string; name: string; mark: string; perDay: number; matters: number; kind: AppKind };

export const APPS: App[] = [
  { id: "whatsapp", name: "WhatsApp", mark: "whatsapp", perDay: 40, matters: 40, kind: "chat" },
  { id: "telegram", name: "Telegram", mark: "telegram", perDay: 15, matters: 30, kind: "chat" },
  { id: "slack", name: "Slack", mark: "slack", perDay: 30, matters: 35, kind: "work" },
  { id: "teams", name: "Teams", mark: "teams", perDay: 20, matters: 40, kind: "work" },
  { id: "discord", name: "Discord", mark: "discord", perDay: 25, matters: 15, kind: "chat" },
  { id: "gmail", name: "Gmail", mark: "gmail", perDay: 20, matters: 25, kind: "mail" },
  { id: "outlook", name: "Outlook", mark: "outlook", perDay: 15, matters: 35, kind: "mail" },
  { id: "instagram", name: "Instagram", mark: "instagram", perDay: 12, matters: 5, kind: "social" },
  { id: "x", name: "X", mark: "x", perDay: 10, matters: 5, kind: "social" },
  { id: "linkedin", name: "LinkedIn", mark: "linkedin", perDay: 6, matters: 10, kind: "social" },
  { id: "tiktok", name: "TikTok", mark: "tiktok", perDay: 8, matters: 0, kind: "social" },
  { id: "youtube", name: "YouTube", mark: "youtube", perDay: 5, matters: 0, kind: "media" },
  { id: "spotify", name: "Spotify", mark: "spotify", perDay: 2, matters: 0, kind: "media" },
  { id: "github", name: "GitHub", mark: "github", perDay: 12, matters: 30, kind: "dev" },
  { id: "linear", name: "Linear", mark: "linear", perDay: 8, matters: 35, kind: "dev" },
  { id: "googlecalendar", name: "Calendar", mark: "googlecalendar", perDay: 5, matters: 80, kind: "work" },
];

export const appById = (id: string) => APPS.find((a) => a.id === id);

/** "whatsapp:40:30,slack:30" → [{ app, perDay, matters }]. Unknown ids are dropped. */
export function parsePicks(raw: string | null, fallback: string[]) {
  const parts = raw === null ? fallback.map((id) => id) : raw.split(",").filter(Boolean);
  const out: { app: App; perDay: number; matters: number }[] = [];
  for (const p of parts) {
    const [id, n, m] = p.split(":");
    const app = appById(id);
    if (!app || out.some((x) => x.app.id === id)) continue;
    const perDay = Number(n);
    const matters = Number(m);
    out.push({
      app,
      perDay: Number.isFinite(perDay) && n !== undefined && n !== "" ? Math.min(500, Math.max(0, Math.round(perDay))) : app.perDay,
      matters: Number.isFinite(matters) && m !== undefined && m !== "" ? Math.min(100, Math.max(0, Math.round(matters))) : app.matters,
    });
  }
  return out;
}

export const encodePicks = (picks: { app: App; perDay: number; matters: number }[], withMatters = true) =>
  picks.map((p) => (withMatters ? `${p.app.id}:${p.perDay}:${p.matters}` : `${p.app.id}:${p.perDay}`)).join(",");
