import { PasswordForm, SettingsForm } from "@/components/admin/forms";
import { requirePanel } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { onlinePaymentReady } from "@/lib/sslcommerz";
export default async function Page() {
  const [{ canEdit }, { lang, t }, s] = await Promise.all([requirePanel(), getT(), getSettings()]);
  return <div className="max-w-3xl"><h1 className="sign mb-5 text-3xl">{t("সেটিংস", "Settings")}</h1><SettingsForm s={s} lang={lang} canEdit={canEdit} />
    <h2 className="mb-1 mt-11 text-xl font-bold">{t("অনলাইন পেমেন্ট", "Online payment")}</h2><p>{onlinePaymentReady() ? (process.env.SSLCZ_MODE === "live" ? t("SSLCommerz চালু, আসল পেমেন্ট নেওয়া হচ্ছে।", "SSLCommerz is on and taking real payments.") : t("SSLCommerz টেস্ট মোডে চালু।", "SSLCommerz is on in test mode.")) : t("বন্ধ। চালু করতে সার্ভারের পরিবেশে SSLCommerz এর কী বসান, README তে নিয়ম আছে।", "Off. To turn it on, set the SSLCommerz keys on the server; the README explains how.")}</p>
    {canEdit && <><h2 className="mb-3 mt-11 text-xl font-bold">{t("পাসওয়ার্ড", "Password")}</h2><PasswordForm lang={lang} /></>}</div>;
}
