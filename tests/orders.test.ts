// Needs an empty, migrated database in DATABASE_URL whose name ends in "_test".
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { eq, sql } from "drizzle-orm";
import { categories, coupons, db, orders, products, variants } from "../src/db";
import { changeStatus, createOrder, failPayment, markPaid, OrderError, recordRefund, releaseAbandoned, settleManual, submitTrx, type OrderInput } from "../src/lib/orders";
import { understand } from "../src/lib/ask";
import { couponDiscount, emiMonthly, shippingFee } from "../src/lib/pricing";
import { defaultSettings } from "../src/lib/settings-shape";
import { phone, safePath, trx } from "../src/lib/validate";

let vid = 0;
const who = { name: "Test", phone: "01700000001", address: "Test address", district: "Dhaka", payMethod: "cod" as const };
const order = (qty = 1, more: Partial<OrderInput> = {}) => createOrder({ ...who, lines: [{ variantId: vid, qty }], ...more });
const stock = async () => (await db.select().from(variants).where(eq(variants.id, vid)))[0].stock;
const setStock = (n: number) => db.update(variants).set({ stock: n }).where(eq(variants.id, vid));

before(async () => {
  assert.match(process.env.DATABASE_URL ?? "", /_test$/, "refusing to run against a database that is not a test one");
  await db.execute(sql`truncate categories, products, variants, orders, coupons restart identity cascade`);
  const [c] = await db.insert(categories).values({ slug: "c", nameEn: "C", nameBn: "C" }).returning();
  const [p] = await db.insert(products).values({ slug: "p", name: "Thing", categoryId: c.id, status: "active" }).returning();
  vid = (await db.insert(variants).values({ productId: p.id, sku: "T1", price: 1000, stock: 5 }).returning())[0].id;
});
after(() => (db.$client as { end(): Promise<void> }).end());

test("ten shoppers racing for two items get exactly two orders", async () => {
  await setStock(2);
  const r = await Promise.allSettled(Array.from({ length: 10 }, () => order()));
  assert.equal(r.filter((x) => x.status === "fulfilled").length, 2);
  assert.ok(r.every((x) => x.status === "fulfilled" || (x.reason instanceof OrderError && x.reason.code === "stock")));
  assert.equal(await stock(), 0);
});

test("repeated lines for one item are added up before the stock check", async () => {
  await setStock(3);
  await assert.rejects(createOrder({ ...who, lines: [{ variantId: vid, qty: 2 }, { variantId: vid, qty: 2 }] }), { code: "stock" });
  assert.equal(await stock(), 3);
});

test("cancelling returns stock and the coupon use, once", async () => {
  await setStock(5);
  await db.insert(coupons).values({ code: "ONE", type: "fixed", value: 100, usageLimit: 1 });
  const o = await order(2, { coupon: "one" });
  assert.equal(o.total, 2000 - 100 + defaultSettings.shipDhaka);
  await assert.rejects(order(1, { coupon: "ONE" }), { code: "used_up" });
  assert.equal(await stock(), 3, "a refused coupon must not take stock");
  assert.equal(await changeStatus(o.id, "cancelled", "t"), "ok");
  assert.equal(await changeStatus(o.id, "cancelled", "t"), "blocked");
  assert.equal(await stock(), 5);
  await order(1, { coupon: "ONE" });
});

test("orders cannot skip steps, and cash is recorded on delivery", async () => {
  await setStock(5);
  const o = await order();
  assert.equal(await changeStatus(o.id, "delivered", "t"), "blocked");
  for (const s of ["confirmed", "shipped", "delivered"] as const) assert.equal(await changeStatus(o.id, s, "t"), "ok");
  const [done] = await db.select().from(orders).where(eq(orders.id, o.id));
  assert.equal(done.payStatus, "paid");
  assert.equal(await recordRefund(o.id, "t"), true);
  assert.equal(await recordRefund(o.id, "t"), false);
});

test("online orders need payment first; a late payment is kept and flagged", async () => {
  await setStock(5);
  const o = await order(1, { payMethod: "sslcommerz" });
  assert.equal(await changeStatus(o.id, "confirmed", "t"), "unpaid");
  await failPayment(o.tranId);
  assert.equal(await stock(), 5);
  await markPaid(o.tranId, "v1");
  const [late] = await db.select().from(orders).where(eq(orders.id, o.id));
  assert.deepEqual([late.status, late.payStatus], ["cancelled", "paid"]);

  const p = await order(1, { payMethod: "sslcommerz" });
  await Promise.all([markPaid(p.tranId, "v2"), markPaid(p.tranId, "v2")]);
  await failPayment(p.tranId);
  const [paid] = await db.select().from(orders).where(eq(orders.id, p.id));
  assert.deepEqual([paid.status, paid.payStatus], ["confirmed", "paid"]);
});

