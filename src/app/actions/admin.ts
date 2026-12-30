"use server";
import { and, eq, notInArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { banners, categories, coupons, db, products, reviews, sessions, settings, users, variants } from "@/db";
import { artNames } from "@/components/device-art";
import { requireAdmin } from "@/lib/auth";
import { toLatinDigits } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { changeStatus, recordRefund, settleManual, type OrderStatus } from "@/lib/orders";
import { hashPassword, verifyPassword } from "@/lib/password";
import { phone as mobile, safePath } from "@/lib/validate";
import type { FormState } from "./shop";

const text = (max: number) => z.string().trim().max(max);
const taka = z.number().int().min(0).max(100_000_000);
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80);
const image = z.string().regex(/^\/media\/[0-9a-f-]{36}$/);
const productInput = z.object({
  id: z.number().int().positive().nullable(), name: text(120).min(2), slug, brand: text(60), categoryId: z.number().int().positive(),
  summaryEn: text(200), summaryBn: text(200), descriptionEn: text(5000), descriptionBn: text(5000),
  status: z.enum(["draft", "active", "archived"]), condition: z.enum(["new", "used"]), featured: z.boolean(),
  images: z.array(image).max(8), specs: z.array(z.object({ en: text(60).min(1), bn: text(60), value: text(200).min(1) })).max(30),
  variants: z.array(z.object({
    id: z.number().int().positive().nullable(), sku: text(40).min(1), option: text(60), colorName: text(40), colorHex: z.string().regex(/^#[0-9a-f]{6}$/i),
    price: taka.min(1), compareAt: taka.nullable(), stock: z.number().int().min(0).max(100_000), stockBefore: z.number().int().min(0),
  })).min(1).max(60),
});
export type ProductInput = z.infer<typeof productInput>;
const refresh = () => revalidatePath("/", "layout");
const duplicate = (e: unknown) => { for (let x = e as { code?: string; cause?: unknown } | undefined; x; x = x.cause as typeof x) if (x.code === "23505") return true; return false; };
const linked = (e: unknown) => { for (let x = e as { code?: string; cause?: unknown } | undefined; x; x = x.cause as typeof x) if (x.code === "23503" || x.code === "23001") return true; return false; };

export async function saveProduct(raw: unknown): Promise<{ error: string; field?: string } | { id: number }> {
  await requireAdmin();
  const { t } = await getT();
  const parsed = productInput.safeParse(raw);
  if (!parsed.success) {
    const field = parsed.error.issues[0].path.join(".");
    const why = field.startsWith("variants") ? t("ভ্যারিয়েন্টের SKU, দাম ও স্টক দেখুন।", "Check each variant's SKU, price and stock.") : field.startsWith("specs") ? t("স্পেসিফিকেশনের নাম ও মান দুটোই লিখুন।", "Give every specification a name and a value.") : field === "slug" ? t("লিংকে শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও হাইফেন চলে।", "The link can use only lowercase letters, numbers and hyphens.") : t("চিহ্নিত তথ্য ঠিক করুন।", "Fix the marked field.");
    return { error: why, field };
  }
  const { id, variants: list, ...p } = parsed.data;
  try {
    const saved = await db.transaction(async (tx) => {
      const [row] = id ? await tx.update(products).set({ ...p, updatedAt: new Date() }).where(eq(products.id, id)).returning({ id: products.id }) : await tx.insert(products).values(p).returning({ id: products.id });
      if (!row) throw new Error("Product not found");
      const keep = list.flatMap((v) => (v.id ? [v.id] : []));
      await tx.delete(variants).where(and(eq(variants.productId, row.id), keep.length ? notInArray(variants.id, keep) : undefined));
      for (const [sort, { id: vid, stock, stockBefore, ...v }] of list.entries()) {
        // Stock is applied as a change, so orders placed while the form was open still count.
        if (vid) await tx.update(variants).set({ ...v, sort, stock: sql`greatest(${variants.stock} + ${stock - stockBefore}, 0)` }).where(and(eq(variants.id, vid), eq(variants.productId, row.id)));
        else await tx.insert(variants).values({ ...v, stock, sort, productId: row.id });
      }
      return row.id;
    });
    refresh();
    return { id: saved };
  } catch (e) {
    if (duplicate(e)) return { error: t("এই লিংক বা SKU আগেই ব্যবহার হয়েছে।", "That link or SKU is already in use.") };
    if (linked(e)) return { error: t("ক্যাটাগরিটি আর নেই।", "That category no longer exists.") };
    throw e;
  }
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  await db.delete(products).where(eq(products.id, Number(form.get("id"))));
  refresh();
  redirect("/admin/products");
}

export async function moveOrder(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { t } = await getT();
  const id = Number(form.get("id")), to = String(form.get("to"));
  if (to === "refunded") {
    const ok = await recordRefund(id, admin.name);
    refresh();
    return ok ? { ok: t("ফেরত হিসেবে লেখা হয়েছে", "Recorded as refunded") } : { error: t("এই অর্ডারে ফেরত লেখা যায় না।", "This order cannot be marked refunded.") };
  }
  if (to === "received" || to === "rejected") {
    const ok = await settleManual(id, to === "received", String(form.get("trxId") ?? ""), admin.name);
    refresh();
    return ok ? { ok: to === "received" ? t("পেমেন্ট নিশ্চিত হয়েছে", "Payment confirmed") : t("কাস্টমারকে আবার আইডি দিতে বলা হবে", "The customer will be asked again") } : { error: t("আইডি বা অর্ডার বদলে গেছে। পেজ আবার লোড করে মিলিয়ে নিন।", "The ID or the order has changed. Reload the page and check again.") };
  }
  const r = await changeStatus(id, to as OrderStatus, admin.name);
  refresh();
  return r === "ok" ? { ok: t("অর্ডার আপডেট হয়েছে", "Order updated") } : { error: r === "unpaid" ? t("পেমেন্ট এখনও আসেনি।", "The payment has not arrived yet.") : t("অর্ডারের অবস্থা আগেই বদলে গেছে। পেজ আবার লোড করুন।", "The order has already moved on. Reload the page.") };
}

const n = (f: FormData, k: string) => { const s = toLatinDigits(String(f.get(k) ?? "")).replace(/[,\s]/g, ""); return s === "" ? null : Number(s); };
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const bad = async (): Promise<FormState> => { const { t } = await getT(); return { error: t("সব ঘর ঠিকভাবে পূরণ করুন।", "Fill in every field correctly.") }; };
const saved = async (): Promise<FormState> => { refresh(); const { t } = await getT(); return { ok: t("সেভ হয়েছে", "Saved") }; };

export async function saveCategory(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const r = z.object({ slug, nameEn: text(50).min(1), nameBn: text(50).min(1), art: z.enum(artNames as [string]), sort: z.number().int().min(0).max(999) })
    .safeParse({ slug: str(f, "slug"), nameEn: str(f, "nameEn"), nameBn: str(f, "nameBn"), art: str(f, "art"), sort: n(f, "sort") ?? 0 });
  if (!r.success) return bad();
  const id = n(f, "id");
  try { if (id) await db.update(categories).set(r.data).where(eq(categories.id, id)); else await db.insert(categories).values(r.data); }
  catch (e) { if (duplicate(e)) return { error: (await getT()).t("এই লিংক আগেই আছে।", "That link is already in use.") }; throw e; }
  return saved();
}
export async function deleteCategory(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  try { await db.delete(categories).where(eq(categories.id, n(f, "id") ?? 0)); }
  catch (e) { if (linked(e)) return { error: (await getT()).t("এতে পণ্য আছে। আগে পণ্যগুলো অন্য ক্যাটাগরিতে নিন।", "It still has products. Move them to another category first.") }; throw e; }
  return saved();
}

export async function saveCoupon(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const until = str(f, "expires");
  const r = z.object({ code: z.string().regex(/^[A-Z0-9]{3,20}$/), type: z.enum(["percent", "fixed"]), value: taka.min(1), minOrder: taka, maxDiscount: taka.min(1).nullable(), usageLimit: taka.min(1).nullable(), expiresAt: z.date().nullable(), active: z.boolean() })
    .refine((c) => c.type !== "percent" || c.value <= 100)
    .safeParse({ code: str(f, "code").toUpperCase(), type: str(f, "type"), value: n(f, "value"), minOrder: n(f, "minOrder") ?? 0, maxDiscount: n(f, "maxDiscount"), usageLimit: n(f, "usageLimit"), expiresAt: until ? new Date(`${until}T23:59:59+06:00`) : null, active: f.get("active") === "on" });
  if (!r.success) return bad();
  const id = n(f, "id");
  try { if (id) await db.update(coupons).set(r.data).where(eq(coupons.id, id)); else await db.insert(coupons).values(r.data); }
  catch (e) { if (duplicate(e)) return { error: (await getT()).t("এই কোড আগেই আছে।", "That code already exists.") }; throw e; }
  return saved();
}
export async function deleteCoupon(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin(); await db.delete(coupons).where(eq(coupons.id, n(f, "id") ?? 0)); return saved();
}

export async function saveBanner(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const r = z.object({ titleEn: text(80).min(1), titleBn: text(80).min(1), textEn: text(160), textBn: text(160), href: z.string().min(1), image: image.nullable(), art: z.enum(artNames as [string]), sort: z.number().int().min(0).max(999), active: z.boolean() })
    .safeParse({ titleEn: str(f, "titleEn"), titleBn: str(f, "titleBn"), textEn: str(f, "textEn"), textBn: str(f, "textBn"), href: safePath(str(f, "href"), ""), image: str(f, "image") || null, art: str(f, "art"), sort: n(f, "sort") ?? 0, active: f.get("active") === "on" });
  if (!r.success) return bad();
  const id = n(f, "id");
  if (id) await db.update(banners).set(r.data).where(eq(banners.id, id)); else await db.insert(banners).values(r.data);
  return saved();
}
export async function deleteBanner(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin(); await db.delete(banners).where(eq(banners.id, n(f, "id") ?? 0)); return saved();
}

export async function moderateReview(f: FormData) {
  await requireAdmin();
  await db.update(reviews).set({ status: f.get("to") === "approved" ? "approved" : "rejected" }).where(eq(reviews.id, Number(f.get("id"))));
  refresh();
}

export async function saveSettings(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const r = z.object({
    nameEn: text(40).min(1), nameBn: text(40).min(1), phone: z.string().regex(/^[+\d\s-]{0,20}$/), whatsapp: z.string().regex(/^[+\d\s-]{0,20}$/), email: z.union([z.literal(""), z.email()]),
    addressEn: text(200), addressBn: text(200), shipDhaka: taka, shipOutside: taka, freeShippingOver: taka,
    manualPay: z.enum(["demo", "on", "off"]), bkash: z.union([z.literal(""), mobile]), nagad: z.union([z.literal(""), mobile]),
    emi: z.array(z.object({ months: z.number().int().min(1).max(60), feePercent: z.number().min(0).max(100) })).max(8),
  }).safeParse({
    ...Object.fromEntries(["nameEn", "nameBn", "email", "addressEn", "addressBn", "manualPay", "bkash", "nagad"].map((k) => [k, str(f, k)])), phone: toLatinDigits(str(f, "phone")), whatsapp: toLatinDigits(str(f, "whatsapp")),
    shipDhaka: n(f, "shipDhaka"), shipOutside: n(f, "shipOutside"), freeShippingOver: n(f, "freeShippingOver") ?? 0,
    emi: toLatinDigits(str(f, "emi")).split(",").map((s) => s.trim()).filter(Boolean).map((s) => { const [m, p] = s.split(":"); return { months: Number(m), feePercent: Number(p ?? 0) }; }),
  });
  if (!r.success) return bad();
  await db.insert(settings).values({ key: "shop", value: r.data }).onConflictDoUpdate({ target: settings.key, set: { value: r.data } });
  return saved();
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { t } = await getT();
  const next = String(f.get("next") ?? "");
  const [u] = await db.select().from(users).where(eq(users.id, admin.id));
  if (!(await verifyPassword(String(f.get("current") ?? ""), u.passwordHash))) return { error: t("এখনকার পাসওয়ার্ড মেলেনি।", "The current password does not match.") };
  if (next.length < 10 || next.length > 200) return { error: t("নতুন পাসওয়ার্ড অন্তত ১০ অক্ষরের দিন।", "Use at least 10 characters for the new password.") };
  await db.update(users).set({ passwordHash: await hashPassword(next) }).where(eq(users.id, admin.id));
  await db.delete(sessions).where(eq(sessions.userId, admin.id));
  redirect("/admin/login");
}
