"use client";
import Link from "next/link";
import { num, type Lang } from "@/lib/i18n";
import { useCart } from "./cart-store";

export function CartLink({ lang }: { lang: Lang }) {
  const total = useCart().reduce((n, l) => n + l.qty, 0);
  return <Link href="/cart" className="btn btn-small whitespace-nowrap">{lang === "bn" ? "কার্ট" : "Cart"}{total > 0 && ` (${num(total, lang)})`}</Link>;
}
