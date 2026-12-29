import type { Metadata } from "next";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/sslcommerz";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const [{ t }, s] = await Promise.all([getT(), getSettings()]);
  const name = t(s.nameBn, s.nameEn);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t(`${name}: ল্যাপটপ, ফোন ও গ্যাজেট`, `${name}: laptops, phones and gadgets`), template: `%s | ${name}` },
    description: t("ল্যাপটপ, ফোন, ঘড়ি ও অডিও। কিস্তি, ক্যাশ অন ডেলিভারি ও সারা দেশে ডেলিভারি।", "Laptops, phones, watches and audio with EMI, cash on delivery and delivery across Bangladesh."),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await getT();
  return (
    <html lang={lang}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
