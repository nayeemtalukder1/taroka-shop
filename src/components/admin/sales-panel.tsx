"use client";
import { Area, AreaChart, ChartTooltip, Grid, XAxis } from "@bklit/ui";
import { useMemo, useState } from "react";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { RollingNumber } from "../rolling-number";

export type SalesDay = { key: string; label: string; total: number; orders: number };
const PERIODS = [7, 30, 90];
const localDate = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };

/** `days` is oldest first and twice the longest period, so every period has one to compare with. */
export function SalesPanel({ days, lang }: { days: SalesDay[]; lang: Lang }) {
  const t = translator(lang), [period, setPeriod] = useState(30);
  const now = useMemo(() => days.slice(-period), [days, period]);
  const sum = (list: SalesDay[]) => list.reduce((n, d) => n + d.total, 0);
  const total = sum(now), before = sum(days.slice(-period * 2, -period)), count = now.reduce((n, d) => n + d.orders, 0);
  const change = before ? Math.round(((total - before) / before) * 100) : null;
  const data = useMemo(() => now.map((d) => ({ date: localDate(d.key), total: d.total, orders: d.orders })), [now]);
  const labels = now.map((d) => d.label.replace(/,? [\d০-৯]{4}$/, ""));
  return <section className="rounded-xl border border-line p-5 lg:p-6">
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div><h2 className="font-semibold text-soft">{t(`বিক্রি, গত ${num(period, lang)} দিন`, `Sales, last ${period} days`)}</h2>
        <p className="price text-4xl lg:text-5xl"><RollingNumber value={money(total, lang)} /></p>
        <p className="mt-1">{t(`${num(count, lang)}টি অর্ডার`, `${count} ${count === 1 ? "order" : "orders"}`)}{change !== null && <>, <strong className={change < 0 ? "text-danger" : "text-pata"}>{change < 0 ? "▼" : "▲"} {num(Math.abs(change), lang)}%</strong> <span className="text-soft">{t(`আগের ${num(period, lang)} দিনের তুলনায়`, `against the ${period} days before`)}</span></>}</p></div>
      {/* The sliding pill follows KokonutUI's Metric Card (MIT). */}
      <div role="group" aria-label={t("সময়", "Period")} className="relative flex rounded-full bg-mist p-1">
        <span aria-hidden className="absolute inset-y-1 left-1 w-[4.5rem] rounded-full bg-ink transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ transform: `translateX(${PERIODS.indexOf(period) * 100}%)` }} />
        {PERIODS.map((p) => <button key={p} type="button" aria-pressed={p === period} onClick={() => setPeriod(p)} className={`relative min-h-9 w-[4.5rem] rounded-full font-semibold transition-colors ${p === period ? "text-white" : "hover:text-brand"}`}>{t(`${num(p, lang)} দিন`, `${p} days`)}</button>)}
      </div>
    </div>
    <div className="mt-5" aria-hidden><AreaChart key={period} data={data} aspectRatio="auto" style={{ height: 260 }} margin={{ top: 12, right: 26, bottom: 36, left: 26 }} animationDuration={900}>
      <Grid horizontal numTicksRows={4} />
      <Area dataKey="total" fill="var(--color-brand)" stroke="var(--color-brand)" fillOpacity={0.28} strokeWidth={2.5} />
      <XAxis numTicks={4} labels={labels} />
      <ChartTooltip dateLabels={labels} datePillAnimation="static" indicatorColor="var(--color-brand)" content={({ index }) => <div className="px-3 py-2"><p className="text-sm text-soft">{now[index]?.label}</p><p className="price text-lg">{money(now[index]?.total ?? 0, lang)}</p><p className="text-sm">{t(`${num(now[index]?.orders ?? 0, lang)}টি অর্ডার`, `${now[index]?.orders ?? 0} orders`)}</p></div>} />
    </AreaChart></div>
    <details className="mt-2"><summary>{t("তালিকা হিসেবে দেখুন", "Show as a table")}</summary><table className="tbl mt-2 max-w-md"><tbody>{now.filter((d) => d.orders).map((d) => <tr key={d.key}><td>{d.label}</td><td className="price text-right">{money(d.total, lang)}</td></tr>)}</tbody></table></details>
  </section>;
}
