"use client";
import { useSyncExternalStore } from "react";

export type Line = { variantId: number; qty: number };
const KEY = "cart-v1", none: Line[] = [];
let cached: Line[] = none, raw: string | null = null;
const listeners = new Set<() => void>();

function read(): Line[] {
  let now: string | null = null;
  try { now = localStorage.getItem(KEY); } catch { return cached; }
  if (now !== raw) {
    raw = now;
    try {
      const v = JSON.parse(now ?? "[]");
      cached = Array.isArray(v) ? v.filter((l) => Number.isInteger(l?.variantId) && Number.isInteger(l?.qty) && l.qty > 0) : none;
    } catch { cached = none; }
  }
  return cached;
}
function write(lines: Line[]) {
  cached = lines; raw = JSON.stringify(lines);
  try { localStorage.setItem(KEY, raw); } catch { /* private mode: the cart lasts for this visit */ }
  listeners.forEach((f) => f());
}
function subscribe(f: () => void) {
  listeners.add(f); window.addEventListener("storage", f);
  return () => { listeners.delete(f); window.removeEventListener("storage", f); };
}
export const useCart = () => useSyncExternalStore(subscribe, read, () => none);
export const cart = {
  add(variantId: number, qty = 1) {
    const lines = read(), hit = lines.find((l) => l.variantId === variantId);
    write(hit ? lines.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + qty, 10) } : l)) : [...lines, { variantId, qty }]);
  },
  set(variantId: number, qty: number) {
    write(qty < 1 ? read().filter((l) => l.variantId !== variantId) : read().map((l) => (l.variantId === variantId ? { ...l, qty: Math.min(qty, 10) } : l)));
  },
  clear() { write([]); },
};
