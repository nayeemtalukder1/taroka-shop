import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { OrderMoves } from "@/components/admin/forms";
import { db, orderEvents, orderItems, orders } from "@/db";
import { requirePanel } from "@/lib/auth";
import { day, money, num, orderStatusLabel, payMethodLabel, payStatusLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { maskPhone, maskText } from "@/lib/mask";
import { isManual } from "@/lib/manual-pay";
import { nextStatuses } from "@/lib/orders";
export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const [user, { id: raw }, { lang, t }] = await Promise.all([requirePanel(), params, getT()]);
  const id = Number(raw);
  if (!Number.isInteger(id) || id > 2 ** 31 - 1) notFound();
  const [o] = await db.select().from(orders).where(eq(orders.id, id));
  if (!o) notFound();
  const [items, events] = await Promise.all([db.select().from(orderItems).where(eq(orderItems.orderId, id)), db.select().from(orderEvents).where(eq(orderEvents.orderId, id)).orderBy(asc(orderEvents.id))]);
  const verbs: Record<string, string> = { confirmed: t("অর্ডার নিশ্চিত করুন", "Confirm order"), shipped: t("পাঠানো হয়েছে", "Mark as shipped"), delivered: t("পৌঁছে গেছে", "Mark as delivered"), cancelled: t("অর্ডার বাতিল করুন", "Cancel order") };
  const manual = isManual(o.payMethod), toCheck = manual && o.status === "pending" && o.payStatus === "unpaid" && !!o.trxId;
  const moves: { to: string; label: string; danger?: boolean; ask?: string }[] = nextStatuses[o.status].filter((to) => !(manual && to === "confirmed")).map((to) => ({ to, label: verbs[to], ...(to === "cancelled" ? { danger: true, ask: t("অর্ডার বাতিল হবে, স্টক ফিরে যাবে। এটি আর ফেরানো যায় না। বাতিল করবেন?", "This cancels the order and returns its stock. It cannot be undone. Cancel it?") } : {}) }));
  if (toCheck) moves.unshift(
    { to: "received", label: t("টাকা পেয়েছি", "Money received"), ask: t(`আপনার অ্যাকাউন্টে ${o.trxId} আইডিতে ${money(o.total, lang)} এসেছে কি না দেখেছেন?`, `Have you seen ${money(o.total, lang)} with ID ${o.trxId} in your account?`) },
    { to: "rejected", label: t("টাকা আসেনি", "Not received"), danger: true, ask: t("কাস্টমারকে আবার আইডি দিতে বলা হবে। ঠিক আছে?", "The customer will be asked for the ID again. Go ahead?") });
  if (o.payStatus === "paid" && (o.status === "cancelled" || o.status === "delivered")) moves.push({ to: "refunded", label: t("টাকা ফেরত হয়েছে লিখুন", "Record a refund"), danger: true, ask: t("এটি শুধু হিসাবে লেখা হবে, টাকা নিজে ফেরত যাবে না। আপনি কি টাকা ফেরত দিয়েছেন?", "This only records it. It does not send money. Have you refunded the customer?") });
  const show = (s: string | null) => (user.canEdit ? s : maskText(s));
  const say: Record<string, string> = { placed: t("অর্ডার হয়েছে", "Placed"), paid: t("পেমেন্ট এসেছে", "Payment received"), paid_late: t("বাতিলের পরে পেমেন্ট এসেছে, ফেরত দিতে হবে", "Paid after cancellation, refund needed"), refunded: t("টাকা ফেরত হয়েছে", "Refunded"), trx_sent: t("ট্রানজেকশন আইডি এসেছে", "Transaction ID sent"), trx_rejected: t("পেমেন্ট মেলেনি", "Payment not found") };
  return <><h1 className="sign text-3xl">{o.number}</h1><p className="mb-6 text-soft">{day(o.createdAt, lang, true)}</p>
    {o.status === "cancelled" && o.payStatus === "paid" && <p className="mb-6 rounded-md border-l-4 border-danger bg-[#fbeceb] px-4 py-3 font-semibold text-danger">{t("অর্ডার বাতিল, কিন্তু টাকা এসেছে। কাস্টমারকে ফেরত দিন।", "This order is cancelled but was paid. Refund the customer.")}</p>}
    <p className="mb-5 text-xl font-semibold">{t(...orderStatusLabel[o.status])}; {t(...payMethodLabel[o.payMethod])}, {t(...payStatusLabel[o.payStatus])}</p>
    {manual && <div className={`mb-6 max-w-xl rounded-lg px-5 py-4 ${toCheck ? "border-[1.5px] border-brand bg-mist" : "border border-line"}`}><h2 className="text-lg font-bold">{toCheck ? t("পেমেন্ট মিলিয়ে দেখুন", "Check this payment") : t(...payMethodLabel[o.payMethod])}</h2>{o.trxId ? <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1"><dt>{t("আইডি", "Transaction ID")}</dt><dd className="font-semibold">{show(o.trxId)}</dd><dt>{t("যে নম্বর থেকে", "Sent from")}</dt><dd>{user.canEdit ? o.payer : maskPhone(o.payer ?? "")}</dd><dt>{t("টাকা", "Amount")}</dt><dd className="price">{money(o.total, lang)}</dd></dl> : <p>{t("কাস্টমার এখনও ট্রানজেকশন আইডি দেননি।", "The customer has not sent a transaction ID yet.")}</p>}</div>}
    {user.canEdit && moves.length > 0 && <OrderMoves id={o.id} trxId={o.trxId} moves={moves} lang={lang} />}
    <div className="mt-8 grid gap-10 xl:grid-cols-[1.6fr_1fr]"><section className="overflow-x-auto"><h2 className="text-xl font-bold">{t("পণ্য", "Items")}</h2><table className="tbl"><tbody>{items.map((i) => <tr key={i.id}><td><strong className="font-semibold">{i.name}</strong><br /><span className="text-soft">{[i.detail, i.sku].filter(Boolean).join(", ")}</span></td><td>{num(i.qty, lang)} × {money(i.price, lang)}</td><td className="price text-right">{money(i.price * i.qty, lang)}</td></tr>)}
      {([[t("ছাড়", "Discount") + (o.couponCode ? ` (${o.couponCode})` : ""), -o.discount], [t("ডেলিভারি", "Delivery"), o.shipping], [t("মোট", "Total"), o.total]] as [string, number][]).map(([a, b]) => <tr key={a}><td colSpan={2}>{a}</td><td className="price text-right">{money(b, lang)}</td></tr>)}</tbody></table></section>
      <section className="space-y-6"><div><h2 className="text-xl font-bold">{t("কাস্টমার", "Customer")}</h2><p className="break-words">{show(o.name)}<br />{user.canEdit ? <a className="link" href={`tel:${o.phone}`}>{o.phone}</a> : maskPhone(o.phone)}{o.email && <><br />{show(o.email)}</>}<br />{show(o.address)}, {o.district}</p>{o.note && <p className="mt-2 rounded bg-mist px-3 py-2">{show(o.note)}</p>}</div>
        <div><h2 className="text-xl font-bold">{t("ইতিহাস", "History")}</h2><ul>{events.map((e) => <li key={e.id}>{say[e.message] ?? (orderStatusLabel[e.message] ? t(...orderStatusLabel[e.message]) : e.message)}: <span className="text-soft">{day(e.createdAt, lang, true)}, {e.actor}</span></li>)}</ul></div></section></div></>;
}
