import { and, asc, count, desc, eq, lte, ne, sql, sum } from "drizzle-orm";
import Link from "next/link";
import { SalesChart } from "@/components/admin/sales-chart";
import { db, orderItems, orders, products, reviews, variants } from "@/db";
import { requirePanel } from "@/lib/auth";
import { day, money, num, orderStatusLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { releaseAbandoned, since } from "@/lib/orders";

export default async function Dashboard() {
  await requirePanel();
  await releaseAbandoned();
  const { lang, t } = await getT();
  const sold = and(since(30), ne(orders.status, "cancelled"));
  const dayKey = sql<string>`to_char(${orders.createdAt} at time zone 'Asia/Dhaka', 'YYYY-MM-DD')`;
  const [[totals], daily, [waiting], [unread], low, recent, top] = await Promise.all([
    db.select({ sales: sum(orders.total).mapWith(Number), n: count() }).from(orders).where(sold),
    db.select({ d: dayKey, total: sum(orders.total).mapWith(Number), n: count() }).from(orders).where(sold).groupBy(dayKey),
    db.select({ n: count() }).from(orders).where(eq(orders.status, "pending")),
    db.select({ n: count() }).from(reviews).where(eq(reviews.status, "pending")),
    db.select({ id: products.id, name: products.name, option: variants.option, color: variants.colorName, stock: variants.stock }).from(variants).innerJoin(products, eq(products.id, variants.productId)).where(and(lte(variants.stock, 3), eq(products.status, "active"))).orderBy(asc(variants.stock)).limit(8),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    db.select({ name: orderItems.name, qty: sum(orderItems.qty).mapWith(Number), total: sql<number>`sum(${orderItems.price} * ${orderItems.qty})::float8` }).from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId)).where(sold).groupBy(orderItems.name).orderBy(desc(sql`sum(${orderItems.price} * ${orderItems.qty})`)).limit(6),
  ]);
  const today = new Date();
  const chart = Array.from({ length: 30 }, (_, i) => { const d = new Date(today.getTime() - (29 - i) * 86400_000), k = new Date(d.getTime() + 6 * 3600_000).toISOString().slice(0, 10), hit = daily.find((x) => x.d === k); return { label: day(d, lang), total: hit?.total ?? 0, orders: hit?.n ?? 0 }; });
  const stats: [string, string, string?][] = [[t("৩০ দিনের বিক্রি", "Sales, 30 days"), money(totals.sales ?? 0, lang)], [t("৩০ দিনের অর্ডার", "Orders, 30 days"), num(totals.n, lang)], [t("নিশ্চিত করতে হবে", "Waiting for confirmation"), num(waiting.n, lang), "/admin/orders?status=pending"], [t("রিভিউ দেখতে হবে", "Reviews to check"), num(unread.n, lang), "/admin/reviews"]];
  return <>
    <h1 className="sign mb-6 text-3xl">{t("ড্যাশবোর্ড", "Dashboard")}</h1>
    <dl className="grid grid-cols-2 border-y-2 border-ink xl:grid-cols-4">{stats.map(([a, b, href]) => <div key={a} className="px-1 py-4 pr-5"><dt className="text-soft">{href ? <Link className="link" href={href}>{a}</Link> : a}</dt><dd className="price text-3xl">{b}</dd></div>)}</dl>
    <section className="mt-9"><h2 className="mb-1 text-xl font-bold">{t("দৈনিক বিক্রি, গত ৩০ দিন", "Daily sales, last 30 days")}</h2><SalesChart data={chart} lang={lang} /></section>
    <div className="mt-11 grid gap-10 xl:grid-cols-2">
      <section><h2 className="mb-1 text-xl font-bold">{t("সবচেয়ে বেশি বিক্রি", "Best sellers")}</h2><table className="tbl"><tbody>{top.map((x) => <tr key={x.name}><td>{x.name}</td><td>{t(`${num(x.qty, lang)}টি`, `${x.qty} sold`)}</td><td className="price text-right">{money(x.total, lang)}</td></tr>)}</tbody></table>{!top.length && <p className="text-soft">{t("এখনও বিক্রি নেই।", "No sales yet.")}</p>}</section>
      <section><h2 className="mb-1 text-xl font-bold">{t("স্টক ফুরিয়ে আসছে", "Running low")}</h2><table className="tbl"><tbody>{low.map((x, i) => <tr key={i}><td><Link className="link" href={`/admin/products/${x.id}`}>{x.name}</Link> <span className="text-soft">{[x.option, x.color].filter(Boolean).join(", ")}</span></td><td className={`text-right font-semibold ${x.stock ? "" : "text-danger"}`}>{x.stock ? t(`${num(x.stock, lang)}টি আছে`, `${x.stock} left`) : t("শেষ", "None left")}</td></tr>)}</tbody></table>{!low.length && <p className="text-soft">{t("সব পণ্যের স্টক ঠিক আছে।", "Everything is well stocked.")}</p>}</section>
    </div>
    <section className="mt-11 overflow-x-auto"><h2 className="mb-1 text-xl font-bold">{t("সর্বশেষ অর্ডার", "Latest orders")}</h2><table className="tbl"><tbody>{recent.map((o) => <tr key={o.id}><td><Link className="link font-semibold" href={`/admin/orders/${o.id}`}>{o.number}</Link></td><td>{day(o.createdAt, lang)}</td><td>{t(...orderStatusLabel[o.status])}</td><td className="price text-right">{money(o.total, lang)}</td></tr>)}</tbody></table></section>
  </>;
}
