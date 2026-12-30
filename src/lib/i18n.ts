export type Lang = "bn" | "en";
/** t("বাংলা", "English") returns the text for the visitor's language. */
export const translator = (lang: Lang) => (bn: string, en: string) => (lang === "bn" ? bn : en);

const bnDigits = "০১২৩৪৫৬৭৮৯";
export const toLatinDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)));
export const num = (n: number | string, lang: Lang) => {
  const s = typeof n === "number" ? n.toLocaleString("en-IN") : n;
  return lang === "bn" ? s.replace(/\d/g, (d) => bnDigits[+d]) : s;
};
export const money = (n: number, lang: Lang) => `${n < 0 ? "-" : ""}৳${num(Math.abs(n), lang)}`;
export const day = (d: Date, lang: Lang, time = false) =>
  new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka",
    ...(time ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(d);

export const orderStatusLabel: Record<string, [string, string]> = {
  pending: ["অপেক্ষমাণ", "Pending"], confirmed: ["নিশ্চিত", "Confirmed"], shipped: ["পাঠানো হয়েছে", "Shipped"],
  delivered: ["পৌঁছে গেছে", "Delivered"], cancelled: ["বাতিল", "Cancelled"],
};
export const payStatusLabel: Record<string, [string, string]> = {
  unpaid: ["বাকি", "Unpaid"], paid: ["পরিশোধিত", "Paid"], failed: ["ব্যর্থ", "Failed"], refunded: ["ফেরত", "Refunded"],
};
export const payMethodLabel: Record<string, [string, string]> = {
  cod: ["ক্যাশ অন ডেলিভারি", "Cash on delivery"], sslcommerz: ["অনলাইন পেমেন্ট", "Online payment"],
  bkash: ["বিকাশ", "bKash"], nagad: ["নগদ", "Nagad"],
};
