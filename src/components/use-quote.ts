"use client";
import { useEffect, useState } from "react";
import { quote, type Quote } from "@/app/actions/shop";
import { cart, useCart } from "./cart-store";

/** Keeps the basket priced by the server and drops anything no longer sold. */
export function useQuote(coupon = "", district = "") {
  const lines = useCart();
  const [data, setData] = useState<Quote | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    quote(lines, coupon, district).then((q) => {
      if (!live) return;
      setData(q); setFailed(false);
      q.missing.forEach((id) => cart.set(id, 0));
    }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [lines, coupon, district]);
  return { lines, data, failed };
}
