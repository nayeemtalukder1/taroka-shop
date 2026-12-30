import { UserRound } from "lucide-react";
import Link from "next/link";
import { setLang } from "@/app/actions/shop";
import { CartLink } from "@/components/cart-link";
import { Logo } from "@/components/logo";
import { SearchPanel } from "@/components/shop/search-panel";
import { ShopNav } from "@/components/shop/shop-nav";
import { getUser } from "@/lib/auth";
import { listCategories } from "@/lib/catalog";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [{ lang, t }, s, cats, user] = await Promise.all([getT(), getSettings(), listCategories(), getUser()]);
  const wa = s.whatsapp.replace(/\D/g, "");
  const links = [...cats.map((c): [string, string] => [`/products?category=${c.slug}`, t(c.nameBn, c.nameEn)]), ["/products?condition=used", t("ব্যবহৃত", "Used")] as [string, string], ["/products?offer=1", t("অফার", "Offers")] as [string, string]];
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t("মূল অংশে যান", "Skip to content")}</a>
      <header className="sticky top-3 z-30 mx-3 rounded-full border border-line/70 bg-white/90 shadow-[0_10px_30px_-14px_rgba(3,21,51,.4)] backdrop-blur-xl xl:mx-auto xl:w-full xl:max-w-[84rem]">
        <div className="flex h-[3.75rem] items-center justify-between gap-2 pl-5 pr-2">
          <Link href="/" className="block shrink-0 text-brand"><Logo name={t(s.nameBn, s.nameEn)} nameEn={s.nameEn} className="h-[1.7rem] w-auto sm:h-9" /></Link>
          <div className="hidden xl:block"><ShopNav label={t("ক্যাটাগরি", "Categories")} items={links} /></div>
          <div className="flex items-center sm:gap-1">
            <SearchPanel lang={lang} links={links} />
            <form action={setLang}><input type="hidden" name="lang" value={lang === "bn" ? "en" : "bn"} /><button className="min-h-11 rounded-full px-2.5 font-medium transition hover:text-brand" lang={lang === "bn" ? "en" : "bn"}>{lang === "bn" ? "EN" : "বাং"}<span className="sr-only">{lang === "bn" ? " English" : " বাংলা"}</span></button></form>
            <Link href={user ? (user.role === "customer" ? "/account" : "/admin") : "/login"} aria-label={user ? t("অ্যাকাউন্ট", "Account") : t("লগইন", "Log in")} title={user ? t("অ্যাকাউন্ট", "Account") : t("লগইন", "Log in")} className="grid size-11 place-items-center rounded-full transition hover:bg-mist hover:text-brand"><UserRound aria-hidden className="size-[1.4rem]" /></Link>
            <CartLink lang={lang} />
          </div>
        </div>
      </header>
      <main id="main" className="flex-1 pt-6">{children}</main>
      <footer className="mt-24 rounded-t-[2rem] bg-ink text-white">
        <div className="wrap grid gap-10 py-12 sm:grid-cols-3">
          <div>
            <p className="text-accent"><Logo dark name={t(s.nameBn, s.nameEn)} nameEn={s.nameEn} className="h-14 w-auto" /></p>
            {t(s.addressBn, s.addressEn) && <p className="mt-2">{t(s.addressBn, s.addressEn)}</p>}
            {s.phone && <p className="mt-2"><a className="link hover:text-accent" href={`tel:${s.phone}`}>{s.phone}</a></p>}
            {s.email && <p><a className="link hover:text-accent" href={`mailto:${s.email}`}>{s.email}</a></p>}
          </div>
          <ul className="space-y-1.5">
            <li><Link className="hover:text-accent" href="/track">{t("অর্ডার ট্র্যাক করুন", "Track an order")}</Link></li>
            <li><Link className="hover:text-accent" href="/contact">{t("যোগাযোগ", "Contact")}</Link></li>
            <li><Link className="hover:text-accent" href="/policies">{t("ডেলিভারি, ফেরত ও ওয়ারেন্টি", "Delivery, returns and warranty")}</Link></li>
          </ul>
          <p className="text-white/80">{t("এটি একটি ডেমো দোকান। পণ্য ও ব্র্যান্ডগুলো কাল্পনিক, কোনো অর্ডার পাঠানো হয় না। ছবিগুলোও নমুনা।", "This is a demo shop. Its products and brands are invented, and no order is shipped. The photos are samples too.")}</p>
        </div>
      </footer>
      {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="fixed bottom-4 right-4 z-20 rounded-full bg-pata px-5 py-3 font-semibold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:scale-[1.03]">WhatsApp</a>}
    </div>
  );
}
