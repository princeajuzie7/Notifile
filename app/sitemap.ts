import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/tools`, changeFrequency: "weekly", priority: 0.8 },
    ...TOOLS.map((t) => ({ url: `${SITE.url}/tools/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE.url}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
