import Link from "next/link";
import { ViewTransition } from "react";
import type { Card } from "@/lib/catalog";
import { stageColor } from "@/lib/demo-photos";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { Floating } from "./floating";

// Seven places on a four-column grid: one large, two wide, four small. Fewer products fill the first places.
const place = ["col-span-2 lg:row-span-2", "", "", "col-span-2", "", "", "col-span-2"];
/** The shop's picks. Each tile is tinted with its product's colour and fills with it when pointed at. */
export function Tiles({ items, lang }: { items: Card[]; lang: Lang }) {
  const t = translator(lang);
  return <div className="grid auto-rows-[minmax(17.5rem,auto)] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[minmax(19rem,auto)] lg:grid-cols-4 lg:gap-5">{items.slice(0, 7).map((p, i) => {
    const big = i === 0, wide = i === 3 || i === 6, off = p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
    return <article key={p.id} style={{ "--c": stageColor(p.slug, p.color) } as React.CSSProperties} className={`rise tile group relative overflow-hidden rounded-[1.75rem] ${big ? "tile-full max-lg:h-[25rem]" : ""} ${place[i]}`}>
      <div className={`absolute z-10 ${big ? "inset-x-6 top-6 lg:inset-x-8 lg:top-8" : wide ? "bottom-6 left-6 top-6 flex w-[52%] flex-col lg:w-[46%]" : "inset-x-4 top-4 sm:inset-x-5 sm:top-5"}`}>
        <h3 className={big ? "sign text-4xl lg:text-6xl" : wide ? "sign text-2xl lg:text-3xl" : "text-lg font-bold leading-tight sm:text-xl"}><Link href={`/products/${p.slug}`} className="after:absolute after:inset-0 after:-m-40">{p.name}</Link></h3>
        {(big || wide) && <p className={`mt-1.5 leading-snug ${big ? "text-lg" : "line-clamp-3"}`}>{t(p.summaryBn, p.summaryEn)}</p>}
        <p className={wide ? "mt-auto" : "mt-1"}><span className={`price ${big ? "text-2xl" : "text-xl"}`}>{money(p.price, lang)}</span>{off > 0 && <span className="ml-2 whitespace-nowrap font-semibold">{t(`${num(off, lang)}% ছাড়`, `${off}% off`)}</span>}{p.stock === 0 && <span className="ml-2 font-semibold">{t("স্টক শেষ", "Out of stock")}</span>}</p>
      </div>
      <div className={`absolute transition duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.06] ${big ? "inset-x-[7%] bottom-[5%] top-[36%]" : wide ? "bottom-[8%] right-[4%] top-[8%] w-[38%] lg:w-[47%]" : "inset-x-[12%] -bottom-[7%] top-[40%]"}`}>
        <ViewTransition name={`product-${p.id}`} share="product" default="none"><div className="h-full w-full"><Floating image={p.images[0] ?? null} art={p.art} color={p.color} className={`h-full w-full drop-shadow-[0_18px_22px_rgba(3,21,51,.28)] ${big || wide ? "" : "object-top"}`} /></div></ViewTransition>
      </div>
    </article>; })}</div>;
}
