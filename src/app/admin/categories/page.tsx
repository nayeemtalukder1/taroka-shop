import { CategoryForm } from "@/components/admin/forms";
import { requirePanel } from "@/lib/auth";
import { listCategories } from "@/lib/catalog";
import { getT } from "@/lib/lang";
export default async function Page() {
  const [{ canEdit }, { lang, t }, list] = await Promise.all([requirePanel(), getT(), listCategories()]);
  return <><h1 className="sign mb-5 text-3xl">{t("ক্যাটাগরি", "Categories")}</h1>{canEdit && <details className="mb-8 rounded-lg bg-mist p-5"><summary className="text-lg font-semibold">{t("নতুন ক্যাটাগরি", "New category")}</summary><div className="pt-4"><CategoryForm lang={lang} canEdit /></div></details>}<div>{list.map((c) => <details key={c.id} className="border-b border-line py-4"><summary className="font-semibold">{t(c.nameBn, c.nameEn)}</summary><div className="pt-4"><CategoryForm c={c} lang={lang} canEdit={canEdit} /></div></details>)}</div></>;
}
