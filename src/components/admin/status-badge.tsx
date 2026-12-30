import { orderStatusLabel, translator, type Lang } from "@/lib/i18n";
export const statusColor: Record<string, string> = { pending: "#d99a00", confirmed: "#3b4d8f", shipped: "#7a4bb0", delivered: "#1f7a4d", cancelled: "#b3261e" };
export function StatusBadge({ status, lang }: { status: string; lang: Lang }) {
  const color = statusColor[status];
  return <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-semibold" style={{ background: `color-mix(in oklab, ${color} 13%, white)` }}><span className="size-2 rounded-full" style={{ background: color }} />{translator(lang)(...orderStatusLabel[status])}</span>;
}
