import { type NextRequest } from "next/server";
import { polar } from "@/lib/polar";
import { MAC_OPTIONS, type Macs, PRODUCTS } from "@/lib/site";

// /buy?macs=2 → a fresh Polar checkout for the 2-Mac licence. The Mac app can open /buy too.
export async function GET(req: NextRequest) {
  const n = Number(req.nextUrl.searchParams.get("macs") ?? 1);
  const macs = (MAC_OPTIONS as readonly number[]).includes(n) ? (n as Macs) : 1;
  try {
    if (!PRODUCTS[macs]) throw new Error(`No Polar product set for ${macs} Mac(s): add POLAR_PRODUCT_${macs}`);
    const checkout = await polar<{ url: string }>("/checkouts/", {
      method: "POST",
      body: JSON.stringify({ products: [PRODUCTS[macs]], success_url: new URL("/thanks", req.url).href }),
    });
    return Response.redirect(checkout.url, 303);
  } catch (e) {
    console.error(e);
    return Response.redirect(new URL("/?checkout=error#pricing", req.url), 303);
  }
}
