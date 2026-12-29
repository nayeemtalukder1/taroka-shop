import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { siteUrl } from "./site";
import { db, rateLimits, sessions, users } from "@/db";

const COOKIE = "session";
const LIFETIME = 30 * 24 * 3600 * 1000;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");
export const cookieOptions = {
  httpOnly: true, sameSite: "lax" as const, path: "/",
  secure: siteUrl().startsWith("https://"),
};

export const getUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone, role: users.role })
    .from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date())));
  return row ?? null;
});

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + LIFETIME);
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ tokenHash: hash(token), userId, expiresAt });
  (await cookies()).set(COOKIE, token, { ...cookieOptions, expires: expiresAt });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.tokenHash, hash(token)));
  jar.delete(COOKIE);
}

/** For admin pages: admins and read-only demo viewers. */
export async function requirePanel() {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role === "customer") redirect("/account");
  return { ...user, canEdit: user.role === "admin" };
}

/** For every admin mutation. Never rely on the page having hidden the button. */
export async function requireAdmin() {
  const user = await getUser();
  if (user?.role !== "admin") throw new Error("Not allowed");
  return user;
}

export async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

/** Returns false once `limit` calls were made for this key inside the window. */
export async function allow(key: string, limit: number, minutes: number) {
  const resetAt = new Date(Date.now() + minutes * 60_000);
  const [row] = await db.insert(rateLimits).values({ key, count: 1, resetAt }).onConflictDoUpdate({
    target: rateLimits.key,
    set: {
      count: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.count} + 1 end`,
      resetAt: sql`case when ${rateLimits.resetAt} < now() then excluded.reset_at else ${rateLimits.resetAt} end`,
    },
  }).returning({ count: rateLimits.count });
  return row.count <= limit;
}
