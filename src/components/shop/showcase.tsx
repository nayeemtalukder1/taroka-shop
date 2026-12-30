"use client";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { money, translator, type Lang } from "@/lib/i18n";
import { cart } from "../cart-store";
import { Floating } from "./floating";

export type ShowItem = { id: number; slug: string; name: string; line: string; image: string | null; art: string; color: string; stage: string; specs: { name: string; value: string }[]; variant: { id: number; label: string; price: number; compareAt: number | null; stock: number } };

const STAY = 6500, ease = [0.22, 1, 0.36, 1] as const, spring = { stiffness: 90, damping: 18 };
/**
 * The front of the shop. One gadget stands in front of its own name, and the whole stage takes the gadget's colour.
 * It moves on by itself; pointing at the controls holds it, and choosing a gadget or pressing pause stops it.
 */
export function Showcase({ items, lang }: { items: ShowItem[]; lang: Lang }) {
  const t = translator(lang), still = useReducedMotion();
  const [at, setAt] = useState(0), [playing, setPlaying] = useState(true), [held, setHeld] = useState(false), [added, setAdded] = useState(false);
  const p = items[at], v = p.variant;
  const mx = useMotionValue(0), my = useMotionValue(0), x = useSpring(mx, spring), y = useSpring(my, spring);
  const turnY = useTransform(x, [-1, 1], [-13, 13]), turnX = useTransform(y, [-1, 1], [8, -8]), moveX = useTransform(x, [-1, 1], [-18, 18]), moveY = useTransform(y, [-1, 1], [-10, 10]), nameX = useTransform(x, [-1, 1], [22, -22]);
  useEffect(() => {
    if (!playing || held || added || still) return;
    const timer = window.setInterval(() => { if (!document.hidden) setAt((n) => (n + 1) % items.length); }, STAY);
    return () => clearInterval(timer);
  }, [playing, held, added, still, at, items.length]);
  const hold = { onMouseEnter: () => setHeld(true), onMouseLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) };
  // Wide letters: the name fills the stage, whatever its length.
  const size = `min(${(142 / Math.max(p.name.length, 7)).toFixed(2)}vw, 34svh, 17rem)`;
  return <MotionConfig reducedMotion="user"><section aria-label={t("বাছাই করা গ্যাজেট", "Featured gadgets")} style={{ backgroundColor: p.stage }}
    onPointerMove={(e) => { if (e.pointerType !== "mouse" || still) return; const r = e.currentTarget.getBoundingClientRect(); mx.set(((e.clientX - r.left) / r.width) * 2 - 1); my.set(((e.clientY - r.top) / r.height) * 2 - 1); }}
    onPointerLeave={() => { mx.set(0); my.set(0); }}
    className="stage relative -mt-[5.4rem] flex flex-col overflow-hidden pt-[5.4rem] text-white transition-colors duration-700 lg:h-[min(100svh,58rem)] lg:min-h-[40rem]">
    <motion.div style={{ x: nameX }} className="relative z-0 mt-6 overflow-hidden text-center lg:mt-3">
      <AnimatePresence mode="popLayout" initial={false}><motion.h2 key={p.id} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.7, ease }} className="whitespace-nowrap font-extrabold leading-[1.02] tracking-[-.03em] [font-stretch:125%]" style={{ fontSize: size }}>{p.name}</motion.h2></AnimatePresence>
    </motion.div>
    <div className="pointer-events-none relative z-10 mx-auto -mt-[2.5vw] h-[42svh] w-[82vw] [perspective:1100px] lg:absolute lg:bottom-[5%] lg:left-1/2 lg:mt-0 lg:h-[66%] lg:w-[38vw] xl:w-[43vw] lg:max-w-[46rem] lg:-translate-x-1/2">
      <span aria-hidden className="absolute inset-x-[12%] bottom-[-1%] h-[7%] rounded-[50%] bg-black/45 blur-2xl" />
      <motion.div style={{ rotateY: turnY, rotateX: turnX, x: moveX, y: moveY }} className="absolute inset-0">
        <AnimatePresence initial={false}><motion.div key={p.id} className="absolute inset-0" initial={{ opacity: 0, y: 140, rotate: 7, scale: 0.86 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} exit={{ opacity: 0, y: -90, rotate: -5, scale: 0.94 }} transition={{ duration: 0.75, ease }}><Floating image={p.image} art={p.art} color={p.color} alt={p.name} eager={at === 0} className="h-full w-full" /></motion.div></AnimatePresence>
      </motion.div>
    </div>
    <div className="relative z-20 mx-auto flex w-full max-w-[92rem] flex-1 flex-col gap-7 px-5 pb-8 pt-6 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:pb-10">
      <div className="lg:w-[17rem] xl:w-[22rem]" {...hold}>
        <motion.div key={p.id} aria-live={playing ? "off" : "polite"} initial={at === 0 && playing ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12, ease }}>
          <p className="text-2xl font-semibold leading-snug lg:text-[1.7rem]">{p.line}</p>
          <p className="mt-4 lg:mt-6"><span className="price text-4xl">{money(v.price, lang)}</span> {v.compareAt && v.compareAt > v.price && <s className="price text-xl font-normal text-white/85">{money(v.compareAt, lang)}</s>}<span className="block text-white/85">{v.label}</span></p>
        </motion.div>
        <div className="mt-5 flex flex-wrap gap-3">
          {added ? <Link href="/cart" className="btn btn-light">{t("কার্ট দেখুন", "View cart")}</Link>
            : <button type="button" disabled={!v.stock} onClick={() => { cart.add(v.id); setAdded(true); }} className="btn btn-light">{v.stock ? t("কার্টে যোগ করুন", "Add to cart") : t("স্টক শেষ", "Out of stock")}</button>}
          <Link href={`/products/${p.slug}`} className="btn btn-glass">{t("বিস্তারিত দেখুন", "See details")}</Link>
        </div>
        <p role="status" className="sr-only">{added && t("কার্টে যোগ হয়েছে।", "Added to cart.")}</p>
      </div>
      <div className="lg:w-[17rem] xl:w-[21rem]" {...hold}>
        {p.specs.length > 0 && <motion.dl key={p.id} className="mb-7 hidden space-y-2.5 lg:block" initial="off" animate="on" variants={{ on: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } } }}>{p.specs.map((s) => <motion.div key={s.name} variants={{ off: { opacity: 0, x: 24 }, on: { opacity: 1, x: 0 } }} className="flex items-baseline justify-between gap-5 border-b border-white/30 pb-2"><dt className="text-white/85">{s.name}</dt><dd className="text-right text-lg font-semibold">{s.value}</dd></motion.div>)}</motion.dl>}
        <ul className="flex items-center gap-2">{items.map((i, n) => <li key={i.id} className="min-w-0 max-w-14 flex-1"><button type="button" aria-pressed={n === at} aria-label={i.name} title={i.name} onClick={() => { setAt(n); setAdded(false); setPlaying(false); }} className={`relative block aspect-square w-full overflow-hidden rounded-2xl p-1.5 transition duration-300 ${n === at ? "bg-white/30" : "bg-white/10 hover:-translate-y-1 hover:bg-white/20"}`}><Floating image={i.image} art={i.art} color={i.color} className="h-full w-full" />{n === at && playing && !still && <span key={at} aria-hidden className="stay absolute inset-x-0 bottom-0 h-1 origin-left bg-white" style={{ animationDuration: `${STAY}ms`, animationPlayState: held || added ? "paused" : "running" }} />}</button></li>)}
          <li><button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t("থামান", "Pause") : t("চালান", "Play")} title={playing ? t("থামান", "Pause") : t("চালান", "Play")} className="grid size-11 place-items-center rounded-full transition hover:bg-white/20">{playing ? <Pause className="size-5" /> : <Play className="size-5" />}</button></li></ul>
      </div>
    </div>
  </section></MotionConfig>;
}
