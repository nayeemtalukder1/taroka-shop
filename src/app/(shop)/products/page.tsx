import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/product-card";
import { listBrands, listCategories, listProducts, type Filters } from "@/lib/catalog";
import { num, toLatinDigits } from "@/lib/i18n";
import { getT } from "@/lib/lang";

type Search = Promise<Record<string, string | string[] | undefined>>;
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("সব পণ্য", "All products") };
}

export default async function Products({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams, one = (k: string) => { const x = sp[k]; return (Array.isArray(x) ? x[0] : x)?.slice(0, 100) || undefined; };
  const int = (k: string) => { const n = parseInt(toLatinDigits(one(k) ?? ""), 10); return n > 0 && n < 1e9 ? n : undefined; };
  const cond = one("condition");
  const f: Filters = { q: one("q"), category: one("category"), brand: one("brand"), min: int("min"), max: int("max"), condition: cond === "new" || cond === "used" ? cond : undefined, offer: one("offer") === "1", inStock: one("stock") === "1", sort: one("sort"), page: Math.min(int("page") ?? 1, 1000) };
  const [{ lang, t }, { items, total, pages }, cats, brands] = await Promise.all([getT(), listProducts(f), listCategories(), listBrands()]);
  const cat = cats.find((c) => c.slug === f.category);
  const title = f.q ? t(`"${f.q}" এর ফলাফল`, `Results for "${f.q}"`) : cat ? t(cat.nameBn, cat.nameEn) : f.condition === "used" ? t("ব্যবহৃত ডিভাইস", "Used devices") : f.offer ? t("অফার", "Offers") : t("সব পণ্য", "All products");
  const pageHref = (n: number) => { const q = new URLSearchParams(); for (const k of ["q", "category", "brand", "min", "max", "condition", "offer", "stock", "sort"]) { const x = one(k); if (x) q.set(k, x); } if (n > 1) q.set("page", String(n)); return `/products?${q}`; };
  const filters = (
    <form action="/products" className="space-y-5">
      {f.q && <input type="hidden" name="q" value={f.q} />}
      <label className="block"><span className="label">{t("ক্যাটাগরি", "Category")}</span><select name="category" defaultValue={f.category ?? ""} className="field"><option value="">{t("সব", "All")}</option>{cats.map((c) => <option key={c.id} value={c.slug}>{t(c.nameBn, c.nameEn)}</option>)}</select></label>
      <label className="block"><span className="label">{t("ব্র্যান্ড", "Brand")}</span><select name="brand" defaultValue={f.brand ?? ""} className="field"><option value="">{t("সব", "All")}</option>{brands.map((b) => <option key={b}>{b}</option>)}</select></label>
      <fieldset><legend className="label">{t("দাম (টাকা)", "Price (৳)")}</legend><div className="flex gap-2"><input name="min" inputMode="numeric" defaultValue={f.min} placeholder={t("সর্বনিম্ন", "Min")} aria-label={t("সর্বনিম্ন দাম", "Lowest price")} className="field" /><input name="max" inputMode="numeric" defaultValue={f.max} placeholder={t("সর্বোচ্চ", "Max")} aria-label={t("সর্বোচ্চ দাম", "Highest price")} className="field" /></div></fieldset>
      <label className="block"><span className="label">{t("অবস্থা", "Condition")}</span><select name="condition" defaultValue={f.condition ?? ""} className="field"><option value="">{t("সব", "All")}</option><option value="new">{t("নতুন", "New")}</option><option value="used">{t("ব্যবহৃত", "Used")}</option></select></label>
      <label className="block"><span className="label">{t("সাজান", "Sort by")}</span><select name="sort" defaultValue={f.sort ?? ""} className="field"><option value="">{t("বাছাই করা আগে", "Our picks first")}</option><option value="price-asc">{t("কম দাম আগে", "Lowest price")}</option><option value="price-desc">{t("বেশি দাম আগে", "Highest price")}</option><option value="newest">{t("নতুন আগে", "Newest")}</option></select></label>
      <label className="flex items-center gap-2"><input type="checkbox" name="offer" value="1" defaultChecked={f.offer} className="size-5 accent-brand" />{t("শুধু অফার", "Offers only")}</label>
      <label className="flex items-center gap-2"><input type="checkbox" name="stock" value="1" defaultChecked={f.inStock} className="size-5 accent-brand" />{t("স্টকে আছে", "In stock")}</label>
      <button className="btn w-full">{t("ফিল্টার করুন", "Apply filters")}</button>
      <Link href="/products" className="link block text-center">{t("সব ফিল্টার মুছুন", "Clear filters")}</Link>
    </form>
  );
  return (
    <div className="wrap pt-9">
      <h1 className="sign text-4xl">{title}</h1>
      <p className="mt-1 text-soft">{t(`${num(total, lang)}টি পণ্য`, `${total} ${total === 1 ? "product" : "products"}`)}</p>
      <div className="mt-7 grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-12">
        <details className="rounded-lg border border-line p-4 lg:hidden"><summary className="font-semibold">{t("ফিল্টার ও সাজানো", "Filter and sort")}</summary><div className="pt-4">{filters}</div></details>
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {items.length ? <div className="[&>div]:lg:grid-cols-3"><ProductGrid key={pageHref(f.page!)} items={items} lang={lang} morph /></div>
            : <div className="rounded-lg bg-mist p-10 text-center"><p className="text-xl font-semibold">{t("এই ফিল্টারে কোনো পণ্য নেই", "Nothing matches these filters")}</p><p className="mt-1">{t("দামের সীমা বাড়ান বা ফিল্টার মুছে দেখুন।", "Widen the price range or clear the filters.")}</p></div>}
          {pages > 1 && <nav aria-label={t("পেজ", "Pages")} className="mt-12 flex items-center justify-center gap-4">
            {f.page! > 1 && <Link className="btn btn-quiet" href={pageHref(f.page! - 1)}>{t("আগের পেজ", "Previous")}</Link>}
            <span>{t(`পেজ ${num(f.page!, lang)} / ${num(pages, lang)}`, `Page ${f.page} of ${pages}`)}</span>
            {f.page! < pages && <Link className="btn btn-quiet" href={pageHref(f.page! + 1)}>{t("পরের পেজ", "Next")}</Link>}
          </nav>}
        </div>
      </div>
    </div>
  );
}
