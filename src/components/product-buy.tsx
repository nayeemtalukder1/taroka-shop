"use client";
import Link from "next/link";
import { useState, ViewTransition } from "react";
import { colourShot, isDemoPhoto, isStudioShot } from "@/lib/demo-photos";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { emiMonthly } from "@/lib/pricing";
import { cart } from "./cart-store";
import { DeviceArt } from "./device-art";
import { RollingNumber } from "./rolling-number";

type V = { id: number; option: string; colorName: string; colorHex: string; price: number; compareAt: number | null; stock: number };
export function ProductBuy({ id, variants, images, art, emi, lang, children }: { id: number; variants: V[]; images: string[]; art: string; emi: { months: number; feePercent: number }[]; lang: Lang; children: React.ReactNode }) {
  const t = translator(lang);
  const [v, setV] = useState(variants.find((x) => x.stock > 0) ?? variants[0]);
  const [shot, setShot] = useState(0);
  const [added, setAdded] = useState(false);
  const pick = (next: V) => { const i = colourShot(images, next.colorName); setV(next); setAdded(false); if (i >= 0) setShot(i); };
  const options = [...new Set(variants.map((x) => x.option))].filter(Boolean);
  const colors = [...new Map(variants.map((x) => [x.colorName, x.colorHex]))].filter(([n]) => n);
  const find = (o: string, c: string) => variants.find((x) => x.option === o && x.colorName === c);
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
      <div>
        <div className="relative aspect-[6/5] overflow-hidden rounded-lg bg-mist"><ViewTransition name={`product-${id}`} share="product" default="none"><div className={`absolute inset-0 ${images[shot] && isDemoPhoto(images[shot]) ? "" : "p-6"}`}>
          {images.length
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={images[shot]} alt="" className={`h-full w-full ${isDemoPhoto(images[shot]) ? "object-cover" : isStudioShot(images[shot]) ? "object-contain mix-blend-multiply" : "object-contain"}`} />
            : <DeviceArt art={art} color={v.colorHex} className="h-full w-full" />}
        </div></ViewTransition></div>
        {images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto p-1">{images.map((src, i) => (
          <button key={src} type="button" onClick={() => setShot(i)} aria-label={t(`ছবি ${num(i + 1, lang)}`, `Photo ${i + 1}`)} aria-pressed={i === shot} className={`size-16 shrink-0 rounded border-2 p-1 ${i === shot ? "border-brand" : "border-line"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-full w-full object-contain" />
          </button>))}</div>}
      </div>
      <div>
        {children}
        <p className="mt-5 flex flex-wrap items-baseline gap-3" aria-live="polite"><span className="price text-4xl"><RollingNumber value={money(v.price, lang)} /></span>{v.compareAt && v.compareAt > v.price && <s className="price text-xl font-normal text-soft">{money(v.compareAt, lang)}</s>}</p>
        {options.length > 0 && <fieldset className="mt-5"><legend className="label">{t("মডেল", "Model")}</legend><div className="flex flex-wrap gap-2">{options.map((o) => (
          <label key={o} className="cursor-pointer rounded-md border-[1.5px] border-[#7d8aa1] px-4 py-2 font-medium has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-accent">
            <input type="radio" name="option" className="sr-only" checked={v.option === o} onChange={() => pick(find(o, v.colorName) ?? variants.find((x) => x.option === o)!)} />{o}</label>))}</div></fieldset>}
        {colors.length > 0 && <fieldset className="mt-5"><legend className="label">{t("রঙ:", "Colour:")} <span className="font-normal">{v.colorName}</span></legend><div className="flex flex-wrap gap-3">{colors.map(([name, hex]) => {
          const target = find(v.option, name);
          return <label key={name} title={name} className={`size-10 rounded-full border border-black/25 ring-offset-2 has-checked:ring-3 has-checked:ring-brand has-focus-visible:outline-3 has-focus-visible:outline-accent ${target ? "cursor-pointer" : "opacity-30"}`} style={{ background: hex }}>
            <input type="radio" name="color" className="sr-only" aria-label={name} disabled={!target} checked={v.colorName === name} onChange={() => target && pick(target)} /></label>;
        })}</div></fieldset>}
        <p className={`mt-5 font-semibold ${v.stock ? "text-pata" : "text-danger"}`}>{v.stock === 0 ? t("স্টক শেষ", "Out of stock") : v.stock <= 3 ? t(`মাত্র ${num(v.stock, lang)}টি আছে`, `Only ${v.stock} left`) : t("স্টকে আছে", "In stock")}</p>
        <button className="btn mt-3 w-full text-lg sm:w-auto sm:min-w-64" disabled={!v.stock} onClick={() => { cart.add(v.id); setAdded(true); }}>{t("কার্টে যোগ করুন", "Add to cart")}</button>
        <div role="status">{added && <p className="pop mt-3 rounded-md bg-accent px-4 py-2.5 font-medium">{t("কার্টে যোগ হয়েছে।", "Added to cart.")} <Link href="/cart" className="link">{t("কার্ট দেখুন", "View cart")}</Link></p>}</div>
        {emi.length > 0 && <details className="mt-6 border-t border-line pt-4"><summary className="font-semibold">{t(`কিস্তিতে মাসে ${money(Math.min(...emi.map((e) => emiMonthly(v.price, e.months, e.feePercent))), lang)} থেকে`, `Instalments from ${money(Math.min(...emi.map((e) => emiMonthly(v.price, e.months, e.feePercent))), lang)} a month`)}</summary>
          <table className="tbl mt-2"><thead><tr><th>{t("মেয়াদ", "Term")}</th><th>{t("মাসে", "Monthly")}</th><th>{t("মোট", "Total")}</th></tr></thead><tbody>{emi.map((e) => { const m = emiMonthly(v.price, e.months, e.feePercent); return <tr key={e.months}><td>{t(`${num(e.months, lang)} মাস`, `${e.months} months`)}</td><td className="price">{money(m, lang)}</td><td className="price font-normal">{money(m * e.months, lang)}</td></tr>; })}</tbody></table>
          <p className="mt-2 text-sm text-soft">{t("আনুমানিক হিসাব। চূড়ান্ত অঙ্ক কার্ডের ব্যাংক ঠিক করে।", "An estimate. Your card's bank sets the final amount.")}</p></details>}
      </div>
    </div>
  );
}
