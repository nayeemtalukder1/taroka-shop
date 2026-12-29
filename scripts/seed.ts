import { count, eq } from "drizzle-orm";
import { banners, categories, coupons, db, orderEvents, orders, products, settings, users, variants, type Spec } from "../src/db";
import { createOrder, changeStatus } from "../src/lib/orders";
import { hashPassword } from "../src/lib/password";

// Every brand and product here is invented for the demo.
const cats = [
  ["laptops", "Laptops", "ল্যাপটপ", "laptop"], ["phones", "Phones", "ফোন", "phone"], ["tablets", "Tablets", "ট্যাবলেট", "tablet"],
  ["watches", "Watches", "ঘড়ি", "watch"], ["audio", "Audio", "অডিও", "audio"], ["desktops", "Desktops", "ডেস্কটপ", "desktop"],
  ["accessories", "Accessories", "অ্যাক্সেসরিজ", "accessory"],
] as const;
const C = { ink: ["Kajol black", "#2b2833"], silver: ["Rupali silver", "#c9ccd4"], blue: ["Indigo", "#3b4d8f"], green: ["Kochu green", "#4c7a5d"], rose: ["Golapi", "#d98aa0"], gold: ["Shorisha", "#d9a62e"] } as const;
type Col = keyof typeof C;
type P = { c: string; n: string; b: string; en: string; bn: string; opts: [string, number, number?][]; cols: Col[]; specs: [string, string, string][]; feat?: boolean; used?: boolean; stock?: number };
const S = { cpu: ["Processor", "প্রসেসর"], ram: ["Memory", "মেমোরি"], scr: ["Display", "ডিসপ্লে"], bat: ["Battery", "ব্যাটারি"], cam: ["Camera", "ক্যামেরা"], wt: ["Weight", "ওজন"], port: ["Ports", "পোর্ট"], water: ["Water resistance", "পানি প্রতিরোধ"], war: ["Warranty", "ওয়ারেন্টি"] } as const;
const s = (k: keyof typeof S, v: string): [string, string, string] => [S[k][0], S[k][1], v];
const list: P[] = [
  { c: "laptops", n: "Meghna Book 14", b: "Meghna", en: "A light 14-inch laptop that lasts a full day of classes.", bn: "হালকা ১৪ ইঞ্চি ল্যাপটপ, এক চার্জে সারাদিনের ক্লাস।", opts: [["16GB / 512GB", 118900, 126000], ["24GB / 1TB", 149900]], cols: ["silver", "ink", "blue"], specs: [s("cpu", "10-core M4x"), s("scr", "14-inch, 2560 x 1600, 120Hz"), s("bat", "18 hours of video"), s("wt", "1.24 kg"), s("port", "2 USB-C, HDMI"), s("war", "2 years")], feat: true },
  { c: "laptops", n: "Meghna Book Pro 16", b: "Meghna", en: "Room and power for video editing and large codebases.", bn: "ভিডিও এডিটিং আর বড় কোড প্রজেক্টের জন্য যথেষ্ট শক্তি ও জায়গা।", opts: [["32GB / 1TB", 289900], ["64GB / 2TB", 368900, 385000]], cols: ["ink", "silver"], specs: [s("cpu", "16-core M4x Pro"), s("scr", "16-inch mini-LED, 1600 nits"), s("bat", "21 hours of video"), s("wt", "2.1 kg"), s("port", "3 USB-C, HDMI, SD card"), s("war", "2 years")], feat: true },
  { c: "laptops", n: "Rupsha Note 15", b: "Rupsha", en: "The sensible choice for office work and online classes.", bn: "অফিসের কাজ আর অনলাইন ক্লাসের জন্য সাশ্রয়ী পছন্দ।", opts: [["8GB / 256GB", 62500, 67900], ["16GB / 512GB", 74900]], cols: ["silver", "green"], specs: [s("cpu", "8-core R5"), s("scr", "15.6-inch Full HD"), s("bat", "11 hours"), s("wt", "1.7 kg"), s("war", "1 year")] },
  { c: "laptops", n: "Meghna Book 13 (2024)", b: "Meghna", en: "Inspected and cleaned. Battery health above 90%.", bn: "পরীক্ষা করা ও পরিষ্কার। ব্যাটারি হেলথ ৯০ শতাংশের বেশি।", opts: [["8GB / 256GB", 71900, 98000]], cols: ["silver"], specs: [s("cpu", "8-core M3x"), s("scr", "13.3-inch"), s("bat", "14 hours"), s("war", "6 months")], used: true, stock: 2 },
  { c: "phones", n: "Jonaki 9", b: "Jonaki", en: "A bright screen and a camera that handles dim rooms.", bn: "উজ্জ্বল স্ক্রিন, কম আলোতেও পরিষ্কার ছবি।", opts: [["8GB / 256GB", 79900], ["12GB / 512GB", 94900]], cols: ["blue", "ink", "rose"], specs: [s("scr", "6.3-inch OLED, 120Hz"), s("cam", "50MP main, 12MP ultrawide"), s("bat", "4,800 mAh, 45W"), s("water", "IP68"), s("war", "1 year")], feat: true },
  { c: "phones", n: "Jonaki 9 Ultra", b: "Jonaki", en: "Five times optical zoom in a titanium frame.", bn: "টাইটানিয়াম ফ্রেম, সাথে পাঁচ গুণ অপটিক্যাল জুম।", opts: [["12GB / 256GB", 134900, 142000], ["12GB / 512GB", 149900], ["16GB / 1TB", 172900]], cols: ["gold", "ink", "silver"], specs: [s("scr", "6.8-inch OLED, 1-120Hz"), s("cam", "200MP main, 5x zoom"), s("bat", "5,500 mAh, 65W"), s("water", "IP68"), s("war", "1 year")], feat: true },
  { c: "phones", n: "Jonaki Lite", b: "Jonaki", en: "Two-day battery at an easy price.", bn: "কম দামে দুই দিনের ব্যাটারি।", opts: [["6GB / 128GB", 24900, 27500], ["8GB / 256GB", 29900]], cols: ["green", "blue", "ink"], specs: [s("scr", "6.6-inch, 90Hz"), s("cam", "50MP"), s("bat", "6,000 mAh, 33W"), s("war", "1 year")], feat: true },
  { c: "phones", n: "Jonaki 8", b: "Jonaki", en: "Used, single owner, all functions checked.", bn: "ব্যবহৃত, এক মালিকের, সব ফাংশন পরীক্ষা করা।", opts: [["8GB / 128GB", 41900, 68000]], cols: ["ink"], specs: [s("scr", "6.2-inch OLED"), s("cam", "50MP"), s("war", "3 months")], used: true, stock: 1 },
  { c: "tablets", n: "Shapla Pad 11", b: "Shapla", en: "Drawing, notes and films on an 11-inch screen.", bn: "আঁকা, নোট আর সিনেমা, সবই ১১ ইঞ্চি স্ক্রিনে।", opts: [["128GB", 48900], ["256GB", 57900, 61000]], cols: ["rose", "silver", "blue"], specs: [s("scr", "11-inch, 90Hz"), s("bat", "12 hours"), s("wt", "462 g"), s("war", "1 year")], feat: true },
  { c: "tablets", n: "Shapla Pad Pro 13", b: "Shapla", en: "A 13-inch OLED canvas that pairs with a pen and keyboard.", bn: "১৩ ইঞ্চি OLED স্ক্রিন, পেন আর কিবোর্ড দুটোই চলে।", opts: [["256GB", 124900], ["512GB", 141900]], cols: ["ink", "silver"], specs: [s("scr", "13-inch OLED, 120Hz"), s("cpu", "10-core M4x"), s("bat", "13 hours"), s("war", "1 year")] },
  { c: "watches", n: "Projapoti Watch 3", b: "Projapoti", en: "Tracks sleep, walks and heart rate for five days per charge.", bn: "ঘুম, হাঁটা আর হার্ট রেট মাপে, এক চার্জে পাঁচ দিন।", opts: [["41mm", 18900, 20900], ["45mm", 20900]], cols: ["rose", "ink", "silver"], specs: [s("scr", "AMOLED, always on"), s("bat", "5 days"), s("water", "50 metres"), s("war", "1 year")], feat: true },
  { c: "audio", n: "Tuntuni Buds", b: "Tuntuni", en: "Small earbuds that quiet the Dhaka traffic.", bn: "ছোট ইয়ারবাডস, ঢাকার জ্যামের শব্দও কমে যায়।", opts: [["", 6490, 7500]], cols: ["silver", "ink", "green"], specs: [s("bat", "8 hours, 32 with case"), s("water", "IPX4"), s("war", "1 year")], feat: true },
  { c: "audio", n: "Tuntuni Studio", b: "Tuntuni", en: "Over-ear headphones with 40 hours of battery.", bn: "৪০ ঘণ্টা ব্যাটারির ওভার-ইয়ার হেডফোন।", opts: [["", 21900]], cols: ["ink", "gold"], specs: [s("bat", "40 hours"), s("wt", "268 g"), s("war", "1 year")] },
  { c: "desktops", n: "Padma One 24", b: "Padma", en: "An all-in-one desktop with a 4.5K screen.", bn: "এক বাক্সেই সব, ৪.৫কে স্ক্রিনের ডেস্কটপ।", opts: [["16GB / 512GB", 184900], ["24GB / 1TB", 219900, 229000]], cols: ["blue", "green", "silver"], specs: [s("scr", "24-inch, 4.5K"), s("cpu", "10-core M4x"), s("port", "4 USB-C, Ethernet"), s("war", "2 years")], feat: true },
  { c: "desktops", n: "Padma Mini", b: "Padma", en: "A full desktop that fits in one hand.", bn: "এক হাতে ধরা যায়, এমন পূর্ণ ডেস্কটপ।", opts: [["16GB / 256GB", 82900], ["32GB / 512GB", 112900]], cols: ["silver"], specs: [s("cpu", "10-core M4x"), s("port", "5 USB-C, HDMI, Ethernet"), s("war", "2 years")], stock: 3 },
  { c: "accessories", n: "Shuto 65W Charger", b: "Shuto", en: "Charges a laptop and a phone together. Comes with a 2 m cable.", bn: "ল্যাপটপ আর ফোন একসাথে চার্জ হয়। সাথে ২ মিটার কেবল।", opts: [["", 3290, 3900]], cols: ["silver", "ink"], specs: [s("port", "2 USB-C, 1 USB-A"), s("war", "18 months")] },
];

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), password = process.env.ADMIN_PASSWORD?.trim();
  if (!email || !password || password.length < 10) {
    console.warn("No admin account was made. Set ADMIN_EMAIL and an ADMIN_PASSWORD of 10+ characters, then run this again.");
    return;
  }
  const made = await db.insert(users).values({ name: "Admin", email, passwordHash: await hashPassword(password), role: "admin" }).onConflictDoNothing().returning();
  console.log(made.length ? "Admin account created." : "An account with the admin email already exists; its password was not changed.");
}

