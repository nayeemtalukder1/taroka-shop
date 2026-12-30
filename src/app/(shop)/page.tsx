import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { DeviceArt } from "@/components/device-art";
import { ProductGrid } from "@/components/product-card";
import { HeroScene } from "@/components/shop/hero-scene";
import { Showcase, type ShowItem } from "@/components/shop/showcase";
import { ScrollDevice, WakeGroup } from "@/components/shop/wake";
import { banners, db } from "@/db";
import { getProduct, listCategories, listProducts } from "@/lib/catalog";
import { getT } from "@/lib/lang";

const tint: Record<string, string> = { laptop: "#c9ccd4", phone: "#4c7a5d", tablet: "#d98aa0", watch: "#d9a62e", audio: "#3b4d8f", desktop: "#4c7a5d", accessory: "#c9ccd4" };

export default async function Home() {
  const [{ lang, t }, signs, cats, featured, offers] = await Promise.all([
    getT(), db.select().from(banners).where(eq(banners.active, true)).orderBy(asc(banners.sort)), listCategories(),
    listProducts({ featured: true }, 60), listProducts({ offer: true, sort: "price-asc", condition: "new" }, 4),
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
      {main && (
        <HeroScene art={main.art} image={main.image} dayLabel={t("দিন করুন", "Make it day")} nightLabel={t("রাত করুন", "Make it night")}>
          <h2 className="sign text-[clamp(3rem,8vw,6.75rem)] !leading-[1.18] text-accent">{t(main.titleBn, main.titleEn)}</h2>
          <p className="mt-4 text-xl font-medium">{t(main.textBn, main.textEn)}</p>
          <Link href={main.href} className="btn mt-7 !bg-white !text-ink hover:!bg-accent">{t("দেখে নিন", "Take a look")}</Link>
        </HeroScene>
      )}
      <nav aria-label={t("ক্যাটাগরি অনুযায়ী কিনুন", "Shop by category")} className="bg-ink text-white">
        <WakeGroup as="ul" className="wrap grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7">
          {cats.map((c) => (
            <li key={c.id}><Link href={`/products?category=${c.slug}`} className="wake flex flex-col items-center gap-1 py-5 font-semibold hover:text-accent">
              <DeviceArt art={c.art} color={tint[c.art] ?? "#c9ccd4"} className="h-16" />{t(c.nameBn, c.nameEn)}
            </Link></li>
          ))}
        </WakeGroup>
      </nav>
      <section className="wrap pt-14">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="sign text-3xl">{t("বাছাই করা পণ্য", "Our picks")}</h2>
          <Link href="/products" className="link">{t("সব পণ্য দেখুন", "See all products")}</Link>
        </div>
        <ProductGrid items={featured.items.slice(0, 9)} lang={lang} lead={featured.items.length >= 9} morph />
      </section>
      {rest.map((b) => (
        <section key={b.id} className="wrap pt-16">
          <Link href={b.href} className="grid items-center overflow-hidden rounded-lg bg-accent px-6 py-10 hover:bg-[#33d1f8] md:grid-cols-[1.4fr_1fr] md:px-12">
            <div><h2 className="sign text-3xl md:text-6xl">{t(b.titleBn, b.titleEn)}</h2><p className="mt-3 text-lg">{t(b.textBn, b.textEn)}</p></div>
            {b.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={b.image} alt="" className="mx-auto max-h-52 object-contain" />
              : <ScrollDevice art={b.art} color="#ffffff" className="mx-auto mt-4 h-44 md:mt-0 md:h-72" />}
          </Link>
        </section>
      ))}
      {offers.items.length > 0 && (
        <section className="wrap pt-16">
          <h2 className="sign mb-6 text-3xl">{t("এখন কম দামে", "Reduced right now")}</h2>
          <ProductGrid items={offers.items} lang={lang} />
        </section>
      )}
      <section className="wrap pt-16">
        <dl className="grid gap-x-8 gap-y-6 border-t-2 border-ink pt-8 sm:grid-cols-3">
          {[
            [t("হাতে পেয়ে টাকা দিন", "Pay when it arrives"), t("সারা দেশে ক্যাশ অন ডেলিভারি।", "Cash on delivery anywhere in Bangladesh.")],
            [t("কিস্তিতে কিনুন", "Pay by instalment"), t("প্রতিটি পণ্যের পেজে মাসিক কিস্তির হিসাব আছে।", "Every product page works out the monthly amount.")],
            [t("লিখিত ওয়ারেন্টি", "Written warranty"), t("মেয়াদ পণ্যের বিবরণেই লেখা থাকে।", "The period is stated in each product's details.")],
          ].map(([a, b]) => <div key={a}><dt className="text-lg font-semibold">{a}</dt><dd className="text-soft">{b}</dd></div>)}
        </dl>
      </section>
    </>
  );
}
