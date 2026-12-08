// Single source for copy, links and pricing. Mirrors timecardweb/lib/site.ts.

export const SITE = {
  name: "Notifile",
  url: "https://notifile.app",
  tagline: "Every notification, filed.",
  title: "Notifile: Notification History & Smart Inbox for Mac",
  description:
    "Notifile keeps the notifications macOS deletes, files each one into smart categories, and shows what deserves your attention. No account. Nothing leaves your Mac.",
  email: "princeajuzie1@gmail.com",
  download: "/download/Notifile.dmg",
  minOS: "macOS 14 Sonoma or later",
  version: "1.0",
} as const;

export type Tier = { price: number; seats?: number; sold?: number };

/** $9 for the first 500, $15 for the next 100, then $29. Update `sold` as licences sell. */
export const PRICING: { tiers: Tier[] } = {
  tiers: [
    { price: 9, seats: 500, sold: 0 },
    { price: 15, seats: 100, sold: 0 },
    { price: 29 },
  ],
};

export function currentTier() {
  const i = PRICING.tiers.findIndex((t) => t.seats === undefined || (t.sold ?? 0) < t.seats);
  const index = i === -1 ? PRICING.tiers.length - 1 : i;
  const tier = PRICING.tiers[index];
  const next = PRICING.tiers[index + 1];
  const left = tier.seats !== undefined ? tier.seats - (tier.sold ?? 0) : undefined;
  return { index, tier, next, left };
}

/**
 * Licences come in Mac counts, one Polar product each, whose licence-key benefit has that many
 * activations. Fill these in from the Polar dashboard; /buy turns a count into a checkout.
 */
export const MAC_OPTIONS = [1, 2, 5, 10] as const;
export type Macs = (typeof MAC_OPTIONS)[number];
export const PRODUCTS: Record<Macs, string> = {
  1: process.env.POLAR_PRODUCT_1 ?? "",
  2: process.env.POLAR_PRODUCT_2 ?? "",
  5: process.env.POLAR_PRODUCT_5 ?? "",
  10: process.env.POLAR_PRODUCT_10 ?? "",
};
export const checkoutUrl = (macs: Macs = 1) => `/buy?macs=${macs}`;

/** The person behind Notifile. Icons are svgl marks in public/brands. */
export const DEVELOPER = {
  name: "Prince Ajuzie",
  socials: [
    { name: "X", brand: "x", url: "https://x.com/princeajuzie7", handle: "@princeajuzie7" },
    { name: "LinkedIn", brand: "linkedin", url: "https://www.linkedin.com/in/princeajuzie/", handle: "in/princeajuzie" },
  ],
} as const;

/** Sibling apps, shown in the strip above the nav and in the footer. */
export const FAMILY = [
  { name: "Timecard", icon: "/apps/timecard.png", url: "https://www.timecardmac.site", pitch: "Where your Mac time goes" },
  { name: "Spikely", icon: "/apps/spikely.png", url: "https://www.spikelyapp.com", pitch: "Catch every spike in your revenue" },
  { name: "Pastely", icon: "/apps/pastely.png", url: "https://pastely.click", pitch: "Paste anything, exactly right" },
  { name: "Archly", icon: "/apps/archly.png", url: "https://archly.online", pitch: "Prompts built for your AI builder" },
] as const;

