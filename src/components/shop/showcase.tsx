"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useSpring } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { money, translator, type Lang } from "@/lib/i18n";
import { cart } from "../cart-store";
import { DeviceArt } from "../device-art";
import { flyToCart } from "./fly-to-cart";
import { NightSwitch, Sky, useNight } from "./sky";

export type ShowItem = { id: number; slug: string; name: string; line: string; image: string | null; art: string; color: string; specs: { name: string; value: string }[]; variant: { id: number; label: string; price: number; compareAt: number | null; stock: number } };
/** Backdrop, big lettering, small text. Shop colours only. */
const LOOKS = [["#0060ec", "#a5e4ff", "#ffffff"], ["#01c4f5", "#031533", "#031533"], ["#043a98", "#01c4f5", "#ffffff"], ["#c3ebfe", "#0060ec", "#031533"]];

/** One large product at a time with its name behind it; the round buttons change it. */
export function Showcase({ items, lang }: { items: ShowItem[]; lang: Lang }) {
  const t = translator(lang), box = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  const [[at, way], setAt] = useState([0, 1]), [added, setAdded] = useState(false);
  const { night, still, stop, turn } = useNight(box, [1600, 5200], at);
  const spring = { stiffness: 60, damping: 14 }, x = useSpring(8, spring), y = useSpring(-22, spring);
  const p = items[at], v = p.variant, look = LOOKS[at % LOOKS.length], big = night ? "#01c4f5" : look[1], small = night ? "#ffffff" : look[2];
  const go = (to: number, dir = to > at ? 1 : -1) => { stop(); setAdded(false); setAt([(to + items.length) % items.length, dir]); };
  const follow = (e: React.PointerEvent) => {
    if (still || e.pointerType !== "mouse") return;
    const r = box.current!.getBoundingClientRect();
    y.set(((e.clientX - r.left) / r.width - 0.5) * 60); x.set(-((e.clientY - r.top) / r.height - 0.5) * 30);
  };
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full bg-current/15 transition-colors hover:bg-current/30";
  return <MotionConfig reducedMotion="user"><section ref={box} aria-label={t("বাছাই করা গ্যাজেট", "Featured gadgets")} onPointerMove={follow} onPointerLeave={() => { x.set(8); y.set(-22); }} className="relative overflow-hidden transition-colors duration-700" style={{ background: look[0], color: small }}>
    <Sky />
    <div className="wrap relative flex flex-col pb-6 pt-6 md:min-h-[38rem] md:pb-8" style={{ containerType: "inline-size" }}>
      <NightSwitch night={night} turn={turn} dayLabel={t("দিন করুন", "Make it day")} nightLabel={t("রাত করুন", "Make it night")} className="absolute right-5 top-5 z-10 hover:bg-current/30" />
      <div className="relative flex-1">
        <div className="relative mt-14 h-[13cqw] md:mt-6 md:h-[11.5cqw]"><AnimatePresence initial={false}>
          <motion.p key={p.id} aria-hidden className="sign absolute inset-x-0 bottom-0 whitespace-nowrap text-center !leading-none transition-colors duration-700" style={{ color: big, fontSize: `min(15cqw, ${(142 / p.name.length).toFixed(2)}cqw)` }} initial={{ y: "70%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-50%", opacity: 0 }} transition={{ type: "spring", stiffness: 170, damping: 24 }}>{p.name}</motion.p>
        </AnimatePresence></div>
        <motion.div className="relative mx-auto -mt-[3cqw] h-64 max-w-xl cursor-grab touch-pan-y md:-mt-[4.5cqw] md:h-[23rem]" style={{ perspective: 900 }} onPanEnd={(_, i) => { if (Math.abs(i.offset.x) > 50) go(at + (i.offset.x < 0 ? 1 : -1), i.offset.x < 0 ? 1 : -1); }}>
          <AnimatePresence initial={false} custom={way}>
            <motion.div key={p.id} aria-hidden custom={way} className="absolute inset-0" variants={{ from: (d: number) => ({ x: `${d * 90}%`, rotate: d * 35, opacity: 0, scale: 0.6 }), here: { x: 0, rotate: 0, opacity: 1, scale: 1 }, gone: (d: number) => ({ x: `${d * -90}%`, rotate: d * -35, opacity: 0, scale: 0.6 }) }} initial="from" animate="here" exit="gone" transition={{ type: "spring", stiffness: 140, damping: 19 }}>
              <motion.div ref={stage} className="wake awake relative h-full w-full" style={{ rotateX: x, rotateY: y, rotateZ: 6, transformStyle: "preserve-3d" }}>
                {p.image
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={p.image} alt="" draggable={false} className="hero-front absolute inset-0 h-full w-full object-contain" />
                  : Array.from({ length: 8 }, (_, i) => <div key={i} className={`absolute inset-0 ${i === 7 ? "hero-front" : ""}`} style={{ transform: `translateZ(${(i - 7) * 3}px) scale(1.08)` }}><DeviceArt art={p.art} color={i === 7 ? p.color : `color-mix(in oklab, ${p.color} 70%, #031533)`} className="h-full w-full" /></div>)}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
        {p.specs.length > 0 && <dl className="absolute right-0 top-[45%] hidden w-52 space-y-3 lg:block">{p.specs.map((s) => <div key={s.name} className="border-l-4 border-accent pl-3" style={{ borderColor: big }}><dt className="text-sm">{s.name}</dt><dd className="font-semibold leading-snug">{s.value}</dd></div>)}</dl>}
      </div>
      <div className="mt-5 flex items-center justify-center gap-1.5 sm:gap-3">
        <button type="button" className={`${arrow} hidden sm:grid`} onClick={() => go(at - 1, -1)} aria-label={t("আগের পণ্য", "Previous product")}><ChevronLeft /></button>
        <ul className="flex items-center gap-1.5 sm:gap-3">{items.map((i, n) => <li key={i.id}><button type="button" aria-pressed={n === at} aria-label={i.name} title={i.name} onClick={() => n !== at && go(n)} className={`relative grid place-items-center rounded-full bg-white transition-[width,height] duration-300 ${n === at ? "size-14 sm:size-[4.5rem]" : "size-10 hover:bg-accent sm:size-12"}`}>{n === at && <motion.span layoutId="show-ring" className="absolute -inset-1.5 rounded-full border-[3px] border-current" />}{i.image
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={i.image} alt="" className="h-3/4 w-3/4 object-contain" /> : <DeviceArt art={i.art} color={i.color} className="w-4/5" />}</button></li>)}</ul>
        <button type="button" className={`${arrow} hidden sm:grid`} onClick={() => go(at + 1, 1)} aria-label={t("পরের পণ্য", "Next product")}><ChevronRight /></button>
      </div>
      <div className="mt-6 grid items-end gap-5 md:grid-cols-2">
        <div aria-live="polite" className="md:min-h-[5.5rem]"><h2 className="text-2xl font-bold">{p.name}</h2><p className="max-w-md text-xl">{p.line}</p></div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:justify-end">
          <p><span className="price block text-3xl leading-tight">{money(v.price, lang)} {v.compareAt && v.compareAt > v.price && <s className="text-lg font-normal">{money(v.compareAt, lang)}</s>}</span><span className="text-sm">{v.label}</span></p>
          <div className="flex gap-2">
            <Link href={`/products/${p.slug}`} className="btn !bg-white !text-ink hover:!bg-mist">{t("দেখে নিন", "Take a look")}</Link>
            {added ? <Link href="/cart" className="btn !bg-pata !text-white ring-2 ring-white">{t("কার্ট দেখুন", "View cart")}</Link>
              : <button type="button" disabled={!v.stock} onClick={() => { cart.add(v.id); setAdded(true); flyToCart(stage.current?.querySelector(".hero-front")); }} className={`btn ${night ? "!bg-accent !text-ink hover:!bg-white" : "!bg-ink !text-white hover:!bg-[#0d2a5c]"}`}>{v.stock ? t("কার্টে যোগ করুন", "Add to cart") : t("স্টক শেষ", "Out of stock")}</button>}
          </div>
        </div>
        <p role="status" className="sr-only">{added && t("কার্টে যোগ হয়েছে।", "Added to cart.")}</p>
      </div>
    </div>
  </section></MotionConfig>;
}
