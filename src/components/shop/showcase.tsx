"use client";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { MotionConfig, motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cutout, sized } from "@/lib/demo-photos";
import { money, translator, type Lang } from "@/lib/i18n";
import { cart } from "../cart-store";
import { DeviceArt } from "../device-art";

export type ShowItem = { id: number; slug: string; name: string; line: string; image: string | null; art: string; color: string; specs: { name: string; value: string }[]; variant: { id: number; label: string; price: number; compareAt: number | null; stock: number } };

const STAY = 6000, wrap = (x: number, n: number) => ((x % n) + n) % n;
/**
 * Where a gadget stands at each depth: leaving (-1), in front (0), then further and further back.
 * x and floor are shares of the stage, blur is in pixels on screen.
 */
const depth = {
  x: [0.36, 0.42, 0.75, 0.875, 0.94, 0.975, 1], floor: [0.99, 0.91, 0.77, 0.695, 0.65, 0.62, 0.6], scale: [1.1, 1, 0.5, 0.34, 0.24, 0.18, 0.14],
  blur: [0, 0, 1.5, 4, 7, 10, 14], opacity: [0, 1, 1, 1, 0.75, 0.4, 0],
};
const at = (stops: number[], d: number) => { const k = Math.min(6, Math.max(0, d + 1)), a = Math.floor(k), b = Math.min(6, a + 1); return stops[a] + (stops[b] - stops[a]) * (k - a); };
/** Real things differ in size: a watch does not stand as tall as a desktop. */
const tall: Record<string, number> = { phone: 0.92, tablet: 0.94, laptop: 0.86, desktop: 1, watch: 0.8, audio: 0.76, accessory: 0.7 };

function Gadget({ item, n, count, p, onPick }: { item: ShowItem; n: number; count: number; p: MotionValue<number>; onPick: () => void }) {
  const where = (v: number) => { const d = wrap(n - v, count); return d > count - 1 ? d - count : d; };
  // The last place is always the faintest, however many gadgets there are.
  const stop = (v: number) => { const d = where(v); return d <= 1 ? d : 1 + ((d - 1) * 4) / Math.max(count - 2, 1); };
  const transform = useTransform(p, (v) => { const d = stop(v); return `translate(calc(${(at(depth.x, d) * 100).toFixed(3)}cqw - 50%), calc(${(at(depth.floor, d) * 100).toFixed(3)}cqh - 100%)) scale(${at(depth.scale, d).toFixed(4)})`; });
  const opacity = useTransform(p, (v) => at(depth.opacity, stop(v))), zIndex = useTransform(p, (v) => 50 - Math.round(stop(v) * 5));
  const filter = useTransform(p, (v) => { const d = stop(v), b = at(depth.blur, d) / at(depth.scale, d); return b < 0.3 ? "none" : `blur(${b.toFixed(1)}px)`; });
  const cut = cutout(item.image);
  return <motion.div aria-hidden onClick={onPick} style={{ transform, opacity, zIndex, filter, height: `${(tall[item.art] ?? 0.85) * 82}cqh` }} className="absolute left-0 top-0 flex w-[66cqw] origin-bottom items-end justify-center">
    <span className="absolute inset-x-[14%] -bottom-[2.2%] h-[5%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,35,60,.34),transparent)]" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {item.image ? <img src={cut ?? sized(item.image, 900)} alt="" draggable={false} fetchPriority={n === 0 ? "high" : undefined} className={`relative max-h-full max-w-full ${cut ? "" : "rounded-2xl"}`} /> : <DeviceArt art={item.art} color={item.color} className="relative h-full w-full" />}
  </motion.div>;
}

/**
 * The front of the shop: a quiet studio where the gadgets stand in one line. Each step walks the line forward,
 * so the next one comes out of the distance into focus. It can be dragged, clicked or left to move by itself.
 */