export const NAV = [
  { label: "Why", href: "/#why" },
  { label: "Filing", href: "/#filing" },
  { label: "Brief", href: "/#brief" },
  { label: "Ask", href: "/#ask" },
  { label: "Attention", href: "/#attention" },
  { label: "Privacy", href: "/#privacy" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
  { label: "Free tools", href: "/tools" },
] as const;

export const FEATURES = [
  "Keeps every notification macOS deletes",
  "Files them into smart categories on your Mac",
  "A daily Brief of what needs you",
  "Ask about anything you were sent",
  "Where your attention went, by app and hour",
  "Weekly and yearly recaps",
  "Read messages without opening the app",
  "Catches messages the sender unsent",
  "Search, CSV export, menu bar",
];

export const FAQ = [
  {
    group: "The app",
    items: [
      {
        q: "What does Notifile actually do?",
        a: "macOS keeps your notifications for a few days, then deletes them, and deletes anything you clear straight away. Notifile copies each one out before that happens, files it into a category like Codes, Money or People, and keeps it for as long as you like. On top of that history you get a daily Brief, search, Ask, and a picture of what interrupts you.",
      },
      {
        q: "Can Notifile stop banners or change how notifications look?",
        a: "No, and it doesn't pretend to. macOS doesn't let any app hold back or restyle another app's banners. Notifile files them afterwards, so nothing gets lost and you can see what deserved your attention. To silence an app, use Focus or the app's own settings. The Attention page tells you which ones to start with.",
      },
      {
        q: "Why does it need Full Disk Access?",
        a: "macOS stores your notifications in Notification Center's own database inside your Library folder, and only apps with Full Disk Access can open it. Notifile reads that one file, read-only, and never changes it. You grant access once in System Settings, and onboarding walks you through it.",
      },
      {
        q: "How does it decide what goes where?",
        a: "With rules that run on your Mac, no model and no network. A one-time code near a word like 'code' or 'PIN' is a Code. An amount next to 'debit', 'paid' or 'transfer' is Money. Order matters: a bank's sign-in code is a Code before it's Money. You can refile anything, or tell Notifile to always file an app a certain way.",
      },
      {
        q: "What does Matters mean?",
        a: "Matters is the short list worth your attention: by default Codes, Money, People writing to you directly, and Time-sensitive things like meetings. Group chats, promotions, reactions and app nags can wait. You choose which categories count in Settings.",
      },
      {
        q: "Can I read WhatsApp messages without the sender seeing they were read?",
        a: "Yes. A message's text is already in its notification, and Notifile reads it from there, so WhatsApp, Instagram, Slack and the rest never open and nothing is marked as read. You see what the app put in the notification: photos and voice notes show as \"Photo\" or \"Voice message\", muted chats don't notify, and apps set to hide previews show only who it's from.",
      },
      {
        q: "Can it see notifications from my iPhone?",
        a: "Only the ones your Mac shows, such as iMessages and FaceTime calls forwarded by iPhone Mirroring or Continuity. Notifile reads what macOS receives. It has no iPhone app.",
      },
      {
        q: "Which Macs does it run on?",
        a: "Any Mac on macOS 14 Sonoma or later, Apple silicon or Intel. Ask, thread summaries and the written daily summary use Apple Intelligence, which needs macOS 26 on a Mac that supports it. Without it, Ask falls back to plain search and the summary is built from the numbers.",
      },
    ],
  },
  {
    group: "Privacy",
    items: [
      {
        q: "Does anything leave my Mac?",
        a: "Nothing about your notifications. Notifile keeps them in one SQLite file in your Library folder. Filing runs on rules, and Ask and summaries run on Apple Intelligence on the Mac itself. There's no account and no cloud.",
      },
      {
        q: "Can I keep my banking notifications out?",
        a: "Yes. Put any app on the Never file list and Notifile skips it completely. Banking apps are suggested for it the first time you open Settings.",
      },
      {
        q: "How do I get my data out, or delete it?",
        a: "Export everything to a spreadsheet (CSV) from Settings. To delete, right-click any notification or conversation, select several with ⌘-click and press ⌘⌫, clear everything from one app, or clear the last hour, today or more, like browser history. Every delete can be undone for a few seconds. You can also choose how long history is kept, or delete everything at once. Deleting only removes Notifile's copy; macOS's own notification store is never touched.",
      },
    ],
  },
  {
    group: "Buying",
    items: [
      {
        q: "Is it a subscription?",
        a: `No. You pay once and Notifile is yours, and every update is included. The first ${PRICING.tiers[0].seats} licences are $${PRICING.tiers[0].price}, the next ${PRICING.tiers[1].seats} are $${PRICING.tiers[1].price}, then it's $${PRICING.tiers[2].price}.`,
      },
      {
        q: "Can I use it on more than one Mac?",
        a: "Yes. Pick how many Macs in the pricing card, and the licence key works on that many. Each Mac keeps its own history.",
      },
      {
        q: "What happens after I buy?",
        a: "Checkout is handled by Polar. You get a licence key by email straight away, with the download link. Open Notifile, paste the key, and you're done. Sales are final, so check the requirements first.",
      },
    ],
  },
] as const;
