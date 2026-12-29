import { money, num } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
export const generateMetadata = async () => ({ title: (await getT()).t("ডেলিভারি, ফেরত ও ওয়ারেন্টি", "Delivery, returns and warranty") });
export default async function Policies() {
  const [{ lang, t }, s] = await Promise.all([getT(), getSettings()]);
  const m = (n: number) => money(n, lang);
  const parts = [
    [t("ডেলিভারি", "Delivery"), t(`ঢাকা জেলায় ${m(s.shipDhaka)}, অন্য জেলায় ${m(s.shipOutside)}।`, `${m(s.shipDhaka)} within Dhaka district, ${m(s.shipOutside)} elsewhere.`) + (s.freeShippingOver ? " " + t(`${m(s.freeShippingOver)} বা বেশি টাকার অর্ডারে ডেলিভারি ফ্রি।`, `Orders of ${m(s.freeShippingOver)} or more ship free.`) : "")],
    [t("ফেরত", "Returns"), t(`পণ্য নষ্ট বা ভুল এলে ${num(7, lang)} দিনের মধ্যে জানান। বাক্স ও সব জিনিস সাথে রাখুন।`, "If an item arrives faulty or wrong, tell us within 7 days and keep the box and everything in it.")],
    [t("ওয়ারেন্টি", "Warranty"), t("মেয়াদ প্রতিটি পণ্যের বিবরণে লেখা আছে। পানি বা আঘাতে নষ্ট হলে ওয়ারেন্টি চলে না।", "The period is listed in each product's details. Damage from water or drops is not covered.")],
  ];
  return <div className="wrap max-w-2xl pt-12"><h1 className="sign mb-3 text-4xl">{t("ডেলিভারি, ফেরত ও ওয়ারেন্টি", "Delivery, returns and warranty")}</h1><p className="mb-8 text-soft">{t("ডেমো দোকানের নমুনা নীতিমালা।", "Sample policies for a demo shop.")}</p>{parts.map(([a, b]) => <section key={a} className="mb-7"><h2 className="text-2xl font-bold">{a}</h2><p className="mt-1 text-lg">{b}</p></section>)}</div>;
}
