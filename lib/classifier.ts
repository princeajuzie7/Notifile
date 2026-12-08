import type { Kind } from "./categories";

/**
 * A port of Notifile/Store/Classifier.swift for the filing demo, so the page files text the way the app does.
 * Order matters: a code beats money (a bank's sign-in code is a code), money beats people.
 * Keep in step with the Swift rules.
 */

export type Step = { id: string; label: string; hit: boolean };
export type Filed = { kind: Kind; matters: boolean; code?: string; steps: Step[]; reason: string };

const delivery = ["out for delivery", "was delivered", "has been delivered", "shipped", "has shipped", "arriving", "tracking number", "your order", "your package", "parcel", "dispatched", "courier", "on its way", "delivery"];
const timeWords = ["starts now", "starting now", "starts in", "meeting", "reminder", "due today", "due tomorrow", "deadline", "is about to start", "event"];
const buildWords = ["build succeeded", "build failed", "deployed", "deployment", "pipeline", "tests passed", "tests failed", "pull request", "merged", "workflow run", "claude is waiting", "agent", "task completed", "finished running"];
const promo = ["% off", "sale", "discount", "deal", "offer", "limited time", "don't miss", "dont miss", "exclusive", "free trial", "subscribe", "new feature", "try now", "upgrade now", "update available", "earn", "reward", "points", "liked your", "reacted", "trending"];
const moneyWords = ["debit", "credit", "paid", "payment", "transaction", "transfer", "deposit", "withdraw", "balance", "charged", "refund", "received", "sent you", "purchase", "spent", "card"];

const peopleApps = ["whatsapp", "messages", "telegram", "signal", "slack", "discord", "teams", "messenger", "facetime", "mail", "outlook", "gmail"];
const moneyApps = ["paypal", "venmo", "cash app", "wise", "revolut", "monzo", "chase", "bank", "stripe"];
const deliveryApps = ["amazon", "ups", "fedex", "dhl", "usps", "uber eats", "doordash", "glovo", "chowdeck"];
const timeApps = ["calendar", "reminders", "clock", "fantastical", "zoom", "cron", "things"];
const buildApps = ["xcode", "iterm", "terminal", "github", "claude", "codex", "cursor", "vscode", "vercel", "linear", "warp", "ghostty", "docker", "testflight"];
const noisyApps = ["app store", "tips", "news", "tv", "music", "podcasts", "spotify", "instagram", "tiktok", "facebook", "x", "youtube", "chrome", "safari", "arc"];

const has = (s: string, words: string[]) => words.some((w) => s.includes(w));
const hasApp = (a: string, keys: string[]) => keys.some((k) => (k.length <= 2 ? a === k : a.includes(k)));

/** A one-time code near a code word: "Your code is 482915", "G-482915", "482-915 is your PIN". */
export function findCode(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (!/\b(code|otp|verification|verify|passcode|pin|2fa|one-time|one time|log ?in|sign[- ]in|security)\b/.test(lower)) return;
  const m = text.match(/(?<![\d$€£₦])(?<!\d[.,])(?:G-)?(\d{3}[- ]?\d{3}|\d{4,8})(?!\d|[.,]\d|%)/);
  if (!m) return;
  const digits = m[1].replace(/\D/g, "");
  const n = Number(digits);
  if (digits.length === 4 && n >= 1990 && n <= 2100) return;
  return digits.length === 6 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits;
}

export function file(app: string, text: string): Filed {
  const lower = text.toLowerCase();
  const a = app.toLowerCase().trim();
  const steps: Step[] = [];
  const check = (id: string, label: string, hit: boolean) => (steps.push({ id, label, hit }), hit);
  const done = (kind: Kind, matters: boolean, reason: string, code?: string): Filed => ({ kind, matters, code, steps, reason });

  const code = findCode(text);
  if (check("code", "A code near a code word", !!code)) return done("codes", true, `Found ${code} next to a code word.`, code);

  const amount = /([$€£₦¥]\s?\d)|((usd|eur|gbp|ngn|cad|aud)\s?\d)|(\d[\d,]*(\.\d{2})?\s?(usd|eur|gbp|ngn|cad|aud)\b)/.test(lower);
  const moneyApp = hasApp(a, moneyApps);
  if (check("money", "An amount and a money word", moneyApp || (amount && has(lower, moneyWords))))
    return done("money", true, moneyApp ? `${app} is a money app.` : "An amount next to a word like paid, debit or received.");

  if (check("delivery", "Parcels and couriers", has(lower, delivery) || hasApp(a, deliveryApps)))
    return done("deliveries", false, "Reads like an order on its way.");

  const soon = /\bin \d{1,2} ?(min|minutes)\b/.test(lower);
  if (check("time", "Meetings, reminders, deadlines", hasApp(a, timeApps) || has(lower, timeWords) || soon))
    return done("urgent", true, soon ? "Something starts in a few minutes." : "A meeting, reminder or deadline.");

  if (check("builds", "Builds, deploys, agents", hasApp(a, buildApps) || has(lower, buildWords))) {
    const needs = has(lower, ["failed", "error", "waiting", "needs your", "requires", "permission"]);
    return done("builds", needs, needs ? "A build or agent that needs you." : "A build or deploy. It can wait.");
  }

  if (check("promo", "Promotions and reactions", has(lower, promo))) return done("noise", false, "A promotion, reaction or nag.");

  if (check("people", "A person writing to you", hasApp(a, peopleApps))) {
    const group = lower.includes("#") || / · /.test(text);
    return done("people", !group, group ? "A group chat. Filed, but it can wait." : "Someone writing to you directly.");
  }

  if (check("noisy", "An app that's mostly noise", hasApp(a, noisyApps))) return done("noise", false, `${app} rarely needs you.`);

  return done("other", false, "Nothing special. Filed and searchable.");
}
