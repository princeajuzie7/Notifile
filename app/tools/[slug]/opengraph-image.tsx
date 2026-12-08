import { card } from "@/lib/og";
import { TOOLS, toolBySlug } from "@/lib/tools";

export { size } from "@/lib/og";
export const alt = "A free tool from Notifile";
export const contentType = "image/png";
export const generateStaticParams = () => TOOLS.map((t) => ({ slug: t.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const tool = toolBySlug((await params).slug)!;
  return card({ kicker: "FREE TOOL", title: tool.name, sub: tool.short, foot: "NOTIFILE.APP/TOOLS · NO SIGN-UP" });
}
