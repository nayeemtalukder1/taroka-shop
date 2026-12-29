"use client";
import { useState } from "react";
import { money, translator, type Lang } from "@/lib/i18n";

export function SalesChart({ data, lang }: { data: { label: string; total: number; orders: number }[]; lang: Lang }) {
  const t = translator(lang), [on, setOn] = useState<number | null>(null);
  const top = Math.max(...data.map((d) => d.total), 1);
  const step = [1, 2, 5, 10].map((m) => m * 10 ** Math.floor(Math.log10(top))).find((x) => x >= top / 2)!, max = Math.ceil(top / step) * step;
  const now = on === null ? null : data[on];
  return <figure>
    <figcaption className="mb-2 min-h-7" aria-live="polite">{now ? <><strong className="font-semibold">{now.label}</strong>: <span className="price">{money(now.total, lang)}</span></> : <span className="text-soft">{t("কোনো দিনের উপর কার্সর রাখুন", "Point at a day to see its total")}</span>}</figcaption>
    <div className="relative ml-20 h-52" onMouseLeave={() => setOn(null)}>
      {Array.from({ length: max / step + 1 }, (_, i) => i * step).map((v) => <div key={v} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(v / max) * 100}%` }}><span className="price absolute -left-20 w-[4.5rem] -translate-y-1/2 text-right text-sm font-normal text-soft">{money(v, lang)}</span></div>)}
      <div className="absolute inset-0 flex" role="img" aria-label={t("গত ৩০ দিনের দৈনিক বিক্রি। সংখ্যাগুলো নিচের তালিকায়।", "Daily sales for the last 30 days. Figures are in the table below.")}>{data.map((d, i) => <div key={i} className="flex h-full flex-1 items-end px-px" onMouseEnter={() => setOn(i)} onClick={() => setOn(i)}><div className={`mx-auto w-full max-w-6 rounded-t ${on === i ? "bg-ranidark" : "bg-rani"}`} style={{ height: `${(d.total / max) * 100}%` }} /></div>)}</div>
    </div>
    <div className="ml-20 mt-2 flex justify-between text-sm text-soft"><span>{data[0].label}</span><span>{data[data.length - 1].label}</span></div>
    <details className="mt-3"><summary>{t("তালিকা হিসেবে দেখুন", "Show as a table")}</summary><table className="tbl mt-2 max-w-md"><tbody>{data.filter((d) => d.orders).map((d) => <tr key={d.label}><td>{d.label}</td><td className="price text-right">{money(d.total, lang)}</td></tr>)}</tbody></table></details>
  </figure>;
}
