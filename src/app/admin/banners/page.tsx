import { asc } from "drizzle-orm";
import { BannerForm } from "@/components/admin/forms";
import { banners, db } from "@/db";
import { requirePanel } from "@/lib/auth";
import { getT } from "@/lib/lang";
export default async function Page() {
  const [{ canEdit }, { lang, t }, list] = await Promise.all([requirePanel(), getT(), db.select().from(banners).orderBy(asc(banners.sort))]);
  return <><h1 className="sign mb-5 text-3xl">{t("ব্যানার", "Banners")}</h1>{canEdit && <details className="mb-8 rounded-lg bg-mist p-5"><summary className="text-lg font-semibold">{t("নতুন ব্যানার", "New banner")}</summary><div className="pt-4"><BannerForm lang={lang} canEdit /></div></details>}<div>{list.map((b) => <details key={b.id} className="border-b border-line py-4"><summary className="font-semibold">{t(b.titleBn, b.titleEn)}{!b.active && <span className="font-normal text-soft">{t(", বন্ধ", ", off")}</span>}</summary><div className="pt-4"><BannerForm b={b} lang={lang} canEdit={canEdit} /></div></details>)}</div></>;
}
