"use client";
import { ShoppingBag } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { num, type Lang } from "@/lib/i18n";
import { useCart } from "./cart-store";

export function CartLink({ lang }: { lang: Lang }) {
  const total = useCart().reduce((n, l) => n + l.qty, 0);
  return <MotionConfig reducedMotion="user"><Link id="cart-link" href="/cart" className="btn !min-h-11 gap-2 !px-4 whitespace-nowrap"><ShoppingBag aria-hidden className="size-5" /><span className="sr-only sm:not-sr-only">{lang === "bn" ? "কার্ট" : "Cart"}</span>{total > 0 && <motion.span key={total} initial={{ scale: 1.9 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 13 }} className="price grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 text-sm text-ink">{num(total, lang)}</motion.span>}</Link></MotionConfig>;
}
