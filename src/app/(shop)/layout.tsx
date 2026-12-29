import Link from "next/link";
import { setLang } from "@/app/actions/shop";
import { CartLink } from "@/components/cart-link";
import { getUser } from "@/lib/auth";
import { listCategories } from "@/lib/catalog";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [{ lang, t }, s, cats, user] = await Promise.all([getT(), getSettings(), listCategories(), getUser()]);
  const wa = s.whatsapp.replace(/\D/g, "");
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t("মূল অংশে যান", "Skip to content")}</a>
      <header className="border-b border-line bg-white">
        <div className="wrap flex flex-wrap items-center gap-x-5 gap-y-3 py-3">
          <Link href="/" className="sign text-3xl leading-none text-rani">{t(s.nameBn, s.nameEn)}</Link>
          <form action="/products" role="search" className="order-last flex w-full gap-2 md:order-none md:w-auto md:flex-1">
            <input name="q" type="search" className="field" aria-label={t("পণ্য খুঁজুন", "Search products")} placeholder={t("ফোন, ল্যাপটপ, চার্জার খুঁজুন", "Search phones, laptops, chargers")} />
            <button className="btn btn-quiet">{t("খুঁজুন", "Search")}</button>
          </form>
          <div className="ml-auto flex items-center gap-4">
            <form action={setLang}><input type="hidden" name="lang" value={lang === "bn" ? "en" : "bn"} /><button className="link min-h-11" lang={lang === "bn" ? "en" : "bn"}>{lang === "bn" ? "English" : "বাংলা"}</button></form>
            <Link href={user ? (user.role === "customer" ? "/account" : "/admin") : "/login"} className="link">{user ? t("অ্যাকাউন্ট", "Account") : t("লগইন", "Log in")}</Link>
            <CartLink lang={lang} />
          </div>
        </div>
        <nav aria-label={t("ক্যাটাগরি", "Categories")} className="wrap overflow-x-auto">
          <ul className="flex gap-6 whitespace-nowrap font-medium">
            {cats.map((c) => <li key={c.id}><Link className="block py-2.5 hover:text-rani" href={`/products?category=${c.slug}`}>{t(c.nameBn, c.nameEn)}</Link></li>)}
            <li><Link className="block py-2.5 hover:text-rani" href="/products?condition=used">{t("ব্যবহৃত", "Used")}</Link></li>
            <li><Link className="block py-2.5 hover:text-rani" href="/products?offer=1">{t("অফার", "Offers")}</Link></li>
          </ul>
        </nav>
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="mt-20 bg-ink text-white">
        <div className="wrap grid gap-10 py-12 sm:grid-cols-3">
          <div>
            <p className="sign text-3xl text-gada">{t(s.nameBn, s.nameEn)}</p>
            {t(s.addressBn, s.addressEn) && <p className="mt-2">{t(s.addressBn, s.addressEn)}</p>}
            {s.phone && <p className="mt-2"><a className="link hover:text-gada" href={`tel:${s.phone}`}>{s.phone}</a></p>}
            {s.email && <p><a className="link hover:text-gada" href={`mailto:${s.email}`}>{s.email}</a></p>}
          </div>
          <ul className="space-y-1.5">
            <li><Link className="hover:text-gada" href="/track">{t("অর্ডার ট্র্যাক করুন", "Track an order")}</Link></li>
            <li><Link className="hover:text-gada" href="/contact">{t("যোগাযোগ", "Contact")}</Link></li>
            <li><Link className="hover:text-gada" href="/policies">{t("ডেলিভারি, ফেরত ও ওয়ারেন্টি", "Delivery, returns and warranty")}</Link></li>
          </ul>
          <p className="text-white/80">{t("এটি একটি ডেমো দোকান। পণ্য ও ব্র্যান্ডগুলো কাল্পনিক, কোনো অর্ডার পাঠানো হয় না।", "This is a demo shop. Its products and brands are invented, and no order is shipped.")}</p>
        </div>
      </footer>
      {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="fixed bottom-4 right-4 z-20 rounded-full bg-pata px-5 py-3 font-semibold text-white shadow-lg">WhatsApp</a>}
    </div>
  );
}
