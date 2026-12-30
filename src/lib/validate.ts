import { z } from "zod";
import { districts } from "./districts";
import { toLatinDigits } from "./i18n";

export const phone = z.string().transform((s) => toLatinDigits(s).replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, "")).pipe(z.string().regex(/^01[3-9]\d{8}$/));
export const email = z.string().trim().toLowerCase().max(200).pipe(z.email());
export const password = z.string().min(8).max(200);
export const lines = z.array(z.object({ variantId: z.number().int().positive(), qty: z.number().int().min(1).max(10) })).max(40);
export const checkout = z.object({
  name: z.string().trim().min(2).max(100), phone,
  email: z.union([z.literal(""), email]),
  address: z.string().trim().min(5).max(400),
  district: z.string().refine((d) => districts.some(([en]) => en === d)),
  note: z.string().trim().max(500),
  payMethod: z.enum(["cod", "sslcommerz", "bkash", "nagad"]),
  coupon: z.string().trim().max(40),
});
export const trx = z.object({ payer: phone, trxId: z.string().transform((s) => toLatinDigits(s).replace(/\s/g, "").toUpperCase()).pipe(z.string().regex(/^[A-Z0-9]{8,12}$/)) });
/** Only paths on this site, so a crafted login link cannot send people elsewhere. */
export const safePath = (v: unknown, fallback: string) =>
  typeof v === "string" && /^\/(?![/\\])[\w\-/?=&%.]*$/.test(v) ? v : fallback;
