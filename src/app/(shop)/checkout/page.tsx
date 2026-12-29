import { CheckoutForm } from "@/components/checkout-form";
import { getUser } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { onlinePaymentReady } from "@/lib/sslcommerz";
export const generateMetadata = async () => ({ title: (await getT()).t("চেকআউট", "Checkout"), robots: { index: false } });
export default async function Checkout() {
  const [{ lang, t }, user] = await Promise.all([getT(), getUser()]);
  return <div className="wrap pt-9"><h1 className="sign mb-6 text-4xl">{t("চেকআউট", "Checkout")}</h1><CheckoutForm lang={lang} me={user?.role === "customer" ? user : null} online={onlinePaymentReady()} test={process.env.SSLCZ_MODE !== "live"} /></div>;
}
