import Link from "next/link";
import type { Card } from "@/lib/catalog";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { DeviceArt } from "./device-art";

export function ProductPhoto({ images, art, color, alt, className = "" }: { images: string[]; art: string; color: string; alt: string; className?: string }) {
  return images[0]
    // Uploaded photos are already size-limited and cached forever by /media.
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={images[0]} alt={alt} loading="lazy" className={`object-contain ${className}`} />
    : <DeviceArt art={art} color={color} className={className} />;
}

export function ProductCard({ p, lang }: { p: Card; lang: Lang }) {
  const t = translator(lang);
  const off = p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  return (
    <article className="group relative flex flex-col">
      <div className="relative grid aspect-[6/5] place-items-center overflow-hidden rounded-lg bg-mist">
        <ProductPhoto images={p.images} art={p.art} color={p.color} alt="" className="h-full w-full p-5" />
        <div className="absolute left-0 top-3 flex flex-col items-start gap-1 text-sm font-semibold">
          {off > 0 && <span className="rounded-r bg-gada px-2.5 py-0.5">{t(`${num(off, lang)}% ছাড়`, `${off}% off`)}</span>}
          {p.condition === "used" && <span className="rounded-r bg-ink px-2.5 py-0.5 text-white">{t("ব্যবহৃত", "Used")}</span>}
        </div>
      </div>
      <h3 className="mt-3 text-lg font-semibold group-hover:text-rani">
        <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link>
      </h3>
      <p className="line-clamp-2 text-[.95rem] leading-snug text-soft">{t(p.summaryBn, p.summaryEn)}</p>
      <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
        <span className="price text-xl">{money(p.price, lang)}{p.maxPrice > p.price && <span className="text-base font-normal"> {t("থেকে", "and up")}</span>}</span>
        {off > 0 && <s className="price font-normal text-soft">{money(p.compareAt!, lang)}</s>}
      </p>
      {p.stock === 0 && <p className="text-sm font-semibold text-danger">{t("স্টক শেষ", "Out of stock")}</p>}
    </article>
  );
}
export function ProductGrid({ items, lang }: { items: Card[]; lang: Lang }) {
  return <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">{items.map((p) => <ProductCard key={p.id} p={p} lang={lang} />)}</div>;
}
