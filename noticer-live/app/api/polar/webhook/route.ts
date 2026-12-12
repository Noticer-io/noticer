// Polar tells us when a subscription starts, changes or ends. The signature is verified
// before anything is read; the account's plan follows the subscription.
import { Webhooks } from "@polar-sh/nextjs";
import type { NextRequest } from "next/server";
import { ensureBilling, flowPlanForProduct, offerProducts, planForProduct } from "@/lib/watch/billing";
import { rpc } from "@/lib/watch/db";

export const maxDuration = 60;

type Loose = Record<string, unknown>;
const pick = (o: Loose | undefined, ...keys: string[]) => {
  for (const k of keys) if (o && o[k] !== undefined && o[k] !== null) return o[k];
  return undefined;
};

export async function POST(request: NextRequest) {
  const billing = await ensureBilling();
  const handler = Webhooks({
    webhookSecret: billing.webhookSecret,
    onPayload: async (payload) => {
      const type = String((payload as unknown as Loose).type ?? "");
      const data = (payload as unknown as { data: Loose }).data;
      const customer = pick(data, "customer") as Loose | undefined;
      const userId = String(pick(customer, "externalId", "external_id") ?? "");
      const productId = String(pick(data, "productId", "product_id") ?? "");

      // The Silent Failure Report offer. Before migration 010 these calls fail and the event
      // is answered with an error, so Polar keeps it and can send it again later.
      const offer = await offerProducts();
      const meta = (pick(data, "metadata") as Loose | undefined) ?? {};
      const offerClient = String(meta.noticer_client ?? "") || null;
      if (offer.report && productId === offer.report) {
        if (type === "order.paid") {
          await rpc("watch_report_order_add", {
            p_order_id: String(pick(data, "id") ?? ""),
            p_email: String(pick(customer, "email") ?? "") || null,
            p_user: /^[0-9a-f-]{36}$/i.test(userId) ? userId : null,
            p_client: offerClient,
          });
        } else if (type === "order.refunded") {
          await rpc("watch_report_order_refund", { p_order_id: String(pick(data, "id") ?? "") });
        }
        return;
      }
      if (offer.watch && productId === offer.watch) {
        if (!type.startsWith("subscription.") || !/^[0-9a-f-]{36}$/i.test(userId)) return;
        const status = type === "subscription.revoked" ? "revoked" : String(pick(data, "status") ?? "");
        await rpc("watch_watch_sub_set", { p_subscription: String(pick(data, "id") ?? ""), p_user: userId, p_client: offerClient, p_status: status });
        return;
      }

      // Founding year, paid once: applied to the buyer's account now, or when they sign up.
      if (type === "order.paid") {
        if (!billing.founding || productId !== billing.founding) return;
        await rpc("watch_founding_apply", {
          p_order_id: String(pick(data, "id") ?? ""),
          p_email: String(pick(customer, "email") ?? "") || null,
          p_user: /^[0-9a-f-]{36}$/i.test(userId) ? userId : null,
        });
        return;
      }

      if (!type.startsWith("subscription.")) return;
      if (!/^[0-9a-f-]{36}$/i.test(userId)) return;
      const status = String(pick(data, "status") ?? "");
      const ended = type === "subscription.revoked" || ["canceled", "unpaid", "incomplete_expired"].includes(status);
      const live = ["active", "trialing"].includes(status);

      const flowPlan = flowPlanForProduct(billing, productId);
      if (flowPlan) {
        if (!ended && !live) return;
        await rpc("watch_flow_plan_set", { p_user: userId, p_plan: ended ? "free" : flowPlan, p_subscription: String(pick(data, "id") ?? "") || null });
        return;
      }

      const plan = planForProduct(billing, productId);
      if (!ended && !(live && plan)) return;
      await rpc("watch_account_set_plan", {
        p_user: userId,
        p_plan: ended ? "free" : plan,
        p_customer: String(pick(data, "customerId", "customer_id") ?? "") || null,
        p_subscription: String(pick(data, "id") ?? "") || null,
      });
    },
  });
  return handler(request);
}
