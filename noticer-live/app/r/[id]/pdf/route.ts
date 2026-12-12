// The receipt as a one-page PDF file: "Save PDF" on the receipt page and in the ledger.
// Same unguessable link as /r/<id>, same facts, with the agency's name on top when it set one.
import { loadReceipt } from "@/lib/receipt/load";
import { slipOf } from "@/lib/receipt/model";
import { receiptPdf } from "@/lib/receipt/pdf";
import { SITE_URL } from "@/lib/watch/config";

export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const r = await loadReceipt(id);
  if (!r) return new Response("Not found", { status: 404 });
  const s = slipOf(r);
  const bytes = receiptPdf({
    slip: s,
    brand: r.brand?.name ?? null,
    url: `${SITE_URL}/r/${id}`,
    signedUrl: s.receiptId ? `${SITE_URL}/receipts/${s.receiptId}` : null,
    fixUrl: r.fix_public_id ? `${SITE_URL}/r/${r.fix_public_id}` : null,
  });
  const download = new URL(request.url).searchParams.get("download") === "1";
  return new Response(bytes, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${download ? "attachment" : "inline"}; filename="noticer-receipt-${s.id}.pdf"`,
      "cache-control": "private, max-age=300",
      "x-robots-tag": "noindex",
    },
  });
}
