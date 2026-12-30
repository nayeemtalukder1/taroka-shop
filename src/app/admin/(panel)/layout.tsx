import "@bklit/ui/styles.css";
import Link from "next/link";
import { logout } from "@/app/actions/account";
import { setLang } from "@/app/actions/shop";
import { PageMotion } from "@/components/admin/animated";
import { AdminNav } from "@/components/admin/nav";
import { Logo } from "@/components/logo";
import { requirePanel } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePanel();
  const [{ lang, t }, s] = await Promise.all([getT(), getSettings()]);
  return <div className="min-h-dvh lg:grid lg:grid-cols-[14rem_1fr]">
    <aside className="bg-ink text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
      <div className="flex items-center justify-between gap-4 px-5 py-4 lg:block"><Link href="/admin" className="block text-accent"><Logo dark name={t(s.nameBn, s.nameEn)} nameEn={s.nameEn} className="h-9 w-auto" /></Link><Link href="/" className="link lg:mt-1 lg:block">{t("দোকান দেখুন", "View shop")}</Link></div>
      <AdminNav items={[["/admin", t("ড্যাশবোর্ড", "Dashboard")], ["/admin/orders", t("অর্ডার", "Orders")], ["/admin/products", t("পণ্য ও স্টক", "Products and stock")], ["/admin/categories", t("ক্যাটাগরি", "Categories")], ["/admin/customers", t("কাস্টমার", "Customers")], ["/admin/coupons", t("কুপন", "Coupons")], ["/admin/banners", t("ব্যানার", "Banners")], ["/admin/reviews", t("রিভিউ", "Reviews")], ["/admin/settings", t("সেটিংস", "Settings")]]} />
      <div className="flex gap-5 px-5 py-4"><form action={setLang}><input type="hidden" name="lang" value={lang === "bn" ? "en" : "bn"} /><button className="link">{lang === "bn" ? "English" : "বাংলা"}</button></form><form action={logout}><input type="hidden" name="area" value="admin" /><button className="link">{t("লগআউট", "Log out")}</button></form></div>
    </aside>
    <main className="min-w-0 px-5 py-7 lg:px-10">{!user.canEdit && <p className="mb-6 rounded-md bg-accent px-4 py-2.5 font-medium">{t("ডেমো মোড: সব দেখা যায়, কিছু বদলানো যায় না। কাস্টমারের তথ্য ঢাকা আছে।", "Demo mode: you can look at everything and change nothing. Customer details are hidden.")}</p>}<PageMotion>{children}</PageMotion></main>
  </div>;
}
