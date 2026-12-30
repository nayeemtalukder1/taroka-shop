import { and, asc, eq, ilike, or, sql } from "drizzle-orm";
import Link from "next/link";
import { ProductPhoto } from "@/components/product-card";
import { categories, db, products, variants } from "@/db";
import { requirePanel } from "@/lib/auth";
import { withPhotos } from "@/lib/demo-photos";
import { money, num } from "@/lib/i18n";
import { getT } from "@/lib/lang";
export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [user, sp, { lang, t }] = await Promise.all([requirePanel(), searchParams, getT()]);
  const q = String(sp.q ?? "").trim().slice(0, 60), like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const list = await db.select({ id: products.id, slug: products.slug, name: products.name, status: products.status, images: products.images, art: categories.art, bn: categories.nameBn, en: categories.nameEn, price: sql<number | null>`min(${variants.price})::int`, stock: sql<number>`coalesce(sum(${variants.stock}), 0)::int`, color: sql<string | null>`min(${variants.colorHex})` })
    .from(products).innerJoin(categories, eq(categories.id, products.categoryId)).leftJoin(variants, eq(variants.productId, products.id)).where(and(q ? or(ilike(products.name, like), ilike(products.brand, like), ilike(variants.sku, like)) : undefined)).groupBy(products.id, categories.id).orderBy(asc(products.name)).limit(300);
  const label = { active: t("চালু", "Live"), draft: t("ড্রাফট", "Draft"), archived: t("আর্কাইভ", "Archived") };
  return <><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="sign text-3xl">{t("পণ্য ও স্টক", "Products and stock")}</h1>{user.canEdit && <Link className="btn" href="/admin/products/new">{t("নতুন পণ্য যোগ করুন", "Add a product")}</Link>}</div>
    <form className="mb-5 flex max-w-lg gap-2"><input name="q" type="search" defaultValue={q} className="field" aria-label={t("পণ্য খুঁজুন", "Search products")} placeholder={t("নাম, ব্র্যান্ড বা SKU", "Name, brand or SKU")} /><button className="btn btn-quiet">{t("খুঁজুন", "Search")}</button></form>
    <div className="overflow-x-auto"><table className="tbl"><thead><tr><th></th>{[t("পণ্য", "Product"), t("ক্যাটাগরি", "Category"), t("শুরুর দাম", "Price from"), t("মোট স্টক", "Total stock"), t("অবস্থা", "Visibility")].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{list.map((p) => <tr key={p.id}><td className="w-16"><ProductPhoto images={withPhotos(p.slug, p.images)} art={p.art} color={p.color ?? "#c9ccd4"} alt="" width={120} className="size-12 rounded" /></td><td><Link className="link font-semibold" href={`/admin/products/${p.id}`}>{p.name}</Link></td><td>{t(p.bn, p.en)}</td><td className="price">{p.price ? money(p.price, lang) : ""}</td><td className={p.stock ? "" : "font-semibold text-danger"}>{num(p.stock, lang)}</td><td>{label[p.status]}</td></tr>)}</tbody></table></div>{!list.length && <p className="py-8 text-soft">{t("কোনো পণ্য পাওয়া যায়নি।", "No products found.")}</p>}</>;
}
