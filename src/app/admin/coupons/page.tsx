import { desc } from "drizzle-orm";
import { CouponForm } from "@/components/admin/forms";
import { coupons, db } from "@/db";
import { requirePanel } from "@/lib/auth";
import { money, num } from "@/lib/i18n";
import { getT } from "@/lib/lang";
export default async function Page() {
  const [{ canEdit }, { lang, t }, list] = await Promise.all([requirePanel(), getT(), db.select().from(coupons).orderBy(desc(coupons.createdAt))]);
  return <><h1 className="sign mb-5 text-3xl">{t("কুপন", "Coupons")}</h1>{canEdit && <details className="mb-8 rounded-lg bg-mist p-5"><summary className="text-lg font-semibold">{t("নতুন কুপন", "New coupon")}</summary><div className="pt-4"><CouponForm lang={lang} canEdit /></div></details>}<div>{list.map((c) => <details key={c.id} className="border-b border-line py-4"><summary><strong className="font-semibold">{c.code}</strong> <span className="text-soft">{c.type === "percent" ? `${num(c.value, lang)}%` : money(c.value, lang)}, {t(`${num(c.used, lang)} বার ব্যবহার হয়েছে`, `used ${c.used} times`)}{!c.active && t(", বন্ধ", ", off")}</span></summary><div className="pt-4"><CouponForm lang={lang} canEdit={canEdit} c={{ ...c, expires: c.expiresAt ? new Date(c.expiresAt.getTime() + 6 * 3600_000).toISOString().slice(0, 10) : "" }} /></div></details>)}</div></>;
}
