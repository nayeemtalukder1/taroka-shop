"use client";
import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { translator, type Lang } from "@/lib/i18n";
import { AskBox } from "./ask-box";

/** The header's search button. On small screens the same panel is the menu. */
export function SearchPanel({ lang, links }: { lang: Lang; links: [string, string][] }) {
  const t = translator(lang), box = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false);
  const show = () => { setOpen(true); box.current?.showModal(); }, close = () => box.current?.close();
  const icon = "grid size-11 place-items-center rounded-full transition hover:bg-mist hover:text-brand";
  return <>
    <button type="button" onClick={show} className={icon} aria-label={t("পণ্য খুঁজুন", "Search products")}><Search aria-hidden className="size-[1.4rem]" /></button>
    <button type="button" onClick={show} className={`${icon} xl:hidden`} aria-label={t("মেনু", "Menu")}><Menu aria-hidden className="size-6" /></button>
    <dialog ref={box} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) close(); }} aria-label={t("খুঁজুন", "Search")} className="panel m-0 max-h-dvh w-full max-w-none overflow-y-auto bg-white text-ink">
      {open && <div className="wrap pb-10 pt-5"><div className="mb-4 flex justify-end"><button type="button" onClick={close} className={icon} aria-label={t("বন্ধ করুন", "Close")}><X aria-hidden className="size-7" /></button></div>
        <AskBox lang={lang} focus onLeave={close} />
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-1 text-xl font-semibold sm:flex sm:flex-wrap sm:gap-x-8">{links.map(([href, name]) => <li key={href}><Link href={href} onClick={close} className="block py-2 hover:text-brand">{name}</Link></li>)}</ul></div>}
    </dialog></>;
}
