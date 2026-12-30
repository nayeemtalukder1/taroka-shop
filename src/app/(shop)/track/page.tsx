import { TrackForm } from "@/components/auth-forms";
import { getT } from "@/lib/lang";
export const generateMetadata = async () => ({ title: (await getT()).t("অর্ডার ট্র্যাক করুন", "Track an order") });
export default async function Track({ searchParams }: { searchParams: Promise<{ payment?: string }> }) {
  const [{ lang, t }, sp] = await Promise.all([getT(), searchParams]);
  return <div className="wrap max-w-lg pt-12"><h1 className="sign text-4xl">{t("অর্ডার ট্র্যাক করুন", "Track an order")}</h1>
    {sp.payment && <p className="mt-4 rounded-md bg-accent px-4 py-3 font-medium">{t("পেমেন্টটি এখনও নিশ্চিত করা যায়নি। কয়েক মিনিট পরে অর্ডার নম্বর দিয়ে দেখুন। আবার টাকা দেবেন না।", "We could not confirm the payment yet. Check your order in a few minutes, and do not pay again.")}</p>}
    <p className="mb-6 mt-2 text-soft">{t("অর্ডার নম্বর আর অর্ডারে দেওয়া মোবাইল নম্বর লাগবে।", "You need the order number and the mobile number used on it.")}</p><TrackForm lang={lang} /></div>;
}
