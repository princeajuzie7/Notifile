import { card } from "@/lib/og";

export { size } from "@/lib/og";
export const contentType = "image/png";
export const alt = "Free notification tools from Notifile";

export default function Image() {
  return card({
    kicker: "FREE TOOLS",
    title: "Free tools for every notification you get",
    sub: "Old Mac notifications, deleted WhatsApp messages, fake code texts, interruption costs and more.",
    foot: "NOTIFILE.APP/TOOLS · NO SIGN-UP",
  });
}
