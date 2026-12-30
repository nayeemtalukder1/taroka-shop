import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { db, orders } from "@/db";
import { requirePanel } from "@/lib/auth";
import { day, money, num, orderStatusLabel, payStatusLabel, toLatinDigits } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { maskPhone, maskText } from "@/lib/mask";
const SIZE = 25;
export default async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [user, sp, { lang, t }] = await Promise.all([requirePanel(), searchParams, getT()]);
  const status = Object.keys(orderStatusLabel).find((k) => k === sp.status) as "pending" | undefined;
  const q = toLatinDigits(String(sp.q ?? "")).trim().slice(0, 60), page = Math.max(1, Math.min(Number(sp.page) || 1, 9999)), like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  // A viewer may search only by order number, or a search could be used to guess hidden phone numbers.
  const where = and(status && eq(orders.status, status), q ? (user.canEdit ? or(ilike(orders.number, like), ilike(orders.phone, like), ilike(orders.name, like)) : ilike(orders.number, like)) : undefined);
  const [list, [{ n }]] = await Promise.all([db.select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(SIZE).offset((page - 1) * SIZE), db.select({ n: count() }).from(orders).where(where)]);
  const href = (p: Record<string, string | number | undefined>) => `/admin/orders?${new URLSearchParams(Object.entries({ status, q: q || undefined, ...p }).filter(([, v]) => v).map(([k, v]) => [k, String(v)]))}`;
  return <><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="sign text-3xl">{t("অর্ডার", "Orders")}</h1>{user.canEdit && <a className="btn btn-quiet btn-small" href="/admin/orders/export" download>{t("CSV ডাউনলোড", "Download CSV")}</a>}</div>
    <div className="mb-4 flex flex-wrap gap-2">{[undefined, ...Object.keys(orderStatusLabel)].map((k) => <Link key={k ?? "all"} href={href({ status: k })} aria-current={k === status ? "true" : undefined} className={`btn btn-small ${k === status ? "!bg-ink" : "btn-quiet"}`}>{k ? t(...orderStatusLabel[k]) : t("সব", "All")}</Link>)}</div>
    <form className="mb-5 flex max-w-lg gap-2">{status && <input type="hidden" name="status" value={status} />}<input name="q" type="search" defaultValue={q} className="field" aria-label={t("অর্ডার খুঁজুন", "Search orders")} placeholder={user.canEdit ? t("নম্বর, ফোন বা নাম", "Number, phone or name") : t("অর্ডার নম্বর", "Order number")} /><button className="btn btn-quiet">{t("খুঁজুন", "Search")}</button></form>
    <div className="overflow-x-auto"><table className="tbl"><thead><tr>{[t("অর্ডার", "Order"), t("তারিখ", "Date"), t("কাস্টমার", "Customer"), t("অবস্থা", "Status"), t("পেমেন্ট", "Payment"), t("মোট", "Total")].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{list.map((o) => <tr key={o.id}><td><Link className="link font-semibold" href={`/admin/orders/${o.id}`}>{o.number}</Link></td><td className="whitespace-nowrap">{day(o.createdAt, lang)}</td><td>{user.canEdit ? o.name : maskText(o.name)}<br /><span className="text-soft">{user.canEdit ? o.phone : maskPhone(o.phone)}</span></td><td><StatusBadge status={o.status} lang={lang} /></td><td>{t(...payStatusLabel[o.payStatus])}</td><td className="price">{money(o.total, lang)}</td></tr>)}</tbody></table></div>
    {!list.length && <p className="py-8 text-soft">{t("এমন কোনো অর্ডার নেই।", "No orders match.")}</p>}
    {n > SIZE && <div className="mt-5 flex items-center gap-4">{page > 1 && <Link className="btn btn-quiet btn-small" href={href({ page: page - 1 })}>{t("আগের", "Previous")}</Link>}<span>{num(page, lang)} / {num(Math.ceil(n / SIZE), lang)}</span>{page * SIZE < n && <Link className="btn btn-quiet btn-small" href={href({ page: page + 1 })}>{t("পরের", "Next")}</Link>}</div>}</>;
}
