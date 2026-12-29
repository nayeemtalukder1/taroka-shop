import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { DeviceArt } from "@/components/device-art";
import { ProductGrid } from "@/components/product-card";
import { banners, db } from "@/db";
import { listCategories, listProducts } from "@/lib/catalog";
import { getT } from "@/lib/lang";

const tint: Record<string, string> = { laptop: "#c9ccd4", phone: "#4c7a5d", tablet: "#d98aa0", watch: "#d9a62e", audio: "#3b4d8f", desktop: "#4c7a5d", accessory: "#c9ccd4" };

export default async function Home() {
  const [{ lang, t }, signs, cats, featured, offers] = await Promise.all([
    getT(), db.select().from(banners).where(eq(banners.active, true)).orderBy(asc(banners.sort)), listCategories(),
    listProducts({ featured: true }, 8), listProducts({ offer: true, sort: "price-asc", condition: "new" }, 4),
  ]);
  const [main, ...rest] = signs;
  return (
    <>
      <h1 className="sr-only">{t("ল্যাপটপ, ফোন ও গ্যাজেটের দোকান", "Laptop, phone and gadget shop")}</h1>
      {main && (
        <section className="overflow-hidden bg-rani text-white">
          <div className="wrap grid items-center gap-6 py-10 md:min-h-[27rem] md:grid-cols-[1.25fr_1fr] md:py-0">
            <div>
              <h2 className="sign text-[clamp(2.75rem,7.5vw,6rem)] !leading-[1.18] text-gada">{t(main.titleBn, main.titleEn)}</h2>
              <p className="mt-4 text-xl font-medium">{t(main.textBn, main.textEn)}</p>
              <Link href={main.href} className="btn mt-7 !bg-white !text-ink hover:!bg-gada">{t("দেখে নিন", "Take a look")}</Link>
            </div>
            {main.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={main.image} alt="" className="max-h-[27rem] w-full object-contain" />
              : <DeviceArt art={main.art} color="#f2f1f7" className="mx-auto w-full max-w-md rotate-[8deg] md:scale-125" />}
          </div>
        </section>
      )}
      <nav aria-label={t("ক্যাটাগরি অনুযায়ী কিনুন", "Shop by category")} className="bg-ink text-white">
        <ul className="wrap grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7">
          {cats.map((c) => (
            <li key={c.id}><Link href={`/products?category=${c.slug}`} className="flex flex-col items-center gap-1 py-5 font-semibold hover:text-gada">
              <DeviceArt art={c.art} color={tint[c.art] ?? "#c9ccd4"} className="h-16" />{t(c.nameBn, c.nameEn)}
            </Link></li>
          ))}
        </ul>
      </nav>
      <section className="wrap pt-14">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="sign text-3xl">{t("বাছাই করা পণ্য", "Our picks")}</h2>
          <Link href="/products" className="link">{t("সব পণ্য দেখুন", "See all products")}</Link>
        </div>
        <ProductGrid items={featured.items} lang={lang} />
      </section>
      {rest.map((b) => (
        <section key={b.id} className="wrap pt-16">
          <Link href={b.href} className="grid items-center overflow-hidden rounded-lg bg-gada px-6 py-8 hover:bg-[#f0ae13] md:grid-cols-[2fr_1fr] md:px-12">
            <div><h2 className="sign text-3xl md:text-5xl">{t(b.titleBn, b.titleEn)}</h2><p className="mt-3 text-lg">{t(b.textBn, b.textEn)}</p></div>
            {b.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={b.image} alt="" className="mx-auto max-h-52 object-contain" />
              : <DeviceArt art={b.art} color="#ffffff" className="mx-auto hidden h-52 md:block" />}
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
