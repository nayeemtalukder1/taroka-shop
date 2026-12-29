"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function AdminNav({ items }: { items: [string, string][] }) {
  const path = usePathname();
  return <nav className="overflow-x-auto"><ul className="flex whitespace-nowrap lg:block">{items.map(([href, label]) => { const on = href === "/admin" ? path === href : path.startsWith(href); return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`block px-5 py-2.5 ${on ? "bg-rani font-semibold" : "hover:bg-white/10"}`}>{label}</Link></li>; })}</ul></nav>;
}
