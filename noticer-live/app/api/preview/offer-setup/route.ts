// PREVIEW ONLY, temporary: makes the two Silent Failure Report products in Polar (once; it finds
// them again by their metadata after that) and opens one checkout page for each, with no customer,
// so the payment pages can be looked at without paying. Answers 404 anywhere but a Vercel preview.
// To be removed before release.
import { connection } from "next/server";
import { json } from "@/lib/watch/api";
import { ensureOffer } from "@/lib/watch/billing";
import { SITE_URL, env } from "@/lib/watch/config";

export const maxDuration = 60;

export async function POST() {
  await connection();
  if (env("VERCEL_ENV") !== "preview") return json({ error: "Not found." }, 404);
  const products = await ensureOffer();
  const open = async (product: string | null) => {
    if (!product) return null;
    const res = await fetch("https://api.polar.sh/v1/checkouts/", {
      method: "POST",
      headers: { authorization: `Bearer ${env("POLAR_ACCESS_TOKEN")}`, "content-type": "application/json" },
      body: JSON.stringify({ products: [product], success_url: `${SITE_URL}/app/agency`, metadata: { noticer_offer_test: "1" } }),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string };
    return res.ok ? data.url ?? null : `HTTP ${res.status}`;
  };
  return json({ products, report_checkout: await open(products.report), watch_checkout: await open(products.watch) });
}
