import { and, asc, count, desc, eq, lte, ne, sql, sum } from "drizzle-orm";
import { Clock, MessageSquareText, PackageX, Wallet } from "lucide-react";
import Link from "next/link";
import { DrawIcons, GrowBars } from "@/components/admin/animated";
import { SalesPanel } from "@/components/admin/sales-panel";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusRings } from "@/components/admin/status-rings";
import { db, orderItems, orders, products, reviews, variants } from "@/db";
import { requirePanel } from "@/lib/auth";
import { day, money, num } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { releaseAbandoned, since } from "@/lib/orders";

// Twice the longest period the sales panel offers, so 90 days has 90 before it.
const SPAN = 180;

export default async function Dashboard() {
  await requirePanel();
  await releaseAbandoned();
  const { lang, t } = await getT();
  const sold = and(since(30), ne(orders.status, "cancelled"));
  const dayKey = sql<string>`to_char(${orders.createdAt} at time zone 'Asia/Dhaka', 'YYYY-MM-DD')`;
  const [daily, statuses, [today], [waiting], [unread], [out], low, recent, top] = await Promise.all([
    db.select({ d: dayKey, total: sum(orders.total).mapWith(Number), n: count() }).from(orders).where(and(since(SPAN), ne(orders.status, "cancelled"))).groupBy(dayKey),
    db.select({ status: orders.status, n: count() }).from(orders).where(since(30)).groupBy(orders.status),
    db.select({ total: sum(orders.total).mapWith(Number) }).from(orders).where(and(ne(orders.status, "cancelled"), sql`${dayKey} = to_char(now() at time zone 'Asia/Dhaka', 'YYYY-MM-DD')`)),
    db.select({ n: count() }).from(orders).where(eq(orders.status, "pending")),
    db.select({ n: count() }).from(reviews).where(eq(reviews.status, "pending")),
    db.select({ n: count() }).from(variants).innerJoin(products, eq(products.id, variants.productId)).where(and(eq(variants.stock, 0), eq(products.status, "active"))),
    db.select({ id: products.id, name: products.name, option: variants.option, color: variants.colorName, stock: variants.stock }).from(variants).innerJoin(products, eq(products.id, variants.productId)).where(and(lte(variants.stock, 3), eq(products.status, "active"))).orderBy(asc(variants.stock)).limit(8),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    db.select({ name: orderItems.name, qty: sum(orderItems.qty).mapWith(Number), total: sql<number>`sum(${orderItems.price} * ${orderItems.qty})::float8` }).from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId)).where(sold).groupBy(orderItems.name).orderBy(desc(sql`sum(${orderItems.price} * ${orderItems.qty})`)).limit(6),
  ]);
  const end = new Date();
  const days = Array.from({ length: SPAN }, (_, i) => { const d = new Date(end.getTime() - (SPAN - 1 - i) * 86400_000), key = new Date(d.getTime() + 6 * 3600_000).toISOString().slice(0, 10), hit = daily.find((x) => x.d === key); return { key, label: day(d, lang), total: hit?.total ?? 0, orders: hit?.n ?? 0 }; });
  const stats = [
    { icon: Wallet, label: t("আজকের বিক্রি", "Sales today"), value: money(today.total ?? 0, lang) },
    { icon: Clock, label: t("নিশ্চিত করতে হবে", "Waiting for confirmation"), value: num(waiting.n, lang), href: "/admin/orders?status=pending" },
    { icon: MessageSquareText, label: t("রিভিউ দেখতে হবে", "Reviews to check"), value: num(unread.n, lang), href: "/admin/reviews" },
    { icon: PackageX, label: t("স্টক শেষ", "Out of stock"), value: num(out.n, lang), href: "/admin/products" },
  ];
  const best = Math.max(...top.map((x) => x.total), 1);
  return <>
    <h1 className="sign mb-6 text-3xl">{t("ড্যাশবোর্ড", "Dashboard")}</h1>
    <DrawIcons className="mb-5 grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4">{stats.map(({ icon: Icon, label, value, href }) => <div key={label} className="relative rounded-xl bg-mist p-4 lg:p-5"><Icon aria-hidden className="mb-3 size-7 text-brand" /><p className="price text-3xl leading-tight">{value}</p><p>{href ? <Link className="link after:absolute after:inset-0" href={href}>{label}</Link> : label}</p></div>)}</DrawIcons>
    <div className="grid gap-5 xl:grid-cols-[1.9fr_1fr]"><SalesPanel days={days} lang={lang} /><StatusRings counts={Object.fromEntries(statuses.map((x) => [x.status, x.n]))} lang={lang} /></div>
    <div className="mt-11 grid gap-10 xl:grid-cols-2">
      <section><h2 className="mb-4 text-xl font-bold">{t("সবচেয়ে বেশি বিক্রি, গত ৩০ দিন", "Best sellers, last 30 days")}</h2><GrowBars rows={top.map((x) => ({ name: x.name, note: t(`${num(x.qty, lang)}টি`, `${x.qty} sold`), value: money(x.total, lang), share: x.total / best }))} />{!top.length && <p className="text-soft">{t("এখনও বিক্রি নেই।", "No sales yet.")}</p>}</section>
      <section><h2 className="mb-1 text-xl font-bold">{t("স্টক ফুরিয়ে আসছে", "Running low")}</h2><table className="tbl"><tbody>{low.map((x, i) => <tr key={i}><td><Link className="link" href={`/admin/products/${x.id}`}>{x.name}</Link> <span className="text-soft">{[x.option, x.color].filter(Boolean).join(", ")}</span></td><td className={`text-right font-semibold ${x.stock ? "" : "text-danger"}`}>{x.stock ? t(`${num(x.stock, lang)}টি আছে`, `${x.stock} left`) : t("শেষ", "None left")}</td></tr>)}</tbody></table>{!low.length && <p className="text-soft">{t("সব পণ্যের স্টক ঠিক আছে।", "Everything is well stocked.")}</p>}</section>
    </div>
    <section className="mt-11 overflow-x-auto"><h2 className="mb-1 text-xl font-bold">{t("সর্বশেষ অর্ডার", "Latest orders")}</h2><table className="tbl"><tbody>{recent.map((o) => <tr key={o.id}><td><Link className="link font-semibold" href={`/admin/orders/${o.id}`}>{o.number}</Link></td><td>{day(o.createdAt, lang)}</td><td><StatusBadge status={o.status} lang={lang} /></td><td className="price text-right">{money(o.total, lang)}</td></tr>)}</tbody></table></section>
  </>;
}
