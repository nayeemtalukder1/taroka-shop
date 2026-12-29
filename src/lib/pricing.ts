import type { ShopSettings } from "./settings-shape";

export type CouponRule = {
  type: "percent" | "fixed"; value: number; minOrder: number; maxDiscount: number | null;
  usageLimit: number | null; used: number; expiresAt: Date | null; active: boolean;
};
export type CouponProblem = "invalid" | "expired" | "used_up" | "min_order";

export function couponDiscount(c: CouponRule | undefined, subtotal: number, now = new Date()): { discount: number } | { problem: CouponProblem } {
  if (!c || !c.active) return { problem: "invalid" };
  if (c.expiresAt && c.expiresAt < now) return { problem: "expired" };
  if (c.usageLimit !== null && c.used >= c.usageLimit) return { problem: "used_up" };
  if (subtotal < c.minOrder) return { problem: "min_order" };
  const raw = c.type === "percent" ? Math.floor((subtotal * c.value) / 100) : c.value;
  return { discount: Math.min(raw, c.maxDiscount ?? raw, subtotal) };
}

export function shippingFee(district: string, afterDiscount: number, s: ShopSettings) {
  if (s.freeShippingOver > 0 && afterDiscount >= s.freeShippingOver) return 0;
  return district === "Dhaka" ? s.shipDhaka : s.shipOutside;
}

export const emiMonthly = (price: number, months: number, feePercent: number) =>
  Math.ceil((price * (1 + feePercent / 100)) / months);
