import { Banknote, Clock, Hammer, Inbox, Key, Package, User, VolumeX, type LucideIcon } from "lucide-react";

/** Smart categories, as in Notifile/Design/Theme.swift (Kind). Colour marks dots, icons and rules only. */
export type Kind = "people" | "codes" | "money" | "urgent" | "deliveries" | "builds" | "noise" | "other";

export const KINDS: Record<Kind, { title: string; blurb: string; icon: LucideIcon; color: string; matters: boolean }> = {
  codes: { title: "Codes", blurb: "Sign-in and verification codes", icon: Key, color: "var(--cat-codes)", matters: true },
  money: { title: "Money", blurb: "Payments, transfers and card alerts", icon: Banknote, color: "var(--cat-money)", matters: true },
  people: { title: "People", blurb: "Real people writing to you", icon: User, color: "var(--cat-people)", matters: true },
  urgent: { title: "Time-sensitive", blurb: "Meetings, reminders and deadlines", icon: Clock, color: "var(--cat-urgent)", matters: true },
  deliveries: { title: "Deliveries", blurb: "Orders, parcels and couriers", icon: Package, color: "var(--cat-deliveries)", matters: false },
  builds: { title: "Builds & Agents", blurb: "Builds, deploys and coding agents", icon: Hammer, color: "var(--cat-builds)", matters: false },
  noise: { title: "Noise", blurb: "Promotions, reactions and nags", icon: VolumeX, color: "var(--cat-noise)", matters: false },
  other: { title: "Everything else", blurb: "Filed, nothing special", icon: Inbox, color: "var(--cat-other)", matters: false },
};

export const KIND_ORDER: Kind[] = ["people", "codes", "money", "urgent", "deliveries", "builds", "noise", "other"];

/** A notification as the demos show it. `mark` is a brand in public/brands or a built-in tile (see AppMark). */
export type Note = {
  app: string;
  mark: string;
  title: string;
  body: string;
  kind: Kind;
  matters: boolean;
  time: string;
};

/** The day the demos replay. Same people and apps as the Mac app's demo seed. */
export const NOTES: Note[] = [
  { app: "Messages", mark: "messages", title: "Chase", body: "Your Chase sign-in code is 482915. Don't share it with anyone.", kind: "codes", matters: true, time: "now" },
  { app: "WhatsApp", mark: "whatsapp", title: "Tolu", body: "Are we still on for Saturday at 6? I'll book the table", kind: "people", matters: true, time: "3m ago" },
  { app: "Claude Code", mark: "claude", title: "Claude Code", body: "Claude is waiting for your input", kind: "builds", matters: true, time: "5m ago" },
  { app: "Instagram", mark: "instagram", title: "Instagram", body: "kemi.designs and 12 others liked your post", kind: "noise", matters: false, time: "58m ago" },
  { app: "PayPal", mark: "paypal", title: "PayPal", body: "You received $240.00 USD from Ada Obi", kind: "money", matters: true, time: "8:56 PM" },
  { app: "Calendar", mark: "calendar", title: "Design review", body: "Starts in 10 minutes · Zoom", kind: "urgent", matters: true, time: "2:50 PM" },
  { app: "Vercel", mark: "vercel", title: "Vercel", body: "notifile.app deployed to production", kind: "builds", matters: false, time: "10:07 PM" },
  { app: "Amazon", mark: "amazon", title: "Amazon", body: "Your package is out for delivery", kind: "deliveries", matters: false, time: "9:12 AM" },
  { app: "Slack", mark: "slack", title: "Ifeoma · #launch", body: "Pushed the new pricing copy, can you look?", kind: "people", matters: false, time: "11:40 AM" },
  { app: "Stripe", mark: "stripe", title: "Stripe", body: "Payout of $1,284.50 is on its way to your bank", kind: "money", matters: true, time: "7:30 AM" },
  { app: "X", mark: "x", title: "X", body: "Trending in Lagos: #DesignTwitter", kind: "noise", matters: false, time: "4:18 PM" },
  { app: "GitHub", mark: "github", title: "GitHub Actions", body: "Build failed on main · notifile-web", kind: "builds", matters: true, time: "3:05 PM" },
  { app: "Spotify", mark: "spotify", title: "Spotify", body: "New release from an artist you follow", kind: "noise", matters: false, time: "1:00 PM" },
  { app: "Linear", mark: "linear", title: "Linear", body: "NF-112 assigned to you: Away digest spacing", kind: "other", matters: false, time: "10:22 AM" },
  { app: "Telegram", mark: "telegram", title: "Mum", body: "Call me when you're free", kind: "people", matters: true, time: "12:14 PM" },
  { app: "Gmail", mark: "gmail", title: "Figma", body: "50% off Figma Professional this week only", kind: "noise", matters: false, time: "8:03 AM" },
];
