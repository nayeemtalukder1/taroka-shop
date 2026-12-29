import { RegisterForm } from "@/components/auth-forms";
import { getT } from "@/lib/lang";
import { safePath } from "@/lib/validate";
export const generateMetadata = async () => ({ title: (await getT()).t("অ্যাকাউন্ট খুলুন", "Create account") });
export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ lang, t }, sp] = await Promise.all([getT(), searchParams]);
  return <div className="wrap max-w-lg pt-12"><h1 className="sign mb-6 text-4xl">{t("অ্যাকাউন্ট খুলুন", "Create account")}</h1><RegisterForm lang={lang} next={safePath(sp.next, "")} /></div>;
}
