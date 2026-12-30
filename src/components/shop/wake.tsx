"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { DeviceArt } from "../device-art";

/** Switches its gadgets on, one after another, the first time they are seen. Hovering does it again (see .wake in globals.css). */
export function WakeGroup({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const timers: number[] = [];
    const seen = new IntersectionObserver((list) => {
      list.filter((e) => e.isIntersecting).forEach((e, i) => {
        seen.unobserve(e.target);
        timers.push(window.setTimeout(() => e.target.classList.add("awake"), i * 90), window.setTimeout(() => e.target.classList.remove("awake"), i * 90 + 1500));
      });
    }, { threshold: 0.5 });
    box.current?.querySelectorAll(".wake").forEach((el) => seen.observe(el));
    return () => { seen.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  return <Tag ref={box as never} className={className}>{children}</Tag>;
}

/** A laptop whose lid opens as the page scrolls to it. Other gadgets tip upright instead. */
export function ScrollDevice({ art, color, className }: { art: string; color: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.95", "center 0.55"] });
  const lid = useTransform(scrollYProgress, [0, 1], [0.04, 1]), tip = useTransform(scrollYProgress, [0, 1], [-28, 0]);
  return <motion.div ref={box} aria-hidden className={`scroll-device ${className ?? ""}`} style={art === "laptop" ? { "--lid": lid } as never : { rotate: tip }}><DeviceArt art={art} color={color} className="h-full w-full" /></motion.div>;
}
