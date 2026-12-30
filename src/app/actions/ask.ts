"use server";
import { listCategories, listProducts, type Filters } from "@/lib/catalog";
import { understand } from "@/lib/ask";
import { money } from "@/lib/i18n";
import { getT } from "@/lib/lang";

/** Turns a sentence into filters, and returns the first few matches with the address of the full list. */
export async function ask(raw: string) {
  const text = String(raw ?? "").slice(0, 120), a = understand(text), { lang, t } = await getT();
  const cat = a.art ? (await listCategories()).find((c) => c.art === a.art) : undefined;
  const f: Filters = { category: cat?.slug, min: a.min, max: a.max, condition: a.used ? "used" : undefined, offer: a.offer, sort: a.sort };
  let found = await listProducts({ ...f, q: a.words || undefined }, 4), q = a.words;
  // Words we do not know ("for my classes") should not empty a clear request.
  if (!found.total && q && (cat || a.min || a.max || a.used || a.offer)) { q = ""; found = await listProducts(f, 4); }
  const params = new URLSearchParams(Object.entries({ q, category: cat?.slug, min: a.min, max: a.max, condition: f.condition, offer: a.offer ? "1" : "", sort: a.sort }).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
  const got = [cat && t(cat.nameBn, cat.nameEn), a.min && a.max ? `${money(a.min, lang)} – ${money(a.max, lang)}` : a.max ? t(`${money(a.max, lang)} পর্যন্ত`, `up to ${money(a.max, lang)}`) : a.min ? t(`${money(a.min, lang)} থেকে`, `from ${money(a.min, lang)}`) : "", a.used && t("ব্যবহৃত", "used"), a.offer && t("অফারে", "on offer"), q && `"${q}"`].filter((x): x is string => !!x);
  return { text, got, total: found.total, href: `/products?${params}`, items: found.items.map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0] ?? null, art: p.art, color: p.color })) };
}
export type Answer = Awaited<ReturnType<typeof ask>>;
