import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth-forms";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { safePath } from "@/lib/validate";
export const generateMetadata = async () => ({ title: (await getT()).t("লগইন", "Log in") });
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ lang, t }, sp, user] = await Promise.all([getT(), searchParams, getUser()]);
  if (user) redirect(user.role === "customer" ? "/account" : "/admin");
  return <div className="wrap max-w-lg pt-12"><h1 className="sign mb-6 text-4xl">{t("লগইন", "Log in")}</h1><LoginForm lang={lang} next={safePath(sp.next, "")} /></div>;
}
