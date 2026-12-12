// Checkout for the Silent Failure Report offer, for the signed-in account:
//   POST { what: "report", client }   one client's full report, one time
//   POST { what: "watch", client }    keep watching that client, monthly
import { caller, json } from "@/lib/watch/api";
import { OfferNotReady, createOfferCheckout } from "@/lib/watch/billing";
import { cleanLabel } from "@/lib/connect/n8n-runs";

export const maxDuration = 60;

export async function POST(request: Request) {
  const who = await caller(request);
  if (!who.user) return json({ error: "Sign in first." }, 401);
  const body = (await request.json().catch(() => null)) as { what?: unknown; client?: unknown } | null;
  const what = body?.what === "watch" ? "watch" : body?.what === "report" ? "report" : null;
  if (!what) return json({ error: 'what must be "report" or "watch".' }, 400);
  const client = cleanLabel(body?.client, "My client");
  try {
    return json({ url: await createOfferCheckout(who.user, what, client) });
  } catch (e) {
    if (e instanceof OfferNotReady) return json({ error: "Checkout for this opens shortly. Nothing was charged.", not_ready: true }, 503);
    return json({ error: "Checkout could not be started. Please try again in a minute." }, 502);
  }
}
