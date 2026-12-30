"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { placeOrder } from "@/app/actions/shop";
import { districts } from "@/lib/districts";
import { money, num, payMethodLabel, translator, type Lang } from "@/lib/i18n";
import { isManual, type ManualMethod } from "@/lib/manual-pay";
import { cart } from "./cart-store";
import { Field, Notice, Submit } from "./form-bits";
import { useQuote } from "./use-quote";

type Me = { name: string; phone: string | null; email: string } | null;
export function CheckoutForm({ lang, me, manual, demo, online, test }: { lang: Lang; me: Me; manual: ManualMethod[]; demo: boolean; online: boolean; test: boolean }) {
  const t = translator(lang), router = useRouter();
  const [state, action, pending] = useActionState(placeOrder, null);
  const [f, setF] = useState({ name: me?.name ?? "", phone: me?.phone ?? "", email: me?.email ?? "", address: "", note: "" });
  const [district, setDistrict] = useState("Dhaka");
  const [pay, setPay] = useState("cod");
  const [typed, setTyped] = useState(""), [coupon, setCoupon] = useState("");
  const { lines, data, failed } = useQuote(coupon, district);
  const go = state?.go;
  useEffect(() => {
    if (!go) return;
    cart.clear();
    if (go.startsWith("/")) router.push(go); else window.location.assign(go);
  }, [go, router]);
  const bind = (k: keyof typeof f) => ({ name: k, value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }), state });

  if (go) return <p role="status" className="text-lg">{t("অর্ডার হয়েছে, পরের পেজ খুলছে…", "Order placed, opening the next page…")}</p>;
  if (failed) return <p role="alert">{t("দাম আনা যায়নি। পেজটি আবার লোড করুন।", "Prices did not load. Reload the page.")}</p>;
  if (!data) return <p>{t("লোড হচ্ছে…", "Loading…")}</p>;
  if (!lines.length) return <p>{t("কার্ট খালি।", "Your cart is empty.")} <Link className="link" href="/products">{t("পণ্য দেখুন", "Browse products")}</Link></p>;
  const problem = data.couponProblem && {
    invalid: t("কোডটি সঠিক নয়।", "That code is not valid."), expired: t("কুপনের মেয়াদ শেষ।", "That coupon has expired."),
    used_up: t("কুপনটির ব্যবহার শেষ।", "That coupon is used up."), min_order: t("এই কুপনের জন্য আরও বেশি টাকার অর্ডার লাগবে।", "This coupon needs a larger order."),
  }[data.couponProblem];
  return (
    <form action={action} className="grid items-start gap-10 lg:grid-cols-[1fr_23rem]">
      <input type="hidden" name="lines" value={JSON.stringify(lines)} />
      <input type="hidden" name="coupon" value={data.discount ? coupon : ""} />
      <div className="space-y-9">
        <fieldset className="grid gap-4 sm:grid-cols-2"><legend className="mb-3 text-2xl font-bold">{t("কোথায় পাঠাব", "Where to send it")}</legend>
          <Field label={t("নাম", "Name")} autoComplete="name" required {...bind("name")} />
          <Field label={t("মোবাইল নম্বর", "Mobile number")} type="tel" autoComplete="tel" required hint={t("যেমন ০১৭XXXXXXXX", "For example 017XXXXXXXX")} {...bind("phone")} />
          <Field label={t("ইমেইল (ঐচ্ছিক)", "Email (optional)")} type="email" autoComplete="email" {...bind("email")} />
          <label className="block"><span className="label">{t("জেলা", "District")}</span><select name="district" className="field" value={district} onChange={(e) => setDistrict(e.target.value)}>{districts.map(([en, bn]) => <option key={en} value={en}>{t(bn, en)}</option>)}</select></label>
          <div className="sm:col-span-2"><Field label={t("পুরো ঠিকানা", "Full address")} autoComplete="street-address" required hint={t("বাসা, রোড, এলাকা, থানা", "House, road, area, thana")} {...bind("address")} /></div>
          <div className="sm:col-span-2"><Field label={t("ডেলিভারির জন্য কিছু বলার থাকলে (ঐচ্ছিক)", "Delivery note (optional)")} maxLength={500} {...bind("note")} /></div>
        </fieldset>
        <fieldset><legend className="mb-3 text-2xl font-bold">{t("কীভাবে টাকা দেবেন", "How to pay")}</legend>
          {[["cod", t("ক্যাশ অন ডেলিভারি", "Cash on delivery"), t("পণ্য হাতে পেয়ে টাকা দেবেন।", "Pay when the parcel arrives.")], ...manual.map((m) => [m, t(...payMethodLabel[m]), demo ? t("ডেমো: Send Money করার ধাপগুলো দেখুন, আসল টাকা লাগবে না।", "Demo: see the Send Money steps, no real money needed.") : t("অর্ডারের পরে Send Money করে ট্রানজেকশন আইডি দেবেন।", "After ordering, use Send Money and enter the transaction ID.")]), ...(online ? [["sslcommerz", t("কার্ড বা অনলাইন গেটওয়ে", "Card or online gateway"), test ? t("পরীক্ষামূলক মোড: আসল টাকা কাটবে না।", "Test mode: no real money is taken.") : t("SSLCommerz এর নিরাপদ পেজে টাকা দেবেন।", "You pay on SSLCommerz's page.")]] : [])].map(([id, a, b]) => (
            <label key={id} className="mb-2 flex cursor-pointer gap-3 rounded-md border-[1.5px] border-line p-4 has-checked:border-brand has-checked:bg-[#eaf3ff]"><input type="radio" name="payMethod" value={id} checked={pay === id} onChange={() => setPay(id)} className="mt-1 size-5 accent-brand" /><span><strong className="font-semibold">{a}</strong><br />{b}</span></label>))}
        </fieldset>
      </div>
      <div className="rounded-lg bg-mist p-6">
        <h2 className="mb-3 text-xl font-bold">{t("আপনার অর্ডার", "Your order")}</h2>
        <ul className="space-y-2">{data.items.map((i) => <li key={i.variantId} className="flex justify-between gap-4"><span>{i.name} <span className="text-soft">{i.detail && `${i.detail}, `}{t(`${num(i.qty, lang)}টি`, `qty ${i.qty}`)}</span></span><span className="price">{money(i.price * i.qty, lang)}</span></li>)}</ul>
        <div className="mt-5 flex gap-2"><input className="field" aria-label={t("কুপন কোড", "Coupon code")} placeholder={t("কুপন কোড", "Coupon code")} value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setCoupon(typed.trim()); } }} /><button type="button" className="btn btn-quiet" onClick={() => setCoupon(typed.trim())}>{t("বসান", "Apply")}</button></div>
        <p role="status" className="mt-1 text-danger">{problem}</p>
        <dl className="mt-4 space-y-1.5 border-t border-ink/20 pt-4">
          <div className="flex justify-between"><dt>{t("পণ্যের দাম", "Items")}</dt><dd className="price">{money(data.subtotal, lang)}</dd></div>
          {data.discount > 0 && <div className="flex justify-between text-pata"><dt>{t("কুপন ছাড়", "Coupon")}</dt><dd className="price">{money(-data.discount, lang)}</dd></div>}
          <div className="flex justify-between"><dt>{t("ডেলিভারি", "Delivery")}</dt><dd className="price">{data.shipping ? money(data.shipping, lang) : t("ফ্রি", "Free")}</dd></div>
          <div className="flex justify-between border-t border-ink/20 pt-3 text-xl font-bold"><dt>{t("মোট", "Total")}</dt><dd className="price">{money(data.total, lang)}</dd></div>
        </dl>
        <div className="mt-4 space-y-3"><Notice state={state} /><Submit className="w-full text-lg" disabled={pending}>{pay === "cod" || isManual(pay) ? t("অর্ডার করুন", "Place order") : t("পেমেন্টে যান", "Go to payment")}</Submit></div>
      </div>
    </form>
  );
}
