import { siteUrl } from "@/lib/site";
import { confirmPayment, onlinePaymentReady } from "@/lib/sslcommerz";
import { failPayment } from "@/lib/orders";

const go = (path: string) => new Response(null, { status: 303, headers: { Location: `${siteUrl()}${path}` } });

export async function POST(req: Request, { params }: { params: Promise<{ result: string }> }) {
  const { result } = await params;
  if (!onlinePaymentReady() || !["success", "fail", "cancel", "ipn"].includes(result)) return new Response("Not found", { status: 404 });
  const form = await req.formData().catch(() => null);
  const tranId = String(form?.get("tran_id") ?? ""), valId = String(form?.get("val_id") ?? "");
  try {
    if (result === "success" || (result === "ipn" && valId)) {
      const order = tranId && valId ? await confirmPayment(tranId, valId) : null;
      if (result === "ipn") return new Response(order ? "OK" : "Rejected", { status: order ? 200 : 400 });
      return go(order ? `/orders/${order.number}?new=1` : "/track?payment=unconfirmed");
    }
    const order = tranId ? await failPayment(tranId) : null;
    if (result === "ipn") return new Response("OK");
    return go(order ? `/orders/${order.number}` : "/cart");
  } catch (e) {
    console.error("Payment callback failed:", e);
    return result === "ipn" ? new Response("Try again", { status: 503 }) : go("/track?payment=unconfirmed");
  }
}
