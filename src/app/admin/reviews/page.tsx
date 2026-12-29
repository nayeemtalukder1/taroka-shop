import { desc, eq, sql } from "drizzle-orm";
import { moderateReview } from "@/app/actions/admin";
import { db, products, reviews, users } from "@/db";
import { requirePanel } from "@/lib/auth";
import { day, num } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { maskText } from "@/lib/mask";
export default async function Page() {
  const [{ canEdit }, { lang, t }, list] = await Promise.all([requirePanel(), getT(), db.select({ r: reviews, product: products.name, name: users.name }).from(reviews).innerJoin(products, eq(products.id, reviews.productId)).innerJoin(users, eq(users.id, reviews.userId)).orderBy(sql`${reviews.status} = 'pending' desc`, desc(reviews.createdAt)).limit(200)]);
  const label = { pending: t("দেখা হয়নি", "Waiting"), approved: t("প্রকাশিত", "Published"), rejected: t("লুকানো", "Hidden") };
  return <><h1 className="sign mb-5 text-3xl">{t("রিভিউ", "Reviews")}</h1>{!list.length && <p className="text-soft">{t("এখনও কোনো রিভিউ আসেনি।", "No reviews yet.")}</p>}<ul>{list.map(({ r, product, name }) => <li key={r.id} className="border-b border-line py-4"><p><strong className="font-semibold">{product}</strong>, {t(`৫ এ ${num(r.rating, lang)}`, `${r.rating} out of 5`)} <span className="text-soft">{canEdit ? name : maskText(name)}, {day(r.createdAt, lang)}, {label[r.status]}</span></p><p className="break-words">{r.body}</p>{canEdit && <form action={moderateReview} className="mt-2 flex gap-4"><input type="hidden" name="id" value={r.id} />{r.status !== "approved" && <button name="to" value="approved" className="link">{t("প্রকাশ করুন", "Publish")}</button>}{r.status !== "rejected" && <button name="to" value="rejected" className="link">{t("লুকান", "Hide")}</button>}</form>}</li>)}</ul></>;
}
