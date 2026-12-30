"use client";
import { Check, Copy } from "lucide-react";
import { useActionState, useState } from "react";
import { sendTrx } from "@/app/actions/shop";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { PAY_WITHIN } from "@/lib/manual-pay";
import { Field, Notice, Submit } from "./form-bits";

type P = { lang: Lang; number: string; name: string; to: string; total: number; demo: boolean; sent: string | null; rejected: boolean };
/** Steps for paying by Send Money, and the form for the transaction ID. */
export function ManualPay({ lang, number, name, to, total, demo, sent, rejected }: P) {
  const t = translator(lang), [state, run] = useActionState(sendTrx, null);
  const [payer, setPayer] = useState(""), [trxId, setTrx] = useState(""), [copied, setCopied] = useState(false), [edit, setEdit] = useState(false);
  if (sent && !rejected && !edit) return <section className="mt-7 rounded-xl border border-line bg-mist p-6"><h2 className="text-xl font-bold">{t("পেমেন্ট মিলিয়ে দেখা হচ্ছে", "We are checking your payment")}</h2><p className="mt-1">{t(`ট্রানজেকশন আইডি ${sent} পেয়েছি। টাকা মিলে গেলে অর্ডার নিশ্চিত হবে।`, `We have transaction ID ${sent}. Your order is confirmed once the money is matched.`)}</p><button type="button" className="link mt-2" onClick={() => setEdit(true)}>{t("আইডি ভুল হয়েছে, বদলাব", "The ID is wrong, change it")}</button></section>;
  const copy = async () => { try { await navigator.clipboard.writeText(to); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* the number is on screen to type */ } };
  const step = "grid size-7 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white";
  return <section className="mt-7 rounded-xl border-[1.5px] border-brand p-5 sm:p-7">
    <h2 className="sign text-2xl">{t(`${name}-এ ${money(total, lang)} পাঠান`, `Send ${money(total, lang)} by ${name}`)}</h2>
    {rejected && <p role="alert" className="mt-3 rounded-md border-l-4 border-danger bg-[#fbeceb] px-4 py-3 font-semibold text-danger">{t("আগের আইডির টাকা খুঁজে পাইনি। আইডি মিলিয়ে আবার দিন।", "We could not find the payment for the last ID. Check it and send it again.")}</p>}
    {demo && <p className="mt-3 rounded-md bg-mist px-4 py-3 font-semibold">{t("এটি ডেমো দোকান, আসল টাকা পাঠাবেন না। নমুনা আইডি দিয়ে দেখুন।", "This is a demo shop. Do not send real money; try it with a sample ID.")}</p>}
    <ol className="mt-5 space-y-4">
      <li className="flex gap-3"><span className={step}>{num(1, lang)}</span><div>{t(`${name} অ্যাপে Send Money বেছে এই নম্বরে পাঠান:`, `In the ${name} app, choose Send Money and send to:`)}<div className="mt-1 flex flex-wrap items-center gap-3"><strong className="text-xl tracking-wide">{to}</strong>{!demo && <button type="button" onClick={copy} className="btn btn-quiet btn-small inline-flex items-center gap-1.5">{copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}<span aria-live="polite">{copied ? t("কপি হয়েছে", "Copied") : t("কপি", "Copy")}</span></button>}</div></div></li>
      <li className="flex gap-3"><span className={step}>{num(2, lang)}</span><div>{t("টাকার পরিমাণ ", "Amount ")}<strong className="price">{money(total, lang)}</strong>{t(", রেফারেন্স ", ", reference ")}<strong>{number}</strong></div></li>
      <li className="flex gap-3"><span className={step}>{num(3, lang)}</span><div className="grow">{t("মেসেজে আসা ট্রানজেকশন আইডি (TrxID) এখানে লিখুন:", "Enter the transaction ID (TrxID) from the message you receive:")}
        <form action={run} className="mt-3 grid gap-4 sm:grid-cols-2"><input type="hidden" name="number" value={number} />
          <Field label={t("যে নম্বর থেকে পাঠিয়েছেন", "Number you sent from")} name="payer" type="tel" autoComplete="tel" required value={payer} onChange={(e) => setPayer(e.target.value)} state={state} />
          <Field label={t("ট্রানজেকশন আইডি", "Transaction ID")} name="trxId" autoComplete="off" autoCapitalize="characters" required maxLength={20} value={trxId} onChange={(e) => setTrx(e.target.value.toUpperCase())} state={state} />
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><Submit>{t("আইডি জমা দিন", "Send the ID")}</Submit>{demo && <button type="button" className="link" onClick={() => { setPayer("01700000000"); setTrx("DEMO" + Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("")); }}>{t("নমুনা আইডি বসান", "Fill in a sample ID")}</button>}<Notice state={state} /></div>
        </form></div></li>
    </ol>
    <p className="mt-5 text-sm text-soft">{t(`${num(PAY_WITHIN, lang)} ঘণ্টার মধ্যে আইডি না দিলে অর্ডারটি বাতিল হতে পারে। PIN বা OTP কাউকে দেবেন না, আমরা কখনো চাই না।`, `The order may be cancelled if no ID arrives within ${PAY_WITHIN} hours. Never share your PIN or OTP; we never ask for them.`)}</p>
  </section>;
}
