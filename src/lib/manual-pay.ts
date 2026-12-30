import type { ShopSettings } from "./settings-shape";

export const manualMethods = ["bkash", "nagad"] as const;
export type ManualMethod = (typeof manualMethods)[number];
export const isManual = (m: string): m is ManualMethod => (manualMethods as readonly string[]).includes(m);
/** The number customers send money to, or null when the method is off. In demo mode it is a sample, so nobody can send real money. */
export const payNumber = (m: ManualMethod, s: ShopSettings) =>
  s.manualPay === "demo" ? "01XXXXXXXXX" : (s.manualPay === "on" && s[m]) || null;
export const offeredMethods = (s: ShopSettings) => manualMethods.filter((m) => payNumber(m, s));
/** Hours an order waits for its transaction ID before its stock is released. */
export const PAY_WITHIN = 24;
