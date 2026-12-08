import { FAQ, FEATURES, SITE, currentTier } from "@/lib/site";

// A plain-text summary for language models, from the same source as the page.
export function GET() {
  const { tier } = currentTier();
  const body = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    `- Site: ${SITE.url}`,
    `- Requires: ${SITE.minOS}, Apple silicon or Intel`,
    `- Price: $${tier.price} once (early price), no subscription, no account`,
    "",
    "## Features",
    ...FEATURES.map((f) => `- ${f}`),
    "",
    "## FAQ",
    ...FAQ.flatMap((g) => g.items.flatMap((it) => [`### ${it.q}`, it.a, ""])),
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
