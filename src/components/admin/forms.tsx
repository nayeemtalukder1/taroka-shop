"use client";
import { useActionState, useState } from "react";
import * as a from "@/app/actions/admin";
import type { FormState } from "@/app/actions/shop";
import { translator, type Lang } from "@/lib/i18n";
import type { ShopSettings } from "@/lib/settings-shape";
import { artNames } from "../device-art";
import { Field, Notice, Submit } from "../form-bits";
import { UploadButton } from "./upload";

type Act = (s: FormState, f: FormData) => Promise<FormState>;
type P = { lang: Lang; canEdit: boolean };
function Shell({ action, remove, id, lang, canEdit, children }: P & { action: Act; remove?: Act; id?: number; children: React.ReactNode }) {
  const t = translator(lang);
  const [state, run] = useActionState(action, null), [gone, drop] = useActionState(remove ?? action, null);
  return <div><form action={run}><fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{id && <input type="hidden" name="id" value={id} />}{children}
      <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-4">{canEdit && <Submit className="btn-small">{id ? t("সেভ করুন", "Save") : t("যোগ করুন", "Add")}</Submit>}<Notice state={state ?? gone} /></div></fieldset></form>
    {id && remove && canEdit && <form action={drop} className="mt-2" onSubmit={(e) => { if (!confirm(t("মুছে ফেলবেন?", "Delete this?"))) e.preventDefault(); }}><input type="hidden" name="id" value={id} /><button className="link text-danger">{t("মুছুন", "Delete")}</button></form>}</div>;
}
const Art = ({ value, label }: { value?: string; label: string }) => <label className="block"><span className="label">{label}</span><select name="art" className="field" defaultValue={value}>{artNames.map((n) => <option key={n}>{n}</option>)}</select></label>;

