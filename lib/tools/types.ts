/** One free tool. Every field feeds the page, its metadata, its JSON-LD and llms.txt, so write them as plain answers. */
export type ToolMeta = {
  slug: string;
  group: GroupId;
  /** Card and breadcrumb name, e.g. "Notification Cost Calculator". */
  name: string;
  /** One line under the name on cards: what you get. */
  short: string;
  /** <title>, under 60 characters, the query people type. */
  title: string;
  /** Meta description, 140 to 160 characters, answers the query in the first sentence. */
  description: string;
  h1: string;
  /** The answer in two or three sentences, shown under the h1. Written so an AI overview can quote it as is. */
  lead: string;
  keywords: string[];
  /** Five to seven real questions people ask, each answered in full in the first sentence. */
  faq: { q: string; a: string }[];
  /** Where Notifile does this job for you, for the aside beside the guide. */
  aside: { title: string; text: string; href: string; label: string };
  /** WebApplication category for JSON-LD. */
  category?: "UtilitiesApplication" | "SecurityApplication" | "DeveloperApplication" | "LifestyleApplication";
};

export type GroupId = "gone" | "attention" | "codes" | "decode" | "mac" | "dev";

export const GROUPS: { id: GroupId; title: string; text: string }[] = [
  { id: "gone", title: "Lost notifications", text: "Where they go, how long macOS keeps them, and how to get them back." },
  { id: "attention", title: "Attention", text: "What your notifications cost you, and how to win the time back." },
  { id: "codes", title: "Codes and scams", text: "Sign-in codes, fake texts and the messages to never answer." },
  { id: "decode", title: "Read any notification", text: "Paste a notification and see what it really says." },
  { id: "mac", title: "Mac notification guides", text: "Settings, Focus, Full Disk Access and shortcuts, explained." },
  { id: "dev", title: "For developers", text: "Preview, measure and send notifications from your own apps." },
];
