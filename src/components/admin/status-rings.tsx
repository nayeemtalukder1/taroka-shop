"use client";
import { Ring, RingChart } from "@bklit/ui";
import Link from "next/link";
import { useState } from "react";
import { num, orderStatusLabel, translator, type Lang } from "@/lib/i18n";
import { statusColor } from "./status-badge";

export function StatusRings({ counts, lang }: { counts: Record<string, number>; lang: Lang }) {
  const t = translator(lang), [on, setOn] = useState<number | null>(null);
  const keys = Object.keys(orderStatusLabel), all = keys.reduce((n, k) => n + (counts[k] ?? 0), 0);
  const data = keys.map((k) => ({ label: t(...orderStatusLabel[k]), value: counts[k] ?? 0, maxValue: Math.max(all, 1), color: statusColor[k] }));
  return <section className="rounded-xl border border-line p-5 lg:p-6"><h2 className="font-semibold text-soft">{t("অর্ডারের অবস্থা, গত ৩০ দিন", "Order status, last 30 days")}</h2>
    <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
      <div aria-hidden className="relative"><RingChart data={data} size={210} strokeWidth={9} ringGap={5} baseInnerRadius={38} hoveredIndex={on} onHoverChange={setOn}>
        {data.map((d, i) => <Ring key={keys[i]} index={i} color={d.color} />)}
      </RingChart><span className="price pointer-events-none absolute inset-0 grid place-items-center text-3xl">{num(on === null ? all : data[on].value, lang)}</span></div>
      <ul className="min-w-40 flex-1">{data.map((d, i) => <li key={keys[i]} onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(null)}><Link href={`/admin/orders?status=${keys[i]}`} className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 ${on === i ? "bg-mist" : ""}`}><span className="size-2.5 rounded-full" style={{ background: d.color }} /><span className="flex-1">{d.label}</span><span className="price">{num(d.value, lang)}</span></Link></li>)}</ul>
    </div></section>;
}