test("a bKash order waits for the shop to match its transaction, and one ID pays once", async () => {
  await setStock(5);
  const read = async (id: number) => (await db.select().from(orders).where(eq(orders.id, id)))[0];
  const a = await order(1, { payMethod: "bkash" }), b = await order(1, { payMethod: "bkash" });
  assert.equal(await changeStatus(a.id, "confirmed", "t"), "unpaid");
  assert.equal(await settleManual(a.id, true, "", "t"), false, "nothing to match yet");
  assert.equal(await submitTrx(a.id, who.phone, "AAAA111111"), "ok");
  assert.equal(await submitTrx(b.id, who.phone, "AAAA111111"), "used");
  assert.equal((await read(a.id)).payStatus, "unpaid", "typing an ID is not payment");
  assert.equal(await settleManual(a.id, false, "AAAA111111", "t"), true);
  assert.equal(await submitTrx(b.id, who.phone, "AAAA111111"), "ok", "a rejected claim frees the ID");
  assert.equal(await submitTrx(a.id, who.phone, "BBBB222222"), "ok");
  assert.equal(await settleManual(a.id, true, "AAAA111111", "t"), false, "the ID changed while the admin was looking");
  assert.equal(await settleManual(a.id, true, "BBBB222222", "t"), true);
  assert.equal(await settleManual(a.id, true, "BBBB222222", "t"), false);
  assert.equal(await submitTrx(a.id, who.phone, "CCCC333333"), "closed");
  const done = await read(a.id);
  assert.deepEqual([done.status, done.payStatus], ["confirmed", "paid"]);

  const c = await order(1, { payMethod: "nagad" });
  const old = { createdAt: new Date(Date.now() - 25 * 3600_000) };
  await db.update(orders).set(old).where(eq(orders.id, c.id));
  await db.update(orders).set(old).where(eq(orders.id, b.id));
  await releaseAbandoned();
  assert.equal((await read(c.id)).status, "cancelled");
  assert.equal((await read(b.id)).status, "pending", "an order with an ID is never dropped automatically");
  assert.equal(trx.parse({ payer: who.phone, trxId: " 9a৭b 6c5d4e " }).trxId, "9A7B6C5D4E");
});

test("a sentence becomes filters", () => {
  const is = (s: string, want: object) => assert.deepEqual(JSON.parse(JSON.stringify(understand(s))), { words: "", ...want }, s);
  is("৩০ হাজারের মধ্যে ফোন", { art: "phone", max: 30000 });
  is("used laptop under 60k", { art: "laptop", max: 60000, used: true });
  is("২০ থেকে ৩০ হাজার টাকার মধ্যে হেডফোন", { art: "audio", min: 20000, max: 30000 });
  is("১.৫ লাখের উপরে ল্যাপটপ", { art: "laptop", min: 150000 });
  is("phone 25,000", { art: "phone", max: 25000 });
  is("Jonaki 9", { words: "jonaki 9" });
  is("অফারে হেডফোন", { art: "audio", offer: true });
});

test("pricing and input rules", () => {
  const c = { type: "percent" as const, value: 10, minOrder: 500, maxDiscount: 300, usageLimit: null, used: 0, expiresAt: null, active: true };
  assert.deepEqual(couponDiscount(c, 10000), { discount: 300 });
  assert.deepEqual(couponDiscount(c, 499), { problem: "min_order" });
  assert.deepEqual(couponDiscount({ ...c, expiresAt: new Date(0) }, 1000), { problem: "expired" });
  assert.equal(shippingFee("Sylhet", 100, defaultSettings), 150);
  assert.equal(shippingFee("Sylhet", 50000, defaultSettings), 0);
  assert.equal(emiMonthly(1000, 3, 0), 334);
  assert.equal(phone.parse("+৮৮০১৭১২-৩৪৫৬৭৮"), "01712345678");
  assert.equal(phone.safeParse("12345").success, false);
  for (const x of ["//evil.example", "/\\evil.example", "https://evil.example", "javascript:x"]) assert.equal(safePath(x, "/ok"), "/ok");
});
