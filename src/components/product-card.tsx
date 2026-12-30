import Link from "next/link";
import { ViewTransition } from "react";
import type { Card } from "@/lib/catalog";
import { isDemoPhoto, isStudioShot, sized } from "@/lib/demo-photos";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { DeviceArt } from "./device-art";

/** Demo photos fill their frame. Uploaded ones are shown whole, with room around them. */
export function ProductPhoto({ images, art, color, alt, width = 640, eager, className = "" }: { images: string[]; art: string; color: string; alt: string; width?: number; eager?: boolean; className?: string }) {
  const src = images[0];
  if (!src) return <DeviceArt art={art} color={color} className={`p-[8%] ${className}`} />;
  // Uploaded photos are already size-limited and cached forever by /media; demo photos are sized by their own server.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={/w=160/.test(src) ? src : sized(src, width)} alt={alt} loading={eager ? "eager" : "lazy"} className={`${isDemoPhoto(src) ? "object-cover" : isStudioShot(src) ? "object-contain mix-blend-multiply" : "object-contain p-[5%]"} ${className}`} />;
}

export function ProductCard({ p, lang, big, morph }: { p: Card; lang: Lang; big?: boolean; morph?: boolean }) {
  const t = translator(lang);
  const off = p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  const photo = <div className="absolute inset-0"><ProductPhoto images={p.images} art={p.art} color={p.color} alt="" width={big ? 1200 : 640} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" /></div>;
  return (
    <article className={`group relative flex flex-col ${big ? "col-span-2 row-span-2" : ""}`}>
      <div className={`relative overflow-hidden rounded-lg bg-mist ${big ? "min-h-64 flex-1" : "aspect-[6/5]"}`}>
        {morph ? <ViewTransition name={`product-${p.id}`} share="product" default="none">{photo}</ViewTransition> : photo}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1 text-sm font-semibold">
          {off > 0 && <span className="rounded bg-brand text-white px-2.5 py-0.5">{t(`${num(off, lang)}% ছাড়`, `${off}% off`)}</span>}
          {p.condition === "used" && <span className="rounded bg-ink px-2.5 py-0.5 text-white">{t("ব্যবহৃত", "Used")}</span>}
        </div>
      </div>
      <h3 className={`mt-3 group-hover:text-brand ${big ? "sign text-3xl" : "text-lg font-semibold"}`}>
        <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link>
      </h3>
      <p className="line-clamp-2 text-[.95rem] leading-snug text-soft">{t(p.summaryBn, p.summaryEn)}</p>
      <p className={`${big ? "" : "mt-auto"} flex flex-wrap items-baseline gap-x-2 pt-2`}>
        <span className="price text-xl">{money(p.price, lang)}{p.maxPrice > p.price && <span className="text-base font-normal"> {t("থেকে", "and up")}</span>}</span>
        {off > 0 && <s className="price font-normal text-soft">{money(p.compareAt!, lang)}</s>}
      </p>
      {p.stock === 0 && <p className="text-sm font-semibold text-danger">{t("স্টক শেষ", "Out of stock")}</p>}
    </article>
  );
}
/** `lead` gives the first product a double-size place. Use `morph` on one grid a page: a product may carry its transition name only once. */
export function ProductGrid({ items, lang, lead, morph }: { items: Card[]; lang: Lang; lead?: boolean; morph?: boolean }) {
  return <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">{items.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} big={lead && i === 0} morph={morph} />)}</div>;
}
