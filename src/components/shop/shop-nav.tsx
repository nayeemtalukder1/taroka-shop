"use client";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
export function ShopNav({ items, label }: { items: [string, string][]; label: string }) {
  const path = usePathname(), q = useSearchParams().toString(), [over, setOver] = useState<string | null>(null);
  const now = `${path}?${q}`, mark = over ?? items.find(([href]) => href === now)?.[0];
  return <MotionConfig reducedMotion="user"><motion.nav layoutScroll aria-label={label} className="wrap overflow-x-auto"><ul className="flex gap-6 whitespace-nowrap font-medium" onMouseLeave={() => setOver(null)}>{items.map(([href, name]) => <li key={href} onMouseEnter={() => setOver(href)}><Link className={`relative block py-2.5 ${mark === href ? "text-brand" : ""}`} aria-current={href === now ? "page" : undefined} href={href}>{name}{mark === href && <motion.span layoutId="shop-nav" className="absolute inset-x-0 bottom-0 h-1 rounded-t bg-brand" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}</Link></li>)}</ul></motion.nav></MotionConfig>;
}
