import { asc, eq } from "drizzle-orm";
import { Banknote, Calculator, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { Showcase, type ShowItem } from "@/components/shop/showcase";
import { Slider } from "@/components/shop/slider";
import { banners, db } from "@/db";
import { getProduct, listCategories, listProducts } from "@/lib/catalog";
import { categoryPhoto, kindPhoto } from "@/lib/demo-photos";
import { getT } from "@/lib/lang";

export default async function Home() {
  const [{ lang, t }, signs, cats, featured, offers] = await Promise.all([
    getT(), db.select().from(banners).where(eq(banners.active, true)).orderBy(asc(banners.sort)), listCategories(),
    listProducts({ featured: true }, 60), listProducts({ offer: true, sort: "price-asc", condition: "new" }, 10),
  ]);
  // One gadget of each kind, picks first. A banner that links to one of the picks puts that product at the front, under the banner's headline.
  const lead = featured.items.find((p) => signs[0]?.href === `/products/${p.slug}`);
  const picks = [...(lead ? [lead] : []), ...featured.items].filter((p, i, all) => all.findIndex((x) => x.art === p.art) === i).slice(0, 7);
  const show = (await Promise.all(picks.map((p) => getProduct(p.slug)))).flatMap((d, i): ShowItem[] => {
    const v = d && ([...d.variants].sort((a, b) => a.price - b.price).find((x) => x.stock > 0) ?? d.variants[0]), p = picks[i];
    return v ? [{ id: p.id, slug: p.slug, name: p.name, line: p === lead ? t(signs[0].titleBn, signs[0].titleEn) : t(p.summaryBn, p.summaryEn), image: p.images[0] ?? null, art: p.art, color: v.colorHex, specs: d.product.specs.slice(0, 3).map((x) => ({ name: t(x.bn || x.en, x.en), value: x.value })), variant: { id: v.id, label: [v.option, v.colorName].filter(Boolean).join(", "), price: v.price, compareAt: v.compareAt, stock: v.stock } }] : [];
  });
  const showing = show.length >= 3, main = showing ? undefined : signs[0], rest = showing && !lead ? signs : signs.slice(1);
  return (
    <>
      <h1 className="sr-only">{t("ল্যাপটপ, ফোন ও গ্যাজেটের দোকান", "Laptop, phone and gadget shop")}</h1>
      {showing && <Showcase items={show} lang={lang} />}
      {main && <Banner b={main} t={t} top />}
      <section className="wrap pt-8">
        <dl className="grid grid-cols-2 gap-y-6 rounded-xl border border-line py-6 lg:grid-cols-4">
          {[
            { icon: Banknote, a: t("হাতে পেয়ে টাকা দিন", "Pay when it arrives"), b: t("সারা দেশে ক্যাশ অন ডেলিভারি", "Cash on delivery everywhere") },
            { icon: Calculator, a: t("কিস্তিতে কিনুন", "Pay by instalment"), b: t("পণ্যের পেজেই মাসিক হিসাব", "Monthly amount on every product") },
            { icon: ShieldCheck, a: t("লিখিত ওয়ারেন্টি", "Written warranty"), b: t("মেয়াদ বিবরণে লেখা থাকে", "The period is in the details") },
            { icon: Truck, a: t("ঘরে পৌঁছে দেওয়া", "Delivered to your door"), b: t("ঢাকা ও সারা দেশে", "In Dhaka and beyond") },
          ].map(({ icon: Icon, a, b }) => <div key={a} className="perk group flex flex-col items-center px-3 text-center"><dt className="font-semibold"><span className="mx-auto mb-2.5 grid size-12 place-items-center rounded-xl bg-mist text-brand transition duration-300 group-hover:-translate-y-1 group-hover:bg-brand group-hover:text-white"><Icon aria-hidden className="size-6" /></span>{a}</dt><dd className="text-sm text-soft">{b}</dd></div>)}
        </dl>
      </section>
      <nav aria-label={t("ক্যাটাগরি অনুযায়ী কিনুন", "Shop by category")} className="wrap pt-10">
        <ul className="grid grid-cols-4 gap-x-3 gap-y-5 lg:grid-cols-7 lg:gap-x-5">
          {cats.map((c) => (
            <li key={c.id}><Link href={`/products?category=${c.slug}`} className="rise group block text-center font-semibold transition-colors hover:text-brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="mx-auto mb-2 block aspect-square max-w-[7.5rem] overflow-hidden rounded-full bg-mist transition duration-300 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[0_14px_26px_-10px_rgba(0,96,236,.45)]"><img src={categoryPhoto(c.art)} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" /></span>{t(c.nameBn, c.nameEn)}
            </Link></li>
          ))}
        </ul>
      </nav>
      <section className="wrap pt-14">
        <div className="rise mb-6 flex items-baseline justify-between gap-4">
          <h2 className="sign text-3xl">{t("বাছাই করা পণ্য", "Our picks")}</h2>
          <Link href="/products" className="link">{t("সব পণ্য দেখুন", "See all products")}</Link>
        </div>
        <ProductGrid items={featured.items.slice(0, 9)} lang={lang} lead={featured.items.length >= 9} morph />
      </section>
      {rest.map((b) => <section key={b.id} className="rise wrap pt-16"><Banner b={b} t={t} /></section>)}
      {offers.items.length > 0 && (
        <section className="wrap overflow-hidden pt-16">
          <Slider previous={t("আগেরগুলো", "Previous")} next={t("পরেরগুলো", "Next")} title={<h2 className="sign text-3xl">{t("এখন কম দামে", "Reduced right now")}</h2>}>{offers.items.map((p) => <ProductCard key={p.id} p={p} lang={lang} />)}</Slider>
        </section>
      )}
    </>
  );
}

function Banner({ b, t, top }: { b: typeof banners.$inferSelect; t: (bn: string, en: string) => string; top?: boolean }) {
  return <Link href={b.href} className={`group grid overflow-hidden bg-ink text-white md:grid-cols-2 ${top ? "" : "rounded-lg"}`}>
    <div className="flex flex-col items-start justify-center px-6 py-10 md:px-12 md:py-16"><h2 className="sign text-3xl leading-tight md:text-5xl">{t(b.titleBn, b.titleEn)}</h2><p className="mt-3 text-lg text-white/85">{t(b.textBn, b.textEn)}</p><span className="btn mt-7 group-hover:!bg-white group-hover:!text-ink">{t("দেখে নিন", "Take a look")}</span></div>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <div className="min-h-56 overflow-hidden"><img src={b.image ?? kindPhoto(b.art)} alt="" className={`h-full max-h-[28rem] w-full transition-transform duration-700 group-hover:scale-[1.03] ${b.image ? "object-contain" : "object-cover"}`} /></div>
  </Link>;
}
