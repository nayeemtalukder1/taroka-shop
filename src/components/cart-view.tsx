"use client";
import Link from "next/link";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { cart } from "./cart-store";
import { ProductPhoto } from "./product-card";
import { useQuote } from "./use-quote";

export function CartView({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const { lines, data, failed } = useQuote();
  if (failed) return <p role="alert">{t("দাম আনা যায়নি। ইন্টারনেট দেখে পেজটি আবার লোড করুন।", "Prices did not load. Check your connection and reload.")}</p>;
  if (!data) return <p>{t("কার্ট লোড হচ্ছে…", "Loading your cart…")}</p>;
  if (!lines.length) return <div className="rounded-lg bg-mist p-10 text-center"><p className="text-xl font-semibold">{t("কার্ট এখন খালি", "Your cart is empty")}</p><Link href="/products" className="btn mt-5">{t("পণ্য দেখুন", "Browse products")}</Link></div>;
  const short = data.items.some((i) => i.stock < i.qty);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_21rem]">
      <ul>{data.items.map((i) => (
        <li key={i.variantId} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-5 sm:grid-cols-[7rem_1fr_auto]">
          <div className="grid aspect-square place-items-center overflow-hidden rounded-md bg-mist"><ProductPhoto images={i.images} art={i.art} color={i.color} alt="" width={240} className="h-full w-full" /></div>
          <div>
            <Link href={`/products/${i.slug}`} className="text-lg font-semibold hover:text-brand">{i.name}</Link>
            <p className="text-soft">{i.detail}</p>
            <div className="mt-2 flex items-center gap-1">
              <button className="btn btn-quiet btn-small w-11 !px-0" aria-label={t(`${i.name} একটি কমান`, `One fewer ${i.name}`)} onClick={() => cart.set(i.variantId, i.qty - 1)}>−</button>
              <span className="w-9 text-center font-semibold">{num(i.qty, lang)}</span>
              <button className="btn btn-quiet btn-small w-11 !px-0" aria-label={t(`${i.name} একটি বাড়ান`, `One more ${i.name}`)} disabled={i.qty >= Math.min(i.stock, 10)} onClick={() => cart.set(i.variantId, i.qty + 1)}>+</button>
              <button className="link ml-3" onClick={() => cart.set(i.variantId, 0)}>{t("সরান", "Remove")}</button>
            </div>
            {i.stock < i.qty && <p className="mt-1 font-semibold text-danger">{t(`স্টকে আছে ${num(i.stock, lang)}টি`, `Only ${i.stock} in stock`)}</p>}
          </div>
          <p className="price col-start-2 text-xl sm:col-start-3">{money(i.price * i.qty, lang)}</p>
        </li>))}</ul>
      <div className="rounded-lg bg-mist p-6">
        <p className="flex justify-between text-lg"><span>{t("পণ্যের দাম", "Items")}</span><span className="price">{money(data.subtotal, lang)}</span></p>
        <p className="mt-1 text-soft">{t("ডেলিভারি খরচ ও কুপন চেকআউটে যোগ হবে।", "Delivery and coupons are added at checkout.")}</p>
        {short ? <p className="mt-5 font-semibold text-danger">{t("এগোতে হলে স্টক অনুযায়ী সংখ্যা কমান।", "Lower the quantity to what is in stock to continue.")}</p> : <Link href="/checkout" className="btn mt-5 w-full">{t("চেকআউট করুন", "Check out")}</Link>}
      </div>
    </div>
  );
}
