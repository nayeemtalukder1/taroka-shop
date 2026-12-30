"use client";
import { ArrowRight, Search } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ask, type Answer } from "@/app/actions/ask";
import { stageColor } from "@/lib/demo-photos";
import { money, num, translator, type Lang } from "@/lib/i18n";
import { Floating } from "./floating";

const examples = { bn: ["৩০ হাজারের মধ্যে ফোন", "ক্লাসের জন্য ল্যাপটপ", "অফারে হেডফোন", "ব্যবহৃত ল্যাপটপ"], en: ["a phone under 30k", "laptop for classes", "headphones on offer", "used laptop"] };

/** Shoppers say what they want in one line. It reads the kind, the budget and the condition, and shows matches while they type. */
export function AskBox({ lang, focus, onLeave }: { lang: Lang; focus?: boolean; onLeave?: () => void }) {
  const t = translator(lang), router = useRouter(), list = examples[lang];
  const [text, setText] = useState(""), [answer, setAnswer] = useState<Answer | null>(null), [hint, setHint] = useState(list[0]), [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null), latest = useRef("");
  useEffect(() => { if (focus) input.current?.focus(); }, [focus]);
  // The empty box types out examples by itself.
  useEffect(() => {
    if (text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let which = 0, shown = list[0].length, back = true, timer = 0;
    const step = () => {
      const whole = list[which]; let wait = back ? 28 : 75;
      if (back) { shown--; if (shown <= 0) { back = false; which = (which + 1) % list.length; wait = 250; } }
      else { shown++; if (shown >= whole.length) { back = true; wait = 2200; } }
      setHint(list[back || shown > 0 ? which : which].slice(0, Math.max(shown, 0)));
      timer = window.setTimeout(step, wait);
    };
    timer = window.setTimeout(step, 2200);
    return () => clearTimeout(timer);
  }, [text, list]);
  useEffect(() => {
    latest.current = text.trim();
    if (latest.current.length < 2) return;
    const timer = window.setTimeout(async () => {
      const mine = text.trim();
      try { const a = await ask(mine); if (latest.current === mine) { setAnswer(a); setFailed(false); } } catch { if (latest.current === mine) setFailed(true); }
    }, 280);
    return () => clearTimeout(timer);
  }, [text]);
  const live = text.trim().length >= 2 ? answer : null;
  const leave = (href: string) => { onLeave?.(); router.push(href); };
  return <MotionConfig reducedMotion="user"><div>
    <form role="search" action="/products" onSubmit={async (e) => { e.preventDefault(); const mine = text.trim(); if (!mine) { input.current?.focus(); return; } const a = answer?.text === mine ? answer : await ask(mine).catch(() => null); leave(a?.href ?? `/products?q=${encodeURIComponent(mine)}`); }}
      className="flex items-center gap-3 border-b-[3px] border-ink pb-2 transition-colors focus-within:border-brand sm:gap-5">
      <Search aria-hidden className="size-7 shrink-0 text-brand sm:size-11" />
      <input ref={input} name="q" value={text} onChange={(e) => setText(e.target.value)} maxLength={120} autoComplete="off" enterKeyHint="search" aria-label={t("কী খুঁজছেন লিখুন", "Say what you are looking for")} placeholder={hint} className="sign min-w-0 flex-1 bg-transparent py-2 text-[1.6rem] leading-tight focus-visible:!outline-none placeholder:text-[#8a97ab] sm:text-5xl" />
      <button className="btn size-12 shrink-0 !px-0 sm:size-16" aria-label={t("খুঁজুন", "Search")}><ArrowRight aria-hidden className="size-6 sm:size-8" /></button>
    </form>
    <div aria-live="polite" className="min-h-14 pt-4">
      {failed ? <p>{t("এখন খোঁজা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।", "Search is not working right now. Try again shortly.")}</p>
        : live ? <p className="flex flex-wrap items-center gap-2">{live.got.map((g) => <span key={g} className="pop rounded-full bg-mist px-4 py-1 font-semibold">{g}</span>)}{live.total ? <Link href={live.href} onClick={onLeave} className="link font-semibold">{t(`${num(live.total, lang)}টি পণ্য দেখুন`, `See ${live.total} ${live.total === 1 ? "product" : "products"}`)}</Link> : <span>{t("এমন কিছু পাইনি। অন্যভাবে লিখে দেখুন।", "Nothing matches. Try saying it another way.")}</span>}</p>
        : <p className="flex flex-wrap gap-2">{list.map((x) => <button key={x} type="button" onClick={() => { setText(x); input.current?.focus(); }} className="rounded-full border-[1.5px] border-line px-4 py-1.5 font-medium transition hover:border-brand hover:text-brand">{x}</button>)}</p>}
    </div>
    <AnimatePresence>{live && live.items.length > 0 && <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="grid grid-cols-2 gap-3 overflow-hidden lg:grid-cols-4 lg:gap-4">
      {live.items.map((p) => <motion.li key={p.id} layout><Link href={`/products/${p.slug}`} onClick={onLeave} style={{ "--c": stageColor(p.slug, p.color) } as React.CSSProperties} className="tile group mt-3 flex items-center gap-3 rounded-2xl p-3"><span className="size-16 shrink-0 sm:size-20"><Floating image={p.image} art={p.art} color={p.color} className="h-full w-full transition duration-500 group-hover:scale-110" /></span><span className="min-w-0"><strong className="block font-semibold leading-tight">{p.name}</strong><span className="price">{money(p.price, lang)}</span></span></Link></motion.li>)}
    </motion.ul>}</AnimatePresence>
  </div></MotionConfig>;
}
