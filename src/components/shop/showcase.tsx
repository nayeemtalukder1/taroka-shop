"use client";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { money, translator, type Lang } from "@/lib/i18n";
import { sized } from "@/lib/demo-photos";
import { cart } from "../cart-store";
import { ProductPhoto } from "../product-card";

export type ShowItem = { id: number; slug: string; name: string; line: string; image: string | null; art: string; color: string; specs: { name: string; value: string }[]; variant: { id: number; label: string; price: number; compareAt: number | null; stock: number } };

const STAY = 6000;
/** The front of the shop: one product with a large photo. It moves on by itself every six seconds; pointing at it holds it, and choosing a small photo or the pause button stops it. */
export function Showcase({ items, lang }: { items: ShowItem[]; lang: Lang }) {
  const t = translator(lang), [[at, way], setAt] = useState([0, 1]), [playing, setPlaying] = useState(true), [held, setHeld] = useState(false), [added, setAdded] = useState(false);
  const p = items[at], v = p.variant, photos = (i: ShowItem) => (i.image ? [i.image] : []);
  const go = (n: number) => { setAt([n, n > at ? 1 : -1]); setAdded(false); };
  useEffect(() => {
    if (!playing || held || added || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => { if (!document.hidden) setAt(([n]) => [(n + 1) % items.length, 1]); }, STAY);
    return () => clearInterval(timer);
  }, [playing, held, added, at, items.length]);
  return <MotionConfig reducedMotion="user"><section aria-label={t("বাছাই করা গ্যাজেট", "Featured gadgets")} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} className="relative bg-mist md:min-h-[36rem]">
    <div className="relative aspect-[6/5] overflow-hidden bg-[#e3ecf7] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[54%]">
      <AnimatePresence initial={false} custom={way}><motion.div key={p.id} custom={way} className="absolute inset-0 bg-[#e3ecf7]" variants={{ from: (d: number) => ({ x: `${d * 100}%` }), here: { x: 0 }, gone: (d: number) => ({ x: `${d * -100}%` }) }} initial="from" animate="here" exit="gone" transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}><ProductPhoto images={photos(p)} art={p.art} color={p.color} alt={p.name} width={1200} eager={at === 0} className="h-full w-full" /></motion.div></AnimatePresence>
    </div>
    <div className="wrap"><div className="flex flex-col justify-center py-8 md:min-h-[36rem] md:w-[44%] md:py-12 md:pr-10">
      <motion.div key={p.id} aria-live={playing ? "off" : "polite"} className="md:min-h-[21rem]" initial={at === 0 && way === 1 && playing ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        <h2 className="sign text-4xl leading-tight lg:text-[3.5rem]">{p.name}</h2>
        <p className="mt-3 text-xl text-soft">{p.line}</p>
        {p.specs.length > 0 && <dl className="mt-6 hidden max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 md:grid">{p.specs.map((s) => <div key={s.name} className="contents"><dt className="text-soft">{s.name}</dt><dd className="font-medium">{s.value}</dd></div>)}</dl>}
        <p className="mt-6"><span className="price text-3xl">{money(v.price, lang)}</span> {v.compareAt && v.compareAt > v.price && <s className="price text-lg font-normal text-soft">{money(v.compareAt, lang)}</s>}<span className="block text-soft">{v.label}</span></p>
      </motion.div>
      <div className="mt-5 flex flex-wrap gap-3">
        {added ? <Link href="/cart" className="btn">{t("কার্ট দেখুন", "View cart")}</Link>
          : <button type="button" disabled={!v.stock} onClick={() => { cart.add(v.id); setAdded(true); }} className="btn">{v.stock ? t("কার্টে যোগ করুন", "Add to cart") : t("স্টক শেষ", "Out of stock")}</button>}
        <Link href={`/products/${p.slug}`} className="btn btn-quiet">{t("বিস্তারিত দেখুন", "See details")}</Link>
      </div>
      <p role="status" className="sr-only">{added && t("কার্টে যোগ হয়েছে।", "Added to cart.")}</p>
      <ul className="mt-8 flex items-center gap-2.5">{items.map((i, n) => <li key={i.id} className="min-w-0 max-w-16 flex-1"><button type="button" aria-pressed={n === at} aria-label={i.name} title={i.name} onClick={() => { go(n); setPlaying(false); }} className={`relative block aspect-square w-full overflow-hidden rounded-md bg-white transition-shadow ${n === at ? "ring-2 ring-brand ring-offset-2" : "opacity-80 hover:opacity-100"}`}><ProductPhoto images={photos(i).map((s) => sized(s, 160, 160))} art={i.art} color={i.color} alt="" className="h-full w-full transition-transform duration-300 hover:scale-110" />{n === at && playing && <span key={at} aria-hidden className="stay absolute inset-x-0 bottom-0 h-1 origin-left bg-brand" style={{ animationDuration: `${STAY}ms`, animationPlayState: held || added ? "paused" : "running" }} />}</button></li>)}<li><button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t("থামান", "Pause") : t("চালান", "Play")} title={playing ? t("থামান", "Pause") : t("চালান", "Play")} className="grid size-11 place-items-center rounded-full text-soft transition hover:bg-white hover:text-brand">{playing ? <Pause className="size-5" /> : <Play className="size-5" />}</button></li></ul>
    </div></div>
  </section></MotionConfig>;
}
