import { CartView } from "@/components/cart-view";
import { getT } from "@/lib/lang";
export const generateMetadata = async () => ({ title: (await getT()).t("কার্ট", "Cart"), robots: { index: false } });
export default async function Cart() {
  const { lang, t } = await getT();
  return <div className="wrap pt-9"><h1 className="sign mb-6 text-4xl">{t("কার্ট", "Cart")}</h1><CartView lang={lang} /></div>;
}
