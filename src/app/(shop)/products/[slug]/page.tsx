import { and, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductBuy } from "@/components/product-buy";
import { ProductGrid } from "@/components/product-card";
import { ReviewForm } from "@/components/review-form";
import { db, reviews, users } from "@/db";
import { getUser } from "@/lib/auth";
import { getProduct, hasBought, listProducts } from "@/lib/catalog";
import { day, num } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ t }, p] = await Promise.all([getT(), getProduct((await params).slug)]);
  if (!p) return {};
  const description = t(p.product.summaryBn, p.product.summaryEn);
  return { title: p.product.name, description, openGraph: { title: p.product.name, description, images: p.product.images.slice(0, 1) } };
}

export default async function ProductPage({ params }: Props) {
  const data = await getProduct((await params).slug);
  if (!data || !data.variants.length) notFound();
  const { product: p, category: c, variants: vs, rating } = data;
  const [{ lang, t }, s, user, related, list] = await Promise.all([
    getT(), getSettings(), getUser(), listProducts({ category: c.slug, exclude: p.id }, 4),
    db.select({ id: reviews.id, rating: reviews.rating, body: reviews.body, createdAt: reviews.createdAt, name: users.name }).from(reviews).innerJoin(users, eq(users.id, reviews.userId)).where(and(eq(reviews.productId, p.id), eq(reviews.status, "approved"))).orderBy(desc(reviews.createdAt)).limit(20),
  ]);
  const canReview = user ? await hasBought(user.id, p.id) : false;
  const prices = vs.map((x) => x.price);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, brand: { "@type": "Brand", name: p.brand }, description: p.summaryEn, sku: vs[0].sku,
    ...(p.images.length ? { image: p.images.map((i) => new URL(i, siteUrl()).href) } : {}),
    offers: { "@type": "AggregateOffer", priceCurrency: "BDT", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: vs.length, availability: `https://schema.org/${vs.some((x) => x.stock) ? "InStock" : "OutOfStock"}` },
    ...(rating.total ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average!.toFixed(1), reviewCount: rating.total } } : {}),
  };
  const long = t(p.descriptionBn, p.descriptionEn);
  return (
    <div className="wrap pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav aria-label={t("অবস্থান", "Breadcrumb")} className="mb-5 text-soft"><Link className="link" href="/products">{t("সব পণ্য", "All products")}</Link> / <Link className="link" href={`/products?category=${c.slug}`}>{t(c.nameBn, c.nameEn)}</Link></nav>
      <ProductBuy key={p.id} id={p.id} lang={lang} art={c.art} images={p.images} emi={s.emi} variants={vs.map(({ id, option, colorName, colorHex, price, compareAt, stock }) => ({ id, option, colorName, colorHex, price, compareAt, stock }))}>
        <h1 className="sign text-4xl md:text-5xl">{p.name}</h1>
        {p.condition === "used" && <p className="mt-2 inline-block rounded bg-ink px-2.5 font-semibold text-white">{t("ব্যবহৃত", "Used")}</p>}
        <p className="mt-2 text-lg text-soft">{t(p.summaryBn, p.summaryEn)}</p>
        {rating.total > 0 && <p className="mt-1"><a href="#reviews" className="link">{t(`৫ এ ${num(rating.average!.toFixed(1), lang)}, ${num(rating.total, lang)}টি রিভিউ`, `${rating.average!.toFixed(1)} out of 5, ${rating.total} ${rating.total === 1 ? "review" : "reviews"}`)}</a></p>}
      </ProductBuy>
      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-2xl font-bold">{t("বিবরণ", "Details")}</h2>
          <dl>{p.specs.map((x) => <div key={x.en} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-line py-2.5"><dt className="text-soft">{t(x.bn || x.en, x.en)}</dt><dd className="font-medium">{x.value}</dd></div>)}</dl>
          {long && <p className="mt-5 max-w-prose whitespace-pre-line">{long}</p>}
        </section>
        <section id="reviews" className="scroll-mt-32">
          <h2 className="mb-3 text-2xl font-bold">{t("রিভিউ", "Reviews")}</h2>
          {list.length ? <ul className="space-y-5">{list.map((r) => <li key={r.id} className="border-b border-line pb-4"><p className="font-semibold">{r.name} <span className="font-normal text-soft">{t(`৫ এ ${num(r.rating, lang)}`, `${r.rating} out of 5`)}, {day(r.createdAt, lang)}</span></p><p className="break-words">{r.body}</p></li>)}</ul>
            : <p className="text-soft">{t("এখনও কেউ রিভিউ দেননি। পণ্যটি হাতে পেলে অ্যাকাউন্ট থেকে রিভিউ দিতে পারবেন।", "No reviews yet. Once your order is delivered, you can review it from your account.")}</p>}
          {canReview && <ReviewForm productId={p.id} lang={lang} />}
        </section>
      </div>
      {related.items.length > 0 && <section className="pt-16"><h2 className="rise sign mb-6 text-3xl">{t("একই ধরনের আরও", "More like this")}</h2><ProductGrid items={related.items} lang={lang} morph /></section>}
    </div>
  );
}
