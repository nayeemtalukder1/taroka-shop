import { asc, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ManualPay } from "@/components/manual-pay";
import { db, orderEvents, orderItems, orders } from "@/db";
import { getUser } from "@/lib/auth";
import { day, money, num, orderStatusLabel, payMethodLabel, payStatusLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { isManual, payNumber } from "@/lib/manual-pay";
import { getSettings } from "@/lib/settings";
export const metadata = { title: "Order", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ new?: string }> }) {
  const [{ number }, sp, { lang, t }, user, jar] = await Promise.all([params, searchParams, getT(), getUser(), cookies()]);
  const [o] = await db.select().from(orders).where(eq(orders.number, number));
  // An order opens only for its owner, or for a guest who placed it or gave its number and phone.
  if (!o || !((user && o.userId === user.id) || jar.get("order_key")?.value === o.tranId)) notFound();
  const [items, events, s] = await Promise.all([db.select().from(orderItems).where(eq(orderItems.orderId, o.id)), db.select().from(orderEvents).where(eq(orderEvents.orderId, o.id)).orderBy(asc(orderEvents.id)), getSettings()]);
  const steps = ["pending", "confirmed", "shipped", "delivered"], at = steps.indexOf(o.status);
  const pick = (l: [string, string]) => t(l[0], l[1]);
  return (
    <div className="wrap max-w-4xl pt-9">
      {sp.new && o.status !== "cancelled" && <p className="mb-6 rounded-lg bg-accent px-6 py-5 text-xl font-semibold">{t("অর্ডার পেয়েছি। নিচের নম্বরটি রেখে দিন।", "We have your order. Keep the number below.")}</p>}
      <h1 className="sign text-4xl">{o.number}</h1>
      <p className="text-soft">{day(o.createdAt, lang, true)}</p>
      {o.status === "cancelled" ? <p className="mt-6 rounded-md border-l-4 border-danger bg-[#fbeceb] px-4 py-3 font-semibold text-danger">{o.payStatus === "failed" ? t("পেমেন্ট হয়নি, তাই অর্ডারটি বাতিল।", "Payment did not go through, so this order is cancelled.") : t("এই অর্ডারটি বাতিল হয়েছে।", "This order is cancelled.")}</p>
        : <ol className="mt-7 grid grid-cols-4 gap-1.5">{steps.map((s, i) => <li key={s} aria-current={i === at ? "step" : undefined} className={`border-t-[6px] pt-2 ${i <= at ? "border-brand font-semibold" : "border-line text-soft"}`}>{pick(orderStatusLabel[s])}</li>)}</ol>}
      {isManual(o.payMethod) && o.status === "pending" && (payNumber(o.payMethod, s) ? <ManualPay key={`${o.trxId}-${o.payStatus}`} lang={lang} number={o.number} name={pick(payMethodLabel[o.payMethod])} to={payNumber(o.payMethod, s)!} total={o.total} demo={s.manualPay === "demo"} sent={o.trxId} rejected={o.payStatus === "failed"} /> : <p className="mt-7 rounded-md bg-mist px-4 py-3">{t("এই পেমেন্ট এখন বন্ধ। দোকানে যোগাযোগ করুন।", "This payment method is off right now. Contact the shop.")}</p>)}
      <div className="mt-9 grid gap-10 md:grid-cols-[1.5fr_1fr]">
        <section><h2 className="mb-2 text-xl font-bold">{t("পণ্য", "Items")}</h2>
          <ul>{items.map((i) => <li key={i.id} className="flex justify-between gap-4 border-b border-line py-3"><span><strong className="font-semibold">{i.name}</strong><br /><span className="text-soft">{i.detail && `${i.detail}, `}{t(`${num(i.qty, lang)}টি`, `qty ${i.qty}`)}</span></span><span className="price">{money(i.price * i.qty, lang)}</span></li>)}</ul>
          <dl className="mt-3 space-y-1">{([[t("পণ্যের দাম", "Items"), o.subtotal], ...(o.discount ? [[t("ছাড়", "Discount"), -o.discount]] : []), [t("ডেলিভারি", "Delivery"), o.shipping], [t("মোট", "Total"), o.total]] as [string, number][]).map(([a, b], i, all) => <div key={a} className={`flex justify-between ${i === all.length - 1 ? "text-xl font-bold" : ""}`}><dt>{a}</dt><dd className="price">{money(b, lang)}</dd></div>)}</dl>
        </section>
        <section className="space-y-6"><div><h2 className="text-xl font-bold">{t("ডেলিভারি", "Delivery")}</h2><p className="break-words">{o.name}<br />{o.phone}<br />{o.address}, {o.district}</p></div>
          <div><h2 className="text-xl font-bold">{t("পেমেন্ট", "Payment")}</h2><p>{pick(payMethodLabel[o.payMethod])}, {pick(payStatusLabel[o.payStatus])}{o.trxId && <><br />TrxID: {o.trxId}</>}</p></div>
          <div><h2 className="text-xl font-bold">{t("অগ্রগতি", "Progress")}</h2><ul>{events.map((e) => <li key={e.id}>{e.message === "placed" ? t("অর্ডার হয়েছে", "Order placed") : e.message.startsWith("paid") ? t("পেমেন্ট হয়েছে", "Payment received") : e.message === "trx_sent" ? t("ট্রানজেকশন আইডি জমা হয়েছে", "Transaction ID sent") : e.message === "trx_rejected" ? t("পেমেন্ট মেলেনি", "Payment not found") : e.message === "refunded" ? t("টাকা ফেরত হয়েছে", "Refunded") : pick(orderStatusLabel[e.message] ?? [e.message, e.message])}: <span className="text-soft">{day(e.createdAt, lang, true)}</span></li>)}</ul></div>
          <Link href="/products" className="btn btn-quiet">{t("কেনাকাটায় ফিরুন", "Keep shopping")}</Link></section>
      </div>
    </div>
  );
}
