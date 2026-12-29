import "server-only";
import { eq } from "drizzle-orm";
import { db, orders } from "@/db";
import { markPaid } from "./orders";

const base = () => process.env.SSLCZ_BASE_URL
  ?? (process.env.SSLCZ_MODE === "live" ? "https://securepay.sslcommerz.com" : "https://sandbox.sslcommerz.com");
export const onlinePaymentReady = () => !!(process.env.SSLCZ_STORE_ID && process.env.SSLCZ_STORE_PASSWORD);
export const siteUrl = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export async function paymentPage(o: typeof orders.$inferSelect): Promise<string | null> {
  const back = `${siteUrl()}/api/payment`;
  const body = new URLSearchParams({
    store_id: process.env.SSLCZ_STORE_ID!, store_passwd: process.env.SSLCZ_STORE_PASSWORD!,
    total_amount: o.total.toFixed(2), currency: "BDT", tran_id: o.tranId,
    success_url: `${back}/success`, fail_url: `${back}/fail`, cancel_url: `${back}/cancel`, ipn_url: `${back}/ipn`,
    cus_name: o.name, cus_email: o.email ?? "customer@example.com", cus_add1: o.address, cus_city: o.district,
    cus_country: "Bangladesh", cus_phone: o.phone, shipping_method: "NO",
    product_name: `Order ${o.number}`, product_category: "Electronics", product_profile: "general",
  });
  try {
    const res = await fetch(`${base()}/gwprocess/v4/api.php`, { method: "POST", body, signal: AbortSignal.timeout(15000), cache: "no-store" });
    const data = await res.json();
    if (data.status === "SUCCESS" && data.GatewayPageURL) return String(data.GatewayPageURL);
    console.error("SSLCommerz refused the session:", data.failedreason);
  } catch (e) { console.error("SSLCommerz unreachable:", e); }
  return null;
}

/** Asks SSLCommerz directly whether a payment is real; the posted form is never trusted. */
export async function confirmPayment(tranId: string, valId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.tranId, tranId));
  if (!order || order.payMethod !== "sslcommerz") return null;
  const q = new URLSearchParams({ val_id: valId, store_id: process.env.SSLCZ_STORE_ID!, store_passwd: process.env.SSLCZ_STORE_PASSWORD!, format: "json" });
  const res = await fetch(`${base()}/validator/api/validationserverAPI.php?${q}`, { signal: AbortSignal.timeout(15000), cache: "no-store" });
  const v = await res.json();
  const genuine = (v.status === "VALID" || v.status === "VALIDATED") && v.tran_id === order.tranId
    && (v.currency_type ?? v.currency) === "BDT" && Math.abs(Number(v.currency_amount ?? v.amount) - order.total) < 0.01
    && String(v.risk_level ?? "0") === "0";
  if (!genuine) return null;
  await markPaid(tranId, valId);
  return order;
}