export function CategoryForm({ c, ...p }: P & { c?: { id: number; slug: string; nameEn: string; nameBn: string; art: string; sort: number } }) {
  const t = translator(p.lang);
  return <Shell {...p} id={c?.id} action={a.saveCategory} remove={a.deleteCategory}><Field name="nameBn" label={t("বাংলা নাম", "Bangla name")} defaultValue={c?.nameBn} required /><Field name="nameEn" label={t("ইংরেজি নাম", "English name")} defaultValue={c?.nameEn} required /><Field name="slug" label={t("লিংক", "Link")} defaultValue={c?.slug} required /><Art value={c?.art} label={t("আইকন", "Icon")} /><Field name="sort" label={t("ক্রম", "Order")} defaultValue={c?.sort ?? 0} inputMode="numeric" /></Shell>;
}
export function CouponForm({ c, ...p }: P & { c?: { id: number; code: string; type: string; value: number; minOrder: number; maxDiscount: number | null; usageLimit: number | null; expires: string; active: boolean } }) {
  const t = translator(p.lang);
  return <Shell {...p} id={c?.id} action={a.saveCoupon} remove={a.deleteCoupon}><Field name="code" label={t("কোড", "Code")} defaultValue={c?.code} required />
    <label className="block"><span className="label">{t("ধরন", "Type")}</span><select name="type" className="field" defaultValue={c?.type}><option value="percent">{t("শতাংশ", "Percent")}</option><option value="fixed">{t("নির্দিষ্ট টাকা", "Fixed amount")}</option></select></label>
    <Field name="value" label={t("ছাড়ের পরিমাণ", "Discount")} defaultValue={c?.value} inputMode="numeric" required /><Field name="minOrder" label={t("সর্বনিম্ন অর্ডার", "Minimum order")} defaultValue={c?.minOrder} inputMode="numeric" /><Field name="maxDiscount" label={t("সর্বোচ্চ ছাড়", "Largest discount")} defaultValue={c?.maxDiscount ?? ""} inputMode="numeric" /><Field name="usageLimit" label={t("মোট কতবার চলবে", "Total uses allowed")} defaultValue={c?.usageLimit ?? ""} inputMode="numeric" /><Field name="expires" type="date" label={t("শেষ তারিখ", "Last day")} defaultValue={c?.expires} />
    <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={c?.active ?? true} className="size-5 accent-brand" />{t("চালু", "Active")}</label></Shell>;
}
export function BannerForm({ b, ...p }: P & { b?: { id: number; titleEn: string; titleBn: string; textEn: string; textBn: string; href: string; image: string | null; art: string; sort: number; active: boolean } }) {
  const t = translator(p.lang), [image, setImage] = useState(b?.image ?? "");
  return <Shell {...p} id={b?.id} action={a.saveBanner} remove={a.deleteBanner}><Field name="titleBn" label={t("বাংলা শিরোনাম", "Bangla headline")} defaultValue={b?.titleBn} required /><Field name="titleEn" label={t("ইংরেজি শিরোনাম", "English headline")} defaultValue={b?.titleEn} required /><Field name="textBn" label={t("বাংলা লেখা", "Bangla text")} defaultValue={b?.textBn} /><Field name="textEn" label={t("ইংরেজি লেখা", "English text")} defaultValue={b?.textEn} /><Field name="href" label={t("চাপলে যাবে", "Links to")} defaultValue={b?.href ?? "/products"} required /><Art value={b?.art} label={t("আঁকা ছবি", "Drawing")} /><Field name="sort" label={t("ক্রম (প্রথমটি সবচেয়ে বড়)", "Order (the first is largest)")} defaultValue={b?.sort ?? 0} inputMode="numeric" />
    <div><span className="label">{t("ছবি (ঐচ্ছিক)", "Photo (optional)")}</span><input type="hidden" name="image" value={image} />{image ? <button type="button" className="link" onClick={() => setImage("")}>{t("ছবি সরান", "Remove photo")}</button> : <UploadButton disabled={!p.canEdit} label={t("ছবি দিন", "Add photo")} busyLabel={t("আপলোড হচ্ছে…", "Uploading…")} failLabel={t("আপলোড হয়নি।", "Upload failed.")} onDone={([u]) => setImage(u)} />}</div>
    <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} className="size-5 accent-brand" />{t("চালু", "Active")}</label></Shell>;
}
export function SettingsForm({ s, ...p }: P & { s: ShopSettings }) {
  const t = translator(p.lang), [state, run] = useActionState(a.saveSettings, null);
  const f = (name: keyof ShopSettings, label: string, hint?: string) => <Field name={name} label={label} hint={hint} defaultValue={s[name] as string} />;
  return <form action={run}><fieldset disabled={!p.canEdit} className="grid gap-4 sm:grid-cols-2">{f("nameBn", t("দোকানের নাম (বাংলা)", "Shop name (Bangla)"))}{f("nameEn", t("দোকানের নাম (ইংরেজি)", "Shop name (English)"))}{f("phone", t("ফোন", "Phone"))}{f("whatsapp", "WhatsApp", t("দেশের কোডসহ, যেমন +880…", "With country code, such as +880…"))}{f("email", t("ইমেইল", "Email"))}<span className="hidden sm:block" />{f("addressBn", t("ঠিকানা (বাংলা)", "Address (Bangla)"))}{f("addressEn", t("ঠিকানা (ইংরেজি)", "Address (English)"))}{f("shipDhaka", t("ঢাকায় ডেলিভারি (৳)", "Delivery in Dhaka (৳)"))}{f("shipOutside", t("ঢাকার বাইরে (৳)", "Delivery elsewhere (৳)"))}{f("freeShippingOver", t("কত টাকার উপরে ডেলিভারি ফ্রি", "Free delivery from (৳)"), t("০ দিলে ফ্রি ডেলিভারি বন্ধ", "0 turns free delivery off"))}
    <fieldset className="grid gap-4 rounded-lg border border-line p-5 sm:col-span-2 sm:grid-cols-2"><legend className="px-2 text-lg font-bold">{t("বিকাশ ও নগদ (Send Money)", "bKash and Nagad (Send Money)")}</legend>
      <label className="block sm:col-span-2"><span className="label">{t("অবস্থা", "Mode")}</span><select key={s.manualPay} name="manualPay" className="field" defaultValue={s.manualPay}><option value="demo">{t("ডেমো: নমুনা নম্বর, আসল টাকা নয়", "Demo: sample number, no real money")}</option><option value="on">{t("চালু: নিচের নম্বরে আসল টাকা আসবে", "On: real money to the numbers below")}</option><option value="off">{t("বন্ধ", "Off")}</option></select></label>
      {f("bkash", t("বিকাশ নম্বর", "bKash number"), t("ফাঁকা রাখলে বিকাশ দেখাবে না", "Leave empty to hide bKash"))}{f("nagad", t("নগদ নম্বর", "Nagad number"), t("ফাঁকা রাখলে নগদ দেখাবে না", "Leave empty to hide Nagad"))}</fieldset>
    <Field name="emi" label={t("কিস্তি (মাস:চার্জ %)", "Instalments (months:fee %)")} hint="3:0, 6:0, 12:6" defaultValue={s.emi.map((e) => `${e.months}:${e.feePercent}`).join(", ")} /><div className="space-y-3 sm:col-span-2"><Notice state={state} />{p.canEdit && <Submit>{t("সেভ করুন", "Save")}</Submit>}</div></fieldset></form>;
}
export function PasswordForm({ lang }: { lang: Lang }) {
  const t = translator(lang), [state, run] = useActionState(a.changePassword, null);
  return <form action={run} className="max-w-sm space-y-4"><Field name="current" type="password" autoComplete="current-password" label={t("এখনকার পাসওয়ার্ড", "Current password")} required /><Field name="next" type="password" autoComplete="new-password" minLength={10} label={t("নতুন পাসওয়ার্ড", "New password")} hint={t("বদলালে সব ডিভাইস থেকে লগআউট হবে", "Changing it logs you out everywhere")} required /><Notice state={state} /><Submit>{t("পাসওয়ার্ড বদলান", "Change password")}</Submit></form>;
}
export function OrderMoves({ id, trxId, moves, lang }: { id: number; trxId: string | null; moves: { to: string; label: string; ask?: string; danger?: boolean }[]; lang: Lang }) {
  const [state, run] = useActionState(a.moveOrder, null);
  return <div className="space-y-3" lang={lang}><div className="flex flex-wrap gap-3">{moves.map((m) => <form key={m.to} action={run} onSubmit={(e) => { if (m.ask && !confirm(m.ask)) e.preventDefault(); }}><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={m.to} /><input type="hidden" name="trxId" value={trxId ?? ""} /><Submit className={m.danger ? "btn-quiet" : ""}>{m.label}</Submit></form>)}</div><Notice state={state} /></div>;
}
