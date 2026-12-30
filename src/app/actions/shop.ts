"use server";
import { and, eq, inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { categories, coupons, db, orders, products, reviews, variants } from "@/db";
import { allow, clientIp, cookieOptions, getUser } from "@/lib/auth";
import { hasBought } from "@/lib/catalog";
import { withPhotos } from "@/lib/demo-photos";
import { getT } from "@/lib/lang";
import { isManual, payNumber } from "@/lib/manual-pay";
import { createOrder, failPayment, OrderError, releaseAbandoned, submitTrx } from "@/lib/orders";
import { couponDiscount, shippingFee, type CouponProblem } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { onlinePaymentReady, paymentPage } from "@/lib/sslcommerz";
import * as v from "@/lib/validate";

export async function setLang(form: FormData) {
  const lang = form.get("lang") === "en" ? "en" : "bn";
  (await cookies()).set("lang", lang, { ...cookieOptions, maxAge: 365 * 24 * 3600 });
  revalidatePath("/", "layout");
}

export async function quote(rawLines: unknown, coupon: string, district: string) {
  const lines = v.lines.parse(rawLines);
  const ids = lines.map((l) => l.variantId);
  const rows = ids.length ? await db.select({ v: variants, name: products.name, slug: products.slug, images: products.images, art: categories.art })
    .from(variants).innerJoin(products, eq(products.id, variants.productId)).innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(inArray(variants.id, ids), eq(products.status, "active"))) : [];
  const items = lines.flatMap((l) => {
    const r = rows.find((x) => x.v.id === l.variantId);
    return r ? [{ ...l, name: r.name, slug: r.slug, images: withPhotos(r.slug, r.images), art: r.art, color: r.v.colorHex, detail: [r.v.option, r.v.colorName].filter(Boolean).join(", "), price: r.v.price, stock: r.v.stock }] : [];
  });
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  let discount = 0, couponProblem: CouponProblem | null = null;
  const code = String(coupon ?? "").trim().toUpperCase().slice(0, 40);
  if (code && subtotal) {
    if (!(await allow(`coupon:${await clientIp()}`, 40, 10))) couponProblem = "invalid";
    else {
      const [c] = await db.select().from(coupons).where(eq(coupons.code, code));
      const r = couponDiscount(c, subtotal);
      if ("problem" in r) couponProblem = r.problem; else discount = r.discount;
    }
  }
  const settings = await getSettings();
  const shipping = district ? shippingFee(district, subtotal - discount, settings) : null;
  return { items, missing: ids.filter((id) => !items.some((i) => i.variantId === id)), subtotal, discount, couponProblem, shipping, total: subtotal - discount + (shipping ?? 0) };
}
export type Quote = Awaited<ReturnType<typeof quote>>;

export type FormState = { error?: string; fields?: string[]; ok?: string; go?: string } | null;

export async function placeOrder(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  const parsed = v.checkout.safeParse(Object.fromEntries(["name", "phone", "email", "address", "district", "note", "payMethod", "coupon"].map((k) => [k, String(form.get(k) ?? "")])));
  if (!parsed.success) return { error: t("চিহ্নিত ঘরগুলো ঠিক করে আবার চেষ্টা করুন।", "Fix the marked fields and try again."), fields: parsed.error.issues.map((i) => String(i.path[0])) };
  let raw: unknown = null;
  try { raw = JSON.parse(String(form.get("lines"))); } catch { /* handled below */ }
  const cartLines = v.lines.safeParse(raw);
  if (!cartLines.success) return { error: t("কার্ট পড়া যায়নি। পেজটি আবার লোড করুন।", "The cart could not be read. Reload the page.") };
  if (!(await allow(`order:${await clientIp()}`, 15, 60))) return { error: t("অল্প সময়ে অনেক অর্ডার হয়েছে। এক ঘণ্টা পরে চেষ্টা করুন।", "Too many orders in a short time. Try again in an hour.") };
  if (parsed.data.payMethod === "sslcommerz" && !onlinePaymentReady()) return { error: t("অনলাইন পেমেন্ট এখন বন্ধ। ক্যাশ অন ডেলিভারি বেছে নিন।", "Online payment is off right now. Choose cash on delivery.") };
  if (isManual(parsed.data.payMethod) && !payNumber(parsed.data.payMethod, await getSettings())) return { error: t("এই পেমেন্ট এখন বন্ধ। অন্যটি বেছে নিন।", "This payment method is off right now. Choose another.") };

  await releaseAbandoned();
  let order;
  try {
    order = await createOrder({ ...parsed.data, lines: cartLines.data, userId: (await getUser())?.id });
  } catch (e) {
    if (!(e instanceof OrderError)) throw e;
    const say: Record<OrderError["code"], string> = {
      empty: t("কার্ট খালি।", "The cart is empty."),
      unavailable: t("কার্টের একটি পণ্য আর বিক্রি হচ্ছে না। কার্ট দেখে নিন।", "An item in the cart is no longer sold. Check the cart."),
      stock: t(`${e.item} এর এত স্টক নেই। কার্টে সংখ্যা কমান।`, `Not enough ${e.item} in stock. Lower the quantity in the cart.`),
      invalid: t("কুপন কোডটি সঠিক নয়।", "That coupon code is not valid."), expired: t("কুপনের মেয়াদ শেষ।", "That coupon has expired."),
      used_up: t("কুপনটির ব্যবহার শেষ হয়ে গেছে।", "That coupon has been fully used."), min_order: t("এই কুপনের জন্য আরও বেশি টাকার অর্ডার লাগবে।", "This coupon needs a larger order."),
    };
    return { error: say[e.code] };
  }
  (await cookies()).set("order_key", order.tranId, { ...cookieOptions, maxAge: 7 * 24 * 3600 });
  if (order.payMethod === "sslcommerz") {
    const url = await paymentPage(order);
    if (!url) {
      await failPayment(order.tranId);
      return { error: t("পেমেন্ট পেজ খোলা যায়নি, তাই অর্ডারটি বাতিল হয়েছে। আবার চেষ্টা করুন বা ক্যাশ অন ডেলিভারি নিন।", "The payment page did not open, so the order was cancelled. Try again or choose cash on delivery.") };
    }
    return { go: url };
  }
  return { go: `/orders/${order.number}?new=1` };
}

