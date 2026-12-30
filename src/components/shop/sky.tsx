"use client";
import { animate, stagger } from "animejs";
import { Moon, Sun } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";

// Fixed places, so the server and the browser draw the same sky: left %, top %, size in px.
const STARS = [[4, 12, 14], [11, 78, 10], [17, 6, 9], [23, 90, 16], [31, 10, 12], [38, 84, 9], [49, 34, 18], [47, 62, 10], [52, 8, 11], [55, 88, 14], [58, 40, 9], [61, 18, 12], [64, 72, 18], [69, 7, 10], [73, 92, 11], [86, 10, 20], [89, 58, 12], [92, 30, 10], [95, 80, 16], [97, 14, 9]];
export const Sky = () => <><div aria-hidden className="hero-night absolute inset-0 bg-ink opacity-0" />
  <div aria-hidden className="absolute inset-0">{STARS.map(([l, t, s], i) => <svg key={i} viewBox="0 0 24 24" width={s} height={s} className={`hero-star absolute opacity-0 ${i % 3 ? "text-white" : "text-accent"}`} style={{ left: `${l}%`, top: `${t}%`, transform: "scale(0)" }}><path fill="currentColor" d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z" /></svg>)}</div></>;

/** The shop is named for a star, so its front door turns from day to night. It plays by itself at the times in `plan`, then the visitor has the switch. */
export function useNight(box: RefObject<HTMLElement | null>, plan: number[], scene: unknown = null) {
  const [night, setNight] = useState(false), still = useReducedMotion(), timers = useRef<number[]>([]), first = useRef(true), last = useRef(false), plans = useRef(plan);
  const stop = () => timers.current.forEach(clearTimeout);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timers.current = plans.current.map((ms, i) => window.setTimeout(() => setNight(i % 2 === 0), ms));
    return () => timers.current.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = box.current!, turned = last.current !== night, time = still || !turned ? 0 : 1500;
    last.current = night;
    const runs = [
      // Down behind the hills at night, up again by day.
      animate(el.querySelectorAll(".hero-front .art-sun"), { translateY: night ? 80 : 0, duration: time, ease: "inOutSine" }),
      ...(turned ? [
        animate(el.querySelectorAll(".hero-night"), { opacity: night ? 1 : 0, duration: time, ease: "inOutSine" }),
        animate(el.querySelectorAll(".hero-star"), { opacity: night ? 1 : 0, scale: night ? 1 : 0, rotate: night ? 0 : -90, duration: time ? 700 : 0, delay: time ? stagger(45, { start: night ? 500 : 0, from: "random" }) : 0, ease: "outBack" }),
      ] : []),
    ];
    return () => { if (turned) runs.forEach((r) => { r.complete(); }); };
  }, [night, still, box, scene]);
  return { night, still, stop, turn: () => { stop(); setNight(!night); } };
}

export function NightSwitch({ night, turn, dayLabel, nightLabel, className }: { night: boolean; turn: () => void; dayLabel: string; nightLabel: string; className: string }) {
  const label = night ? dayLabel : nightLabel;
  return <button type="button" onClick={turn} aria-label={label} title={label} className={`grid size-12 place-items-center rounded-full bg-current/15 transition-colors ${className}`}>{night ? <Sun className="size-6" /> : <Moon className="size-6" />}</button>;
}
