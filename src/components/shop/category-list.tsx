"use client";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Floating } from "./floating";

export type Kind = { href: string; name: string; image: string | null; art: string; color: string; stage: string };
/** The categories in very large type. Pointing at one brings its gadget onto the coloured panel beside the list. */
export function CategoryList({ items, label }: { items: Kind[]; label: string }) {
  const [at, setAt] = useState(0), k = items[at];
  if (!k) return null;
  return <MotionConfig reducedMotion="user"><nav aria-label={label} className="grid items-stretch gap-10 lg:grid-cols-[1.1fr_1fr]">
    <ul>{items.map((c, n) => <li key={c.href} className="border-b border-line last:border-0"><Link href={c.href} onMouseEnter={() => setAt(n)} onFocus={() => setAt(n)} className={`sign flex items-center justify-between gap-4 py-2 text-[2.1rem] leading-tight transition-[color,padding] duration-300 sm:text-5xl lg:py-2.5 lg:text-[3.4rem] ${n === at ? "lg:pl-5 lg:text-ink" : "lg:text-[#76849a]"}`}>{c.name}<span className="size-16 shrink-0 rounded-2xl p-2 lg:hidden" style={{ background: c.stage }}><Floating image={c.image} art={c.art} color={c.color} className="h-full w-full" /></span></Link></li>)}</ul>
    <div aria-hidden className="stage relative hidden overflow-hidden rounded-[2rem] transition-colors duration-500 lg:block" style={{ backgroundColor: k.stage }}>
      <AnimatePresence initial={false}><motion.div key={k.href} className="absolute inset-[11%]" initial={{ opacity: 0, y: 90, rotate: 8, scale: 0.85 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} exit={{ opacity: 0, y: -60, scale: 0.92 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}><Floating image={k.image} art={k.art} color={k.color} className="h-full w-full drop-shadow-[0_30px_35px_rgba(0,0,0,.35)]" /></motion.div></AnimatePresence>
    </div>
  </nav></MotionConfig>;
}
