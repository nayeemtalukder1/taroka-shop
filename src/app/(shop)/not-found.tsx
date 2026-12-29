import Link from "next/link";
import { getT } from "@/lib/lang";
export default async function NotFound() {
  const { t } = await getT();
  return <div className="wrap py-20 text-center"><h1 className="sign text-3xl">{t("এই পেজটি নেই", "This page does not exist")}</h1><p className="mb-6 mt-2">{t("লিংকটি পুরোনো হতে পারে, বা পণ্যটি সরানো হয়েছে।", "The link may be old, or the product was removed.")}</p><Link className="btn" href="/products">{t("সব পণ্য দেখুন", "See all products")}</Link></div>;
}
