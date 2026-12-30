import Link from "next/link";
import { redirect } from "next/navigation";
import { demoLogin } from "@/app/actions/account";
import { setLang } from "@/app/actions/shop";
import { AdminLoginForm } from "@/components/auth-forms";
import { Logo } from "@/components/logo";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLogin() {
  const [{ lang, t }, s, user] = await Promise.all([getT(), getSettings(), getUser()]);
  // Demo viewers may stay here, so the owner can log in without leaving the demo first.
  if (user?.role === "admin") redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-end justify-between gap-4 text-white">
          <p className="text-accent"><Logo dark name={t(s.nameBn, s.nameEn)} nameEn={s.nameEn} className="h-14 w-auto" /></p>
          <form action={setLang}><input type="hidden" name="lang" value={lang === "bn" ? "en" : "bn"} /><button className="link hover:text-accent">{lang === "bn" ? "English" : "বাংলা"}</button></form>
        </div>
        <div className="rounded-lg bg-white p-7">
          <h1 className="mb-5 text-2xl font-bold">{t("অ্যাডমিন লগইন", "Admin login")}</h1>
          <AdminLoginForm lang={lang} />
          {process.env.DEMO_ADMIN === "1" && <form action={demoLogin} className="mt-7 border-t border-line pt-6"><h2 className="text-lg font-bold">{t("শুধু ঘুরে দেখতে চান?", "Just looking around?")}</h2><p className="mb-3">{t("অ্যাকাউন্ট লাগবে না। ডেমোতে কিছু বদলানো যায় না।", "No account needed. Nothing can be changed in the demo.")}</p><button className="btn btn-quiet w-full">{t("ডেমো অ্যাডমিন খুলুন", "Open demo admin")}</button></form>}
        </div>
        <p className="mt-5"><Link href="/" className="link text-white hover:text-accent">{t("দোকানে ফিরে যান", "Back to the shop")}</Link></p>
      </div>
    </main>
  );
}
