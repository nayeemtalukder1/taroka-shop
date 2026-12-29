import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions/account";
import { ProfileForm } from "@/components/auth-forms";
import { db, orders } from "@/db";
import { getUser } from "@/lib/auth";
import { day, money, orderStatusLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
export const generateMetadata = async () => ({ title: (await getT()).t("আপনার অ্যাকাউন্ট", "Your account") });
export default async function Account() {
  const [{ lang, t }, user] = await Promise.all([getT(), getUser()]);
  if (!user) redirect("/login?next=/account");
  const list = await db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.createdAt)).limit(50);
  return <div className="wrap pt-9"><div className="mb-7 flex flex-wrap items-center justify-between gap-4"><h1 className="sign text-4xl">{user.name}</h1><form action={logout}><button className="btn btn-quiet">{t("লগআউট", "Log out")}</button></form></div>
    <div className="grid gap-12 lg:grid-cols-[1fr_20rem]"><section><h2 className="mb-2 text-2xl font-bold">{t("আপনার অর্ডার", "Your orders")}</h2>
      {list.length ? <ul>{list.map((o) => <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4"><span><Link className="link font-semibold" href={`/orders/${o.number}`}>{o.number}</Link><br /><span className="text-soft">{day(o.createdAt, lang)}</span></span><span>{t(...orderStatusLabel[o.status])}</span><span className="price">{money(o.total, lang)}</span></li>)}</ul> : <p className="text-soft">{t("এখনও কোনো অর্ডার নেই।", "No orders yet.")} <Link className="link" href="/products">{t("পণ্য দেখুন", "Browse products")}</Link></p>}</section>
      <section><h2 className="mb-3 text-2xl font-bold">{t("আপনার তথ্য", "Your details")}</h2><p className="mb-4 text-soft">{user.email}</p><ProfileForm lang={lang} name={user.name} phone={user.phone ?? ""} /></section></div></div>;
}
