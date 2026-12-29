import Link from "next/link";
import { getT } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
export const generateMetadata = async () => ({ title: (await getT()).t("যোগাযোগ", "Contact") });
export default async function Contact() {
  const [{ t }, s] = await Promise.all([getT(), getSettings()]);
  const any = s.phone || s.whatsapp || s.email || s.addressBn || s.addressEn;
  return <div className="wrap max-w-2xl pt-12"><h1 className="sign mb-6 text-4xl">{t("যোগাযোগ", "Contact")}</h1>
    {any ? <dl className="space-y-4 text-lg">{s.phone && <div><dt className="font-semibold">{t("ফোন", "Phone")}</dt><dd><a className="link" href={`tel:${s.phone}`}>{s.phone}</a></dd></div>}{s.whatsapp && <div><dt className="font-semibold">WhatsApp</dt><dd><a className="link" href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`}>{s.whatsapp}</a></dd></div>}{s.email && <div><dt className="font-semibold">{t("ইমেইল", "Email")}</dt><dd><a className="link" href={`mailto:${s.email}`}>{s.email}</a></dd></div>}{t(s.addressBn, s.addressEn) && <div><dt className="font-semibold">{t("ঠিকানা", "Address")}</dt><dd>{t(s.addressBn, s.addressEn)}</dd></div>}</dl>
      : <p>{t("যোগাযোগের তথ্য শিগগিরই যোগ হবে।", "Contact details will be added soon.")}</p>}
    <p className="mt-8">{t("অর্ডারের খবর জানতে", "For news of an order,")} <Link className="link" href="/track">{t("অর্ডার ট্র্যাক করুন", "track it here")}</Link>{t("।", ".")}</p></div>;
}
