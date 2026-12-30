"use client";
import { motion, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { DeviceArt } from "../device-art";
import { NightSwitch, Sky, useNight } from "./sky";

/** The front of the shop when there are too few featured products for the showcase: the first banner, by day and by night. */
export function HeroScene({ children, art, image, dayLabel, nightLabel }: { children: React.ReactNode; art: string; image: string | null; dayLabel: string; nightLabel: string }) {
  const box = useRef<HTMLElement>(null), { night, still, turn } = useNight(box, [1200, 4200, 6600, 9600]);
  const spring = { stiffness: 60, damping: 14 };
  const x = useSpring(10, spring), y = useSpring(-26, spring);
  useEffect(() => { y.set(night ? 24 : -26); }, [night, y]);

  const follow = (e: React.PointerEvent) => {
    if (still || e.pointerType !== "mouse") return;
    const r = box.current!.getBoundingClientRect();
    y.set(((e.clientX - r.left) / r.width - 0.5) * 70); x.set(-((e.clientY - r.top) / r.height - 0.5) * 36);
  };
  return <section ref={box} onPointerMove={follow} onPointerLeave={() => { x.set(10); y.set(night ? 24 : -26); }} className="relative overflow-hidden bg-brand text-white">
    <Sky />
    <div className="wrap relative grid items-center gap-4 py-10 md:min-h-[34rem] md:grid-cols-[1.2fr_1fr] md:py-0">
      <div>{children}</div>
      <div className="relative" style={{ perspective: 900 }}>
        <motion.div aria-hidden className="relative mx-auto aspect-[6/5] w-full max-w-sm md:max-w-none" style={{ rotateX: x, rotateY: y, rotateZ: 8, transformStyle: "preserve-3d" }}>
          {image
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-contain" />
            : Array.from({ length: 9 }, (_, i) => <div key={i} className={`absolute inset-0 ${i === 8 ? "hero-front" : ""}`} style={{ transform: `translateZ(${(i - 8) * 3}px) scale(1.12)` }}><DeviceArt art={art} color={i === 8 ? "#eef4fb" : "#9fb0c8"} className="h-full w-full" /></div>)}
        </motion.div>
        <NightSwitch night={night} turn={turn} dayLabel={dayLabel} nightLabel={nightLabel} className="absolute bottom-0 right-0 hover:bg-accent hover:text-ink md:bottom-6" />
      </div>
    </div>
  </section>;
}
