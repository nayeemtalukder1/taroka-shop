"use client";
import { Image as Banner, LayoutDashboard, MessageSquareText, Package, Settings, Shapes, ShoppingBag, TicketPercent, Users, type LucideIcon } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
const icons: Record<string, LucideIcon> = { "/admin": LayoutDashboard, "/admin/orders": ShoppingBag, "/admin/products": Package, "/admin/categories": Shapes, "/admin/customers": Users, "/admin/coupons": TicketPercent, "/admin/banners": Banner, "/admin/reviews": MessageSquareText, "/admin/settings": Settings };
export function AdminNav({ items }: { items: [string, string][] }) {
  const path = usePathname();
  return <MotionConfig reducedMotion="user"><motion.nav layoutScroll className="overflow-x-auto px-3"><ul className="flex gap-1 whitespace-nowrap lg:block lg:space-y-1">{items.map(([href, label]) => { const on = href === "/admin" ? path === href : path.startsWith(href), Icon = icons[href]; return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 ${on ? "font-semibold" : "hover:bg-white/10"}`}>{on && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-lg bg-brand" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}{Icon && <Icon aria-hidden className="relative size-5 shrink-0" />}<span className="relative">{label}</span></Link></li>; })}</ul></motion.nav></MotionConfig>;
}
