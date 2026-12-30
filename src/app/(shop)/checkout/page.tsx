import { CheckoutForm } from "@/components/checkout-form";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { offeredMethods } from "@/lib/manual-pay";
import { getSettings } from "@/lib/settings";
import { onlinePaymentReady } from "@/lib/sslcommerz";
export const generateMetadata = async () => ({ title: (await getT()).t("চেকআউট", "Checkout"), robots: { index: false } });
export default async function Checkout() {
  const [{ lang, t }, user, s] = await Promise.all([getT(), getUser(), getSettings()]);
  return <div className="wrap pt-9"><h1 className="sign mb-6 text-4xl">{t("চেকআউট", "Checkout")}</h1><CheckoutForm lang={lang} me={user?.role === "customer" ? user : null} manual={offeredMethods(s)} demo={s.manualPay === "demo"} online={onlinePaymentReady()} test={process.env.SSLCZ_MODE !== "live"} /></div>;
}
