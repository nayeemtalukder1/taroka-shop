import { redirect } from "next/navigation";
import { demoLogin } from "@/app/actions/account";
import { LoginForm } from "@/components/auth-forms";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { safePath } from "@/lib/validate";
export const generateMetadata = async () => ({ title: (await getT()).t("লগইন", "Log in") });
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ lang, t }, sp, user] = await Promise.all([getT(), searchParams, getUser()]);
  if (user) redirect(user.role === "customer" ? "/account" : "/admin");
  return <div className="wrap max-w-lg pt-12"><h1 className="sign mb-6 text-4xl">{t("লগইন", "Log in")}</h1><LoginForm lang={lang} next={safePath(sp.next, "")} />
    {process.env.DEMO_ADMIN === "1" && <form action={demoLogin} className="mt-10 rounded-lg bg-mist p-5"><h2 className="text-lg font-bold">{t("অ্যাডমিন প্যানেল দেখতে চান?", "Want to see the admin panel?")}</h2><p className="mb-3">{t("লগইন ছাড়াই ঘুরে দেখুন। ডেমোতে কিছু বদলানো যায় না।", "Look around without an account. Nothing can be changed in the demo.")}</p><button className="btn btn-quiet">{t("ডেমো অ্যাডমিন খুলুন", "Open demo admin")}</button></form>}</div>;
}
