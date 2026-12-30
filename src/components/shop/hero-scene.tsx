"use client";
import { animate, stagger } from "animejs";
import { Moon, Sun } from "lucide-react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DeviceArt } from "../device-art";

// Fixed places, so the server and the browser draw the same sky: left %, top %, size in px.
const STARS = [[4, 12, 14], [11, 78, 10], [17, 6, 9], [23, 90, 16], [31, 10, 12], [38, 84, 9], [49, 34, 18], [47, 62, 10], [52, 8, 11], [55, 88, 14], [58, 40, 9], [61, 18, 12], [64, 72, 18], [69, 7, 10], [73, 92, 11], [86, 10, 20], [89, 58, 12], [92, 30, 10], [95, 80, 16], [97, 14, 9]];

/** The shop is named for a star, so its front door turns from day to night. It plays by itself once, then the visitor has the switch. */
export function HeroScene({ children, art, image, dayLabel, nightLabel }: { children: React.ReactNode; art: string; image: string | null; dayLabel: string; nightLabel: string }) {
  const box = useRef<HTMLElement>(null), timers = useRef<number[]>([]), first = useRef(true);
  const [night, setNight] = useState(false), still = useReducedMotion();
  const spring = { stiffness: 60, damping: 14 };
  const x = useSpring(10, spring), y = useSpring(-26, spring);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timers.current = [1200, 4200, 6600, 9600].map((ms, i) => window.setTimeout(() => setNight(i % 2 === 0), ms));
    return () => timers.current.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = box.current!, time = still ? 0 : 1500;
    y.set(night ? 24 : -26);
    const runs = [
      animate(el.querySelectorAll(".hero-night"), { opacity: night ? 1 : 0, duration: time, ease: "inOutSine" }),
      animate(el.querySelectorAll(".hero-star"), { opacity: night ? 1 : 0, scale: night ? 1 : 0, rotate: night ? 0 : -90, duration: time ? 700 : 0, delay: time ? stagger(45, { start: night ? 500 : 0, from: "random" }) : 0, ease: "outBack" }),
      // Down behind the hills at night, up again by day.
      animate(el.querySelectorAll(".hero-front .art-sun"), { translateY: night ? 80 : 0, duration: time, ease: "inOutSine" }),
    ];
    return () => runs.forEach((r) => { r.pause(); });
  }, [night, still, y]);

  const follow = (e: React.PointerEvent) => {
    if (still || e.pointerType !== "mouse") return;
    const r = box.current!.getBoundingClientRect();
    y.set(((e.clientX - r.left) / r.width - 0.5) * 70); x.set(-((e.clientY - r.top) / r.height - 0.5) * 36);
  };
  return <section ref={box} onPointerMove={follow} onPointerLeave={() => { x.set(10); y.set(night ? 24 : -26); }} className="relative overflow-hidden bg-rani text-white">
    <div aria-hidden className="hero-night absolute inset-0 bg-ink opacity-0" />
    <div aria-hidden className="absolute inset-0">{STARS.map(([l, t, s], i) => <svg key={i} viewBox="0 0 24 24" width={s} height={s} className={`hero-star absolute opacity-0 ${i % 3 ? "text-white" : "text-gada"}`} style={{ left: `${l}%`, top: `${t}%`, transform: "scale(0)" }}><path fill="currentColor" d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z" /></svg>)}</div>
    <div className="wrap relative grid items-center gap-4 py-10 md:min-h-[34rem] md:grid-cols-[1.2fr_1fr] md:py-0">
      <div>{children}</div>
      <div className="relative" style={{ perspective: 900 }}>
        <motion.div aria-hidden className="relative mx-auto aspect-[6/5] w-full max-w-sm md:max-w-none" style={{ rotateX: x, rotateY: y, rotateZ: 8, transformStyle: "preserve-3d" }}>
          {image
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-contain" />
            : Array.from({ length: 9 }, (_, i) => <div key={i} className={`absolute inset-0 ${i === 8 ? "hero-front" : ""}`} style={{ transform: `translateZ(${(i - 8) * 3}px) scale(1.12)` }}><DeviceArt art={art} color={i === 8 ? "#f2f1f7" : "#a9a3b8"} className="h-full w-full" /></div>)}
        </motion.div>
        <button type="button" onClick={() => { timers.current.forEach(clearTimeout); setNight(!night); }} aria-label={night ? dayLabel : nightLabel} title={night ? dayLabel : nightLabel} className="absolute bottom-0 right-0 grid size-12 place-items-center rounded-full bg-white/15 transition-colors hover:bg-gada hover:text-ink md:bottom-6">{night ? <Sun className="size-6" /> : <Moon className="size-6" />}</button>
      </div>
    </div>
  </section>;
}
