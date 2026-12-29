"use server";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, users } from "@/db";
import { allow, clientIp, endSession, getUser, startSession } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { hashPassword, verifyPassword } from "@/lib/password";
import * as v from "@/lib/validate";
import type { FormState } from "./shop";

// Checked when no account matches, so response time does not reveal which emails exist.
const decoy = hashPassword("no such account");

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  const email = String(form.get("email") ?? "").trim().toLowerCase(), password = String(form.get("password") ?? "").slice(0, 200);
  if (!(await allow(`login:${await clientIp()}`, 30, 15)) || !(await allow(`login:${email.slice(0, 200)}`, 8, 15)))
    return { error: t("অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।", "Too many tries. Try again in 15 minutes.") };
  const [user] = await db.select().from(users).where(eq(users.email, email));
  const good = await verifyPassword(password, user?.passwordHash ?? (await decoy));
  // The admin page gives customers the same answer as a wrong password.
  const wrongDoor = form.get("area") === "admin" && user?.role !== "admin";
  if (!user || !good || wrongDoor) return { error: t("ইমেইল বা পাসওয়ার্ড মেলেনি।", "The email or password does not match.") };
  await startSession(user.id);
  redirect(v.safePath(form.get("next"), user.role === "customer" ? "/account" : "/admin"));
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  const name = String(form.get("name") ?? "").trim(), email = v.email.safeParse(String(form.get("email") ?? ""));
  const phone = v.phone.safeParse(String(form.get("phone") ?? "")), password = v.password.safeParse(form.get("password"));
  const fields = [name.length < 2 || name.length > 100 ? "name" : "", email.success ? "" : "email", phone.success ? "" : "phone", password.success ? "" : "password"].filter(Boolean);
  if (!email.success || !phone.success || !password.success || fields.length) return { error: t("চিহ্নিত ঘরগুলো ঠিক করুন।", "Fix the marked fields."), fields };
  if (!(await allow(`register:${await clientIp()}`, 10, 60))) return { error: t("এক ঘণ্টা পরে আবার চেষ্টা করুন।", "Try again in an hour.") };
  const [user] = await db.insert(users).values({ name, email: email.data, phone: phone.data, passwordHash: await hashPassword(password.data) }).onConflictDoNothing().returning();
  if (!user) return { error: t("এই ইমেইলে আগেই একটি অ্যাকাউন্ট আছে। লগইন করুন।", "An account with this email exists. Log in instead."), fields: ["email"] };
  await startSession(user.id);
  redirect(v.safePath(form.get("next"), "/account"));
}

export async function logout(form: FormData) {
  await endSession();
  redirect(form.get("area") === "admin" ? "/admin/login" : "/");
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  const user = await getUser();
  if (!user) redirect("/login");
  if (user.role === "viewer") return { error: t("ডেমো অ্যাকাউন্ট বদলানো যায় না।", "The demo account cannot be changed.") };
  const name = String(form.get("name") ?? "").trim(), phone = v.phone.safeParse(String(form.get("phone") ?? ""));
  if (name.length < 2 || name.length > 100 || !phone.success) return { error: t("নাম ও সঠিক মোবাইল নম্বর দিন।", "Enter a name and a valid mobile number.") };
  await db.update(users).set({ name, phone: phone.data }).where(eq(users.id, user.id));
  return { ok: t("সেভ হয়েছে", "Saved") };
}

/** Opens the admin panel read-only, with customer details masked. */
export async function demoLogin() {
  if (process.env.DEMO_ADMIN !== "1") redirect("/admin/login");
  const email = "viewer@demo.invalid";
  // "!" is not a valid hash, so nobody can log in to this account with a password.
  await db.insert(users).values({ name: "Demo viewer", email, passwordHash: "!", role: "viewer" }).onConflictDoNothing();
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (user?.role !== "viewer") redirect("/admin/login");
  await startSession(user.id);
  redirect("/admin");
}
