"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, register, saveProfile } from "@/app/actions/account";
import { trackOrder } from "@/app/actions/shop";
import { translator, type Lang } from "@/lib/i18n";
import { Field, Notice, Submit } from "./form-bits";

export function LoginForm({ lang, next }: { lang: Lang; next: string }) {
  const t = translator(lang), [state, action] = useActionState(login, null);
  return <form action={action} className="space-y-4"><input type="hidden" name="next" value={next} />
    <Field label={t("ইমেইল", "Email")} name="email" type="email" autoComplete="email" required />
    <Field label={t("পাসওয়ার্ড", "Password")} name="password" type="password" autoComplete="current-password" required />
    <Notice state={state} /><Submit className="w-full">{t("লগইন করুন", "Log in")}</Submit>
    <p>{t("অ্যাকাউন্ট নেই?", "No account?")} <Link className="link" href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{t("অ্যাকাউন্ট খুলুন", "Create one")}</Link></p></form>;
}
export function AdminLoginForm({ lang }: { lang: Lang }) {
  const t = translator(lang), [state, action] = useActionState(login, null);
  return <form action={action} className="space-y-4"><input type="hidden" name="area" value="admin" />
    <Field label={t("ইমেইল", "Email")} name="email" type="email" autoComplete="email" required />
    <Field label={t("পাসওয়ার্ড", "Password")} name="password" type="password" autoComplete="current-password" required />
    <Notice state={state} /><Submit className="w-full">{t("লগইন করুন", "Log in")}</Submit></form>;
}
export function RegisterForm({ lang, next }: { lang: Lang; next: string }) {
  const t = translator(lang), [state, action] = useActionState(register, null);
  return <form action={action} className="space-y-4"><input type="hidden" name="next" value={next} />
    <Field label={t("নাম", "Name")} name="name" autoComplete="name" required state={state} />
    <Field label={t("ইমেইল", "Email")} name="email" type="email" autoComplete="email" required state={state} />
    <Field label={t("মোবাইল নম্বর", "Mobile number")} name="phone" type="tel" autoComplete="tel" required state={state} />
    <Field label={t("পাসওয়ার্ড", "Password")} name="password" type="password" autoComplete="new-password" minLength={8} required hint={t("অন্তত ৮ অক্ষর", "At least 8 characters")} state={state} />
    <Notice state={state} /><Submit className="w-full">{t("অ্যাকাউন্ট খুলুন", "Create account")}</Submit></form>;
}
export function ProfileForm({ lang, name, phone }: { lang: Lang; name: string; phone: string }) {
  const t = translator(lang), [state, action] = useActionState(saveProfile, null);
  return <form action={action} className="space-y-4"><Field label={t("নাম", "Name")} name="name" defaultValue={name} required /><Field label={t("মোবাইল নম্বর", "Mobile number")} name="phone" type="tel" defaultValue={phone} required /><Notice state={state} /><Submit>{t("সেভ করুন", "Save")}</Submit></form>;
}
export function TrackForm({ lang }: { lang: Lang }) {
  const t = translator(lang), [state, action] = useActionState(trackOrder, null);
  return <form action={action} className="space-y-4"><Field label={t("অর্ডার নম্বর", "Order number")} name="number" placeholder="TR261229-XXXXX" required /><Field label={t("অর্ডারের মোবাইল নম্বর", "Mobile number on the order")} name="phone" type="tel" required /><Notice state={state} /><Submit className="w-full">{t("অর্ডার খুঁজুন", "Find order")}</Submit></form>;
}
