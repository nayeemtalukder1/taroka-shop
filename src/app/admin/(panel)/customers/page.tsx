import { desc, eq, sql } from "drizzle-orm";
import { db, orders, users } from "@/db";
import { requirePanel } from "@/lib/auth";
import { day, money, num } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { maskPhone, maskText } from "@/lib/mask";
export default async function Customers() {
  const [user, { lang, t }] = await Promise.all([requirePanel(), getT()]);
  const list = await db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone, at: users.createdAt, n: sql<number>`count(${orders.id})::int`, spent: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} <> 'cancelled'), 0)::float8` }).from(users).leftJoin(orders, eq(orders.userId, users.id)).where(eq(users.role, "customer")).groupBy(users.id).orderBy(desc(users.createdAt)).limit(300);
  return <><h1 className="sign mb-1 text-3xl">{t("কাস্টমার", "Customers")}</h1><p className="mb-5 text-soft">{t("যাঁরা অ্যাকাউন্ট খুলেছেন। অ্যাকাউন্ট ছাড়া অর্ডারগুলো অর্ডার পেজে আছে।", "People with an account. Guest orders are on the Orders page.")}</p><div className="overflow-x-auto"><table className="tbl"><thead><tr>{[t("নাম", "Name"), t("যোগাযোগ", "Contact"), t("যোগ দিয়েছেন", "Joined"), t("অর্ডার", "Orders"), t("মোট কেনাকাটা", "Total spent")].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{list.map((c) => <tr key={c.id}><td className="font-semibold">{user.canEdit ? c.name : maskText(c.name)}</td><td>{user.canEdit ? c.email : maskText(c.email)}<br /><span className="text-soft">{c.phone && (user.canEdit ? c.phone : maskPhone(c.phone))}</span></td><td>{day(c.at, lang)}</td><td>{num(c.n, lang)}</td><td className="price">{money(c.spent, lang)}</td></tr>)}</tbody></table></div>{!list.length && <p className="py-8 text-soft">{t("এখনও কেউ অ্যাকাউন্ট খোলেননি।", "Nobody has created an account yet.")}</p>}</>;
}
