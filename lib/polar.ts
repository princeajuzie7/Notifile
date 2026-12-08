// Polar's REST API, server side only (the token never reaches the browser or the Mac app).
const BASE = process.env.POLAR_SERVER === "sandbox" ? "https://sandbox-api.polar.sh/v1" : "https://api.polar.sh/v1";

export async function polar<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.POLAR_ACCESS_TOKEN}`, "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new Error(`Polar ${path}: ${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}
