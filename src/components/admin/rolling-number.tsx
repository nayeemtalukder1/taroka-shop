import { toLatinDigits } from "@/lib/i18n";

// Adapted from RollingNumber in KokonutUI's Metric Card (MIT, (c) 2025 kokonutUI, https://kokonutui.com).
// Changed to roll Bangla digits as well as Latin ones.
export function RollingNumber({ value }: { value: string }) {
  const chars = [...value];
  return <><span className="sr-only">{value}</span><span aria-hidden className="inline-flex">{chars.map((char, i) => {
    // Keyed from the right, so the units stay put when the length changes.
    const key = chars.length - i, digit = toLatinDigits(char);
    if (!/^\d$/.test(digit)) return <span key={`s${key}`}>{char}</span>;
    const wheel = digit === char ? "0123456789" : "০১২৩৪৫৬৭৮৯";
    return <span key={`d${key}`} className="relative inline-block h-[1.3em] overflow-hidden leading-[1.3]"><span className="invisible">{char}</span>
      <span className="absolute inset-x-0 top-0 flex flex-col text-center transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ transform: `translateY(-${Number(digit) * 10}%)` }}>{[...wheel].map((d) => <span key={d} className="block h-[1.3em]">{d}</span>)}</span></span>;
  })}</span></>;
}