export function Showcase({ items, lang }: { items: ShowItem[]; lang: Lang }) {
  const t = translator(lang), still = useReducedMotion(), count = items.length;
  const [step, setStep] = useState(0), [playing, setPlaying] = useState(true), [held, setHeld] = useState(false), [added, setAdded] = useState(false);
  const p = useSpring(0, { stiffness: 55, damping: 17, mass: 1 }), stage = useRef<HTMLDivElement>(null), drag = useRef({ on: false, x: 0, moved: 0 });
  const now = wrap(step, count), item = items[now], v = item.variant;
  const go = useCallback((to: number) => { setStep(to); setAdded(false); if (still) p.jump(to); else p.set(to); }, [p, still]);
  const choose = (to: number) => { setPlaying(false); go(to); };
  useEffect(() => {
    if (!playing || held || added || still) return;
    const timer = window.setInterval(() => { if (!document.hidden) go(step + 1); }, STAY);
    return () => clearInterval(timer);
  }, [playing, held, added, still, step, go]);
  const release = () => { if (!drag.current.on) return; drag.current.on = false; const by = Math.round(-drag.current.moved / 140); if (Math.abs(drag.current.moved) > 8) choose(step + (by || (Math.abs(drag.current.moved) > 45 ? -Math.sign(drag.current.moved) : 0))); };
  const round = "grid size-11 place-items-center rounded-full border border-ink/15 bg-white/70 transition hover:border-ink hover:bg-white";
  return <MotionConfig reducedMotion="user"><section aria-label={t("বাছাই করা গ্যাজেট", "Featured gadgets")} className="relative overflow-hidden bg-[linear-gradient(180deg,#e9edf2_0%,#f1f3f6_56%,#fbfcfd_74%,#fff_100%)] md:h-[min(40rem,calc(100svh-7.5rem))] md:min-h-[33rem]">
    <div ref={stage} onMouseEnter={() => setHeld(true)} onMouseLeave={() => { setHeld(false); }}
      onPointerDown={(e) => { drag.current = { on: true, x: e.clientX, moved: 0 }; }} onPointerMove={(e) => { if (!drag.current.on) return; drag.current.moved = e.clientX - drag.current.x; if (Math.abs(drag.current.moved) > 8 && !still) p.set(step - drag.current.moved / 260); }}
      onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
      className="relative h-[46svh] min-h-72 cursor-grab touch-pan-y select-none [container-type:size] active:cursor-grabbing md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[62%]">
      {items.map((i, n) => <Gadget key={i.id} item={i} n={n} count={count} p={p} onPick={() => { if (Math.abs(drag.current.moved) < 8) { const d = wrap(n - step, count); if (d) choose(step + d); } }} />)}
    </div>
    <div className="wrap pointer-events-none relative z-[60] flex h-full flex-col justify-center pb-9 pt-2 md:py-10">
      <div className="pointer-events-auto md:w-[25rem] lg:w-[27rem]" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <motion.div key={item.id} aria-live={playing ? "off" : "polite"} className="md:min-h-[15.5rem]" initial={step === 0 ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
          <h2 className="text-[2.6rem] font-semibold leading-[1.05] tracking-[-.025em] lg:text-6xl">{item.name}</h2>
          <p className="mt-3 max-w-sm text-lg leading-snug text-soft lg:mt-4 lg:text-xl">{item.line}</p>
          <p className="mt-5 lg:mt-7"><span className="price text-2xl lg:text-3xl">{money(v.price, lang)}</span> {v.compareAt && v.compareAt > v.price && <s className="price ml-1 text-lg font-normal text-soft">{money(v.compareAt, lang)}</s>}<span className="block text-soft">{v.label}</span></p>
        </motion.div>
        <div className="mt-6 flex flex-wrap gap-3">
          {added ? <Link href="/cart" className="btn !rounded-full !px-6">{t("কার্ট দেখুন", "View cart")}</Link>
            : <button type="button" disabled={!v.stock} onClick={() => { cart.add(v.id); setAdded(true); }} className="btn !rounded-full !px-6">{v.stock ? t("কার্টে যোগ করুন", "Add to cart") : t("স্টক শেষ", "Out of stock")}</button>}
          <Link href={`/products/${item.slug}`} className="btn btn-quiet !rounded-full !px-6 !shadow-[inset_0_0_0_1px_rgba(3,21,51,.25)]">{t("বিস্তারিত দেখুন", "See details")}</Link>
        </div>
        <p role="status" className="sr-only">{added && t("কার্টে যোগ হয়েছে।", "Added to cart.")}</p>
        <div className="mt-7 flex items-center gap-2 lg:mt-10">
          <button type="button" onClick={() => choose(step - 1)} className={round} aria-label={t("আগেরটি", "Previous")}><ChevronLeft className="size-5" /></button>
          <button type="button" onClick={() => choose(step + 1)} className={round} aria-label={t("পরেরটি", "Next")}><ChevronRight className="size-5" /></button>
          <ul className="mx-2 flex">{items.map((i, n) => <li key={i.id}><button type="button" aria-label={i.name} aria-pressed={n === now} onClick={() => choose(step + wrap(n - step, count))} className="grid h-11 place-items-center px-1"><span className={`relative block h-1 overflow-hidden rounded-full bg-ink/15 transition-[width] duration-500 ${n === now ? "w-9" : "w-3.5 hover:bg-ink/40"}`}>{n === now && <span key={step} className={`absolute inset-0 origin-left bg-ink ${playing && !still ? "stay" : ""}`} style={{ animationDuration: `${STAY}ms`, animationPlayState: held || added ? "paused" : "running" }} />}</span></button></li>)}</ul>
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t("থামান", "Pause") : t("চালান", "Play")} className="grid size-11 place-items-center rounded-full text-soft transition hover:text-ink">{playing ? <Pause className="size-[1.1rem]" /> : <Play className="size-[1.1rem]" />}</button>
        </div>
      </div>
    </div>
  </section></MotionConfig>;
}
