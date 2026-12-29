import { randomBytes, randomInt } from "node:crypto";
import { and, asc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { coupons, db, orderEvents, orderItems, orders, products, variants, type Tx } from "@/db";
import { couponDiscount, shippingFee, type CouponProblem } from "./pricing";
import { getSettings } from "./settings";

export type CartLine = { variantId: number; qty: number };
export type OrderInput = {
  name: string; phone: string; email?: string | null; address: string; district: string; note?: string | null;
  payMethod: "cod" | "sslcommerz"; coupon?: string | null; userId?: string | null; lines: CartLine[];
};
export class OrderError extends Error {
  constructor(public code: "empty" | "unavailable" | "stock" | CouponProblem, public item?: string) { super(code); }
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function orderNumber() {
  const date = new Date(Date.now() + 6 * 3600_000).toISOString().slice(2, 10).replaceAll("-", "");
  return `TR${date}-${Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
}

/** Prices, stock and discounts all come from the database. The browser only sends ids and quantities. */
export async function createOrder(input: OrderInput) {
  const wanted = new Map<number, number>();
  for (const l of input.lines) wanted.set(l.variantId, (wanted.get(l.variantId) ?? 0) + l.qty);
  if (!wanted.size) throw new OrderError("empty");

  return db.transaction(async (tx) => {
    // Sorted ids: two carts holding the same items always lock rows in the same order.
    const ids = [...wanted.keys()].sort((a, b) => a - b);
    const rows = await tx.select({ v: variants, name: products.name, status: products.status })
      .from(variants).innerJoin(products, eq(products.id, variants.productId))
      .where(inArray(variants.id, ids)).orderBy(asc(variants.id)).for("update", { of: variants });
    if (rows.length !== ids.length || rows.some((r) => r.status !== "active")) throw new OrderError("unavailable");

    let subtotal = 0;
    const items = [];
    for (const { v, name } of rows) {
      const qty = wanted.get(v.id)!;
      if (v.stock < qty) throw new OrderError("stock", name);
      await tx.update(variants).set({ stock: sql`${variants.stock} - ${qty}` }).where(eq(variants.id, v.id));
      subtotal += v.price * qty;
      items.push({ variantId: v.id, name, detail: [v.option, v.colorName].filter(Boolean).join(", "), sku: v.sku, price: v.price, qty });
    }

    let discount = 0;
    const code = input.coupon?.trim().toUpperCase() || null;
    if (code) {
      const [c] = await tx.select().from(coupons).where(eq(coupons.code, code)).for("update");
      const result = couponDiscount(c, subtotal);
      if ("problem" in result) throw new OrderError(result.problem);
      discount = result.discount;
      await tx.update(coupons).set({ used: sql`${coupons.used} + 1` }).where(eq(coupons.id, c.id));
    }

    const shipping = shippingFee(input.district, subtotal - discount, await getSettings(tx));
    const [order] = await tx.insert(orders).values({
      number: orderNumber(), tranId: randomBytes(15).toString("hex"),
      userId: input.userId ?? null, name: input.name, phone: input.phone, email: input.email || null,
      address: input.address, district: input.district, note: input.note || null, payMethod: input.payMethod,
      subtotal, discount, shipping, total: subtotal - discount + shipping, couponCode: code,
    }).returning();
    await tx.insert(orderItems).values(items.map((i) => ({ ...i, orderId: order.id })));
    await tx.insert(orderEvents).values({ orderId: order.id, message: "placed" });
    return order;
  });
}

export const nextStatuses = {
  pending: ["confirmed", "cancelled"], confirmed: ["shipped", "cancelled"], shipped: ["delivered", "cancelled"],
  delivered: [], cancelled: [],
} as const;
export type OrderStatus = keyof typeof nextStatuses;

async function cancelLocked(tx: Tx, order: typeof orders.$inferSelect, actor: string, payStatus = order.payStatus) {
  const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id)).orderBy(asc(orderItems.variantId));
  for (const i of items) if (i.variantId)
    await tx.update(variants).set({ stock: sql`${variants.stock} + ${i.qty}` }).where(eq(variants.id, i.variantId));
  if (order.couponCode)
    await tx.update(coupons).set({ used: sql`greatest(${coupons.used} - 1, 0)` }).where(eq(coupons.code, order.couponCode));
  await tx.update(orders).set({ status: "cancelled", payStatus }).where(eq(orders.id, order.id));
  await tx.insert(orderEvents).values({ orderId: order.id, message: "cancelled", actor });
}

/** Moves an order forward, or cancels it and returns its stock. */
export async function changeStatus(id: number, to: OrderStatus, actor: string): Promise<"ok" | "blocked" | "unpaid"> {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
    if (!order || !(nextStatuses[order.status] as readonly string[]).includes(to)) return "blocked";
    if (to === "cancelled") { await cancelLocked(tx, order, actor); return "ok"; }
    if (order.payMethod === "sslcommerz" && order.payStatus !== "paid") return "unpaid";
    const collected = to === "delivered" && order.payMethod === "cod";
    await tx.update(orders).set({ status: to, ...(collected ? { payStatus: "paid" as const } : {}) }).where(eq(orders.id, id));
    await tx.insert(orderEvents).values({ orderId: id, message: to, actor });
    return "ok";
  });
}

export async function recordRefund(id: number, actor: string) {
  return db.transaction(async (tx) => {
    const [o] = await tx.update(orders).set({ payStatus: "refunded" })
      .where(and(eq(orders.id, id), eq(orders.payStatus, "paid"), inArray(orders.status, ["cancelled", "delivered"]))).returning({ id: orders.id });
    if (o) await tx.insert(orderEvents).values({ orderId: id, message: "refunded", actor });
    return !!o;
  });
}

/** Called only after the gateway's own server has confirmed the payment. Safe to call twice. */
export async function markPaid(tranId: string, valId: string) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.tranId, tranId)).for("update");
    if (!order || order.payStatus === "paid" || order.payStatus === "refunded") return order ?? null;
    const late = order.status === "cancelled";
    await tx.update(orders).set({ payStatus: "paid", valId, ...(late ? {} : { status: "confirmed" as const }) }).where(eq(orders.id, order.id));
    await tx.insert(orderEvents).values({ orderId: order.id, message: late ? "paid_late" : "paid" });
    return order;
  });
}

export async function failPayment(tranId: string) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.tranId, tranId)).for("update");
    if (order && order.payMethod === "sslcommerz" && order.status === "pending" && order.payStatus === "unpaid")
      await cancelLocked(tx, order, "system", "failed");
    return order ?? null;
  });
}

/** Returns stock held by online orders whose payment was abandoned. */
export async function releaseAbandoned(hours = 2) {
  const stale = await db.select({ tranId: orders.tranId }).from(orders).where(and(
    eq(orders.payMethod, "sslcommerz"), eq(orders.status, "pending"), eq(orders.payStatus, "unpaid"),
    lt(orders.createdAt, new Date(Date.now() - hours * 3600_000)))).limit(50);
  for (const o of stale) await failPayment(o.tranId);
  return stale.length;
}
export const since = (days: number) => gte(orders.createdAt, new Date(Date.now() - days * 86400_000));