async function main() {
  await ensureAdmin();
  // The marker stops a later deploy from bringing the samples back after the owner deletes them.
  const [marker] = await db.select().from(settings).where(eq(settings.key, "seeded"));
  const [{ n }] = await db.select({ n: count() }).from(products);
  if (marker || n > 0) { console.log("The sample catalogue was already added, so nothing changed."); process.exit(0); }

  const vIds: number[] = [];
  await db.transaction(async (tx) => {
  const catIds: Record<string, number> = {};
  for (const [i, [slug, nameEn, nameBn, art]] of cats.entries())
    catIds[slug] = (await tx.insert(categories).values({ slug, nameEn, nameBn, art, sort: i }).returning())[0].id;

  for (const [pi, p] of list.entries()) {
    const slug = p.n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const [row] = await tx.insert(products).values({
      slug, name: p.n, brand: p.b, categoryId: catIds[p.c], summaryEn: p.en, summaryBn: p.bn,
      specs: p.specs.map(([en, bn, value]): Spec => ({ en, bn, value })), status: "active", featured: !!p.feat, condition: p.used ? "used" : "new",
      createdAt: new Date(Date.now() - (list.length - pi) * 86400_000),
    }).returning();
    let sort = 0;
    for (const [oi, [option, price, compareAt]] of p.opts.entries()) for (const c of p.cols) {
      const [v] = await tx.insert(variants).values({
        productId: row.id, sku: `${p.b.slice(0, 3).toUpperCase()}-${row.id}-${oi + 1}${c.slice(0, 2).toUpperCase()}`, option, colorName: C[c][0], colorHex: C[c][1],
        price, compareAt: compareAt ?? null, stock: p.stock ?? 8 + ((row.id * 7 + sort * 5) % 17), sort: sort++,
      }).returning();
      if (!p.used && !p.stock) vIds.push(v.id);
    }
  }
  await tx.insert(coupons).values([
    { code: "NOTUN10", type: "percent", value: 10, minOrder: 5000, maxDiscount: 3000 },
    { code: "TAROKA500", type: "fixed", value: 500, minOrder: 10000, usageLimit: 100 },
  ]);
  await tx.insert(banners).values([
    { titleEn: "Two days on one charge", titleBn: "এক চার্জে দুই দিন", textEn: "Jonaki Lite, from ৳24,900", textBn: "জোনাকি লাইট, শুরু ৳২৪,৯০০ থেকে", href: "/products/jonaki-lite", art: "phone", sort: 0 },
    { titleEn: "Used, checked, guaranteed", titleBn: "ব্যবহৃত, পরীক্ষিত, ওয়ারেন্টিসহ", textEn: "Every used device is tested by hand before sale", textBn: "বিক্রির আগে প্রতিটি ব্যবহৃত ডিভাইস হাতে পরীক্ষা করা হয়", href: "/products?condition=used", art: "laptop", sort: 1 },
  ]);

  await tx.insert(settings).values({ key: "seeded", value: true });
  });

  if (process.argv.includes("--demo-orders")) {
    const people = ["Sample Customer A", "Sample Customer B", "Sample Customer C", "Sample Customer D", "Sample Customer E"];
    for (let i = 0; i < 34; i++) {
      const age = (i * 11) % 29;
      const o = await createOrder({ name: people[i % 5], phone: `0170000000${i % 5}`, address: "Sample address", district: i % 3 ? "Dhaka" : "Sylhet", payMethod: "cod", lines: [{ variantId: vIds[(i * 13) % vIds.length], qty: 1 }] });
      const steps = i % 9 === 4 ? ["cancelled"] : age > 4 ? ["confirmed", "shipped", "delivered"] : age > 2 ? ["confirmed", "shipped"] : age > 0 ? ["confirmed"] : [];
      for (const st of steps) await changeStatus(o.id, st as "confirmed", "sample data");
      const createdAt = new Date(Date.now() - age * 86400_000 - i * 600_000);
      await db.update(orders).set({ createdAt, note: "Sample order" }).where(eq(orders.id, o.id));
      await db.update(orderEvents).set({ createdAt }).where(eq(orderEvents.orderId, o.id));
    }
  }
  console.log(`Added ${list.length} products.`);
  process.exit(0);
}
main().catch((e) => { console.error("Database step failed:", e?.cause?.message ?? e?.message ?? e); process.exit(1); });
