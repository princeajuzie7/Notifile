import type { Kind } from "./categories";

/**
 * A port of Notifile/Store/Classifier.swift for the filing demo, so the page files text the way the app does.
 * Order matters: a code beats money (a bank's sign-in code is a code), money beats people.
 * Keep in step with the Swift rules.
 */

export type Step = { id: string; label: string; hit: boolean };
/** `clues` are the exact bits of the text that decided it; `appClue` means the sending app itself did. */
export type Filed = { kind: Kind; matters: boolean; code?: string; steps: Step[]; reason: string; clues: string[]; appClue: boolean };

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

const which = (s: string, words: string[]) => words.filter((w) => s.includes(w));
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
  const done = (kind: Kind, matters: boolean, reason: string, clues: string[] = [], appClue = false, code?: string): Filed => ({
    kind, matters, code, steps, reason, appClue,
    // One mark per clue: drop any that sits inside a longer one ("waiting" in "claude is waiting").
    clues: clues.filter((c, i, all) => c && !all.some((o, j) => j !== i && o.length > c.length && o.includes(c))),
  });

  const code = findCode(text);
  if (check("code", "A code near a code word", !!code)) {
    const digits = text.match(/(?:G-)?\d{3}[- ]?\d{3}|\d{4,8}/)?.[0] ?? "";
    // The plainest code word present, so "code" wins over "sign-in" when both are there.
    const word = ["code", "otp", "passcode", "pin", "verification", "verify", "2fa", "one-time", "one time", "login", "log in", "sign-in", "sign in", "security"]
      .find((w) => new RegExp(`\\b${w}\\b`).test(lower)) ?? "";
    return done("codes", true, `Found ${code} next to the word “${word}”.`, [digits, word], false, code);
  }

  const amountMatch = lower.match(/([$€£₦¥]\s?\d[\d,]*(\.\d+)?)|((usd|eur|gbp|ngn|cad|aud)\s?\d[\d,]*(\.\d+)?)|(\d[\d,]*(\.\d{2})?\s?(usd|eur|gbp|ngn|cad|aud)\b)/)?.[0];
  const moneyApp = hasApp(a, moneyApps);
  const moneyHits = which(lower, moneyWords);
  if (check("money", "An amount and a money word", moneyApp || (!!amountMatch && moneyHits.length > 0)))
    return done("money", true, moneyApp && !amountMatch ? `${app} is a bank or payment app.` : `An amount next to “${moneyHits[0] ?? "money"}”.`, [amountMatch ?? "", moneyHits[0] ?? ""], moneyApp);

  const deliveryHits = which(lower, delivery);
  if (check("delivery", "Parcels and couriers", deliveryHits.length > 0 || hasApp(a, deliveryApps)))
    return done("deliveries", false, "Reads like an order on its way.", [deliveryHits.sort((x, y) => y.length - x.length)[0] ?? ""], hasApp(a, deliveryApps));

  const soon = lower.match(/\b((starts|starting) )?in \d{1,2} ?(min|minutes)\b/)?.[0];
  const timeHits = which(lower, timeWords);
  if (check("time", "Meetings, reminders, deadlines", hasApp(a, timeApps) || timeHits.length > 0 || !!soon))
    return done("urgent", true, soon ? "Something starts in a few minutes." : "A meeting, reminder or deadline.", soon ? [soon] : [timeHits[0] ?? ""], hasApp(a, timeApps));

  const buildHits = which(lower, buildWords);
  if (check("builds", "Builds, deploys, agents", hasApp(a, buildApps) || buildHits.length > 0)) {
    const needHits = which(lower, ["failed", "error", "waiting", "needs your", "requires", "permission"]);
    return done("builds", needHits.length > 0, needHits.length ? `A build or agent ${needHits[0] === "waiting" ? "waiting on you" : "that needs you"}.` : "A build or deploy. It can wait.", [buildHits[0] ?? "", needHits[0] ?? ""], hasApp(a, buildApps));
  }

  const promoHits = which(lower, promo);
  if (check("promo", "Promotions and reactions", promoHits.length > 0)) {
    const clue = promoHits[0] === "% off" ? (lower.match(/\d+% off/)?.[0] ?? "% off") : promoHits[0];
    const reaction = ["liked your", "reacted", "trending"].includes(clue);
    return done("noise", false, `“${clue}” reads like ${reaction ? "a reaction" : "a promotion"}.`, [clue]);
  }

  if (check("people", "A person writing to you", hasApp(a, peopleApps))) {
    const tag = text.match(/#[\w-]+/)?.[0];
    const group = !!tag || / · /.test(text);
    return done("people", !group, group ? `${app} group chat${tag ? ` (${tag})` : ""}. Filed, but it can wait.` : `${app} message, written to you directly.`, [tag ?? ""], true);
  }

  if (check("noisy", "An app that's mostly noise", hasApp(a, noisyApps))) return done("noise", false, `${app} rarely needs you.`, [], true);

  return done("other", false, "Nothing special. Filed and searchable.");
}
