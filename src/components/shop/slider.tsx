"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** A row that slides sideways: by finger, by trackpad, or with the two arrows. The arrows fade when there is nothing more that way. */
export function Slider({ title, previous, next, children }: { title: React.ReactNode; previous: string; next: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null), [ends, setEnds] = useState([true, false]);
  useEffect(() => {
    const el = row.current!, look = () => setEnds([el.scrollLeft < 8, el.scrollLeft + el.clientWidth > el.scrollWidth - 8]);
    const size = new ResizeObserver(look);
    size.observe(el); el.addEventListener("scroll", look, { passive: true });
    return () => { size.disconnect(); el.removeEventListener("scroll", look); };
  }, []);
  const go = (way: number) => row.current!.scrollBy({ left: way * row.current!.clientWidth * 0.8, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const arrow = "grid size-11 place-items-center rounded-full border border-line bg-white transition hover:border-brand hover:bg-brand hover:text-white disabled:pointer-events-none disabled:opacity-35";
  return <><div className="rise mb-6 flex items-center justify-between gap-4">{title}<div className={`flex gap-2 ${ends[0] && ends[1] ? "invisible" : ""}`}><button type="button" className={arrow} disabled={ends[0]} onClick={() => go(-1)} aria-label={previous}><ChevronLeft /></button><button type="button" className={arrow} disabled={ends[1]} onClick={() => go(1)} aria-label={next}><ChevronRight /></button></div></div>
    <div ref={row} className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-8 pt-2 [scrollbar-width:none] lg:gap-6 [&>*]:w-[46%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-[31%] lg:[&>*]:w-[23.4%]">{children}</div></>;
}