export async function sendTrx(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  if (!(await allow(`trx:${await clientIp()}`, 15, 15))) return { error: t("অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার দিন।", "Too many tries. Try again in 15 minutes.") };
  const [[o], user, jar] = await Promise.all([db.select().from(orders).where(eq(orders.number, String(form.get("number") ?? ""))), getUser(), cookies()]);
  if (!o || !((user && o.userId === user.id) || jar.get("order_key")?.value === o.tranId)) return { error: t("অর্ডারটি পাওয়া যায়নি। অর্ডার ট্র্যাক পেজ থেকে আবার খুলুন।", "Order not found. Open it again from the tracking page.") };
  const parsed = v.trx.safeParse({ payer: String(form.get("payer") ?? ""), trxId: String(form.get("trxId") ?? "") });
  if (!parsed.success) return { error: t("মোবাইল নম্বর আর ট্রানজেকশন আইডি মিলিয়ে দেখুন।", "Check the mobile number and the transaction ID."), fields: parsed.error.issues.map((i) => String(i.path[0])) };
  const r = await submitTrx(o.id, parsed.data.payer, parsed.data.trxId);
  if (r === "used") return { error: t("এই আইডি অন্য অর্ডারে দেওয়া হয়েছে। মেসেজ দেখে মিলিয়ে নিন।", "That ID was used on another order. Check your message."), fields: ["trxId"] };
  revalidatePath(`/orders/${o.number}`);
  return r === "ok" ? { ok: t("আইডি পেয়েছি", "We have the ID") } : { error: t("এই অর্ডারে আর আইডি দেওয়া যায় না।", "This order no longer takes an ID.") };
}

export async function trackOrder(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  if (!(await allow(`track:${await clientIp()}`, 15, 15))) return { error: t("অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার দেখুন।", "Too many tries. Try again in 15 minutes.") };
  const phone = v.phone.safeParse(String(form.get("phone") ?? ""));
  const number = String(form.get("number") ?? "").trim().toUpperCase();
  const [o] = phone.success ? await db.select().from(orders).where(and(eq(orders.number, number), eq(orders.phone, phone.data))) : [];
  if (!o) return { error: t("এই নম্বর ও ফোনের কোনো অর্ডার পাওয়া যায়নি। দুটোই মিলিয়ে দেখুন।", "No order matches that number and phone. Check both.") };
  (await cookies()).set("order_key", o.tranId, { ...cookieOptions, maxAge: 7 * 24 * 3600 });
  redirect(`/orders/${o.number}`);
}

export async function addReview(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  const user = await getUser();
  const productId = Number(form.get("productId")), rating = Number(form.get("rating")), body = String(form.get("body") ?? "").trim();
  if (!user) return { error: t("আগে লগইন করুন।", "Log in first.") };
  if (!Number.isInteger(productId) || !(rating >= 1 && rating <= 5) || !Number.isInteger(rating) || body.length < 5 || body.length > 1000)
    return { error: t("রেটিং দিন এবং অন্তত ৫ অক্ষরের মতামত লিখুন।", "Choose a rating and write at least 5 characters.") };
  if (!(await hasBought(user.id, productId))) return { error: t("পণ্যটি হাতে পাওয়ার পরে রিভিউ দেওয়া যায়।", "You can review a product after it is delivered.") };
  const done = await db.insert(reviews).values({ productId, userId: user.id, rating, body }).onConflictDoNothing().returning();
  return done.length ? { ok: t("রিভিউ জমা হয়েছে। দোকান দেখে নিলে এখানে দেখা যাবে।", "Review received. It appears here once the shop approves it.") } : { error: t("আপনি আগেই রিভিউ দিয়েছেন।", "You have already reviewed this.") };
}
