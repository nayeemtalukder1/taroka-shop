import { desc } from "drizzle-orm";
import { db, orders } from "@/db";
import { getUser } from "@/lib/auth";
// A leading quote stops spreadsheets from running customer-typed text as a formula.
const cell = (v: unknown) => { const s = v instanceof Date ? v.toISOString() : String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
export async function GET() {
  if ((await getUser())?.role !== "admin") return new Response("Not allowed", { status: 403 });
  const list = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(10000);
  const cols = ["number", "createdAt", "name", "phone", "email", "address", "district", "status", "payMethod", "payStatus", "payer", "trxId", "subtotal", "discount", "shipping", "total", "couponCode"] as const;
  return new Response("\ufeff" + [cols.join(","), ...list.map((o) => cols.map((c) => cell(o[c])).join(","))].join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"', "Cache-Control": "no-store" } });
}
