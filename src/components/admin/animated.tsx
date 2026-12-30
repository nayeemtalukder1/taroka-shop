"use client";
import { animate, stagger, svg } from "animejs";
import { MotionConfig, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Draws the line icons inside it, one after another (Anime.js). */
export function DrawIcons({ children, className }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lines = box.current?.querySelectorAll<SVGGeometryElement>("svg.lucide > *");
    if (!lines?.length || still()) return;
    const run = animate(svg.createDrawable([...lines]), { draw: ["0 0", "0 1"], duration: 900, delay: stagger(70), ease: "inOutQuad" });
    return () => { run.revert(); };
  }, []);
  return <div ref={box} className={className}>{children}</div>;
}

/** Bars that grow to their share, one after another (Anime.js). `share` is 0 to 1. */
export function GrowBars({ rows }: { rows: { name: string; note: string; value: string; share: number }[] }) {
  const box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const bars = box.current?.querySelectorAll<HTMLElement>("[data-share]");
    if (!bars?.length) return;
    const to = (el: unknown) => Number((el as HTMLElement).dataset.share);
    if (still()) { bars.forEach((b) => { b.style.transform = `scaleX(${to(b)})`; }); return; }
    const run = animate(bars, { scaleX: (el: unknown) => [0, to(el)], duration: 900, delay: stagger(90), ease: "outExpo" });
    return () => { run.cancel(); };
  }, [rows]);
  return <ul ref={box} className="space-y-4">{rows.map((r) => <li key={r.name}><div className="flex items-baseline gap-3"><span className="flex-1 font-semibold">{r.name}</span><span className="text-soft">{r.note}</span><span className="price">{r.value}</span></div><div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist"><div data-share={r.share} className="h-full origin-left rounded-full bg-brand" style={{ transform: "scaleX(0)" }} /></div></li>)}</ul>;
}

/** Eases each admin page in when you move between them (Motion). The first load is not animated, so nothing waits for scripts. */
export function PageMotion({ children }: { children: React.ReactNode }) {
  const path = usePathname(), [first] = useState(path), [moved, setMoved] = useState(false);
  if (!moved && path !== first) setMoved(true);
  return <MotionConfig reducedMotion="user"><motion.div key={path} initial={moved ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>{children}</motion.div></MotionConfig>;
}
