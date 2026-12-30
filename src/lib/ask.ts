import { toLatinDigits } from "./i18n";

/** What a shopper's sentence asks for, such as "৩০ হাজারের মধ্যে ফোন" or "used laptop under 60k". */
export type Asked = { art?: string; min?: number; max?: number; used?: boolean; offer?: boolean; sort?: "price-asc" | "price-desc"; words: string };

const kinds: [string, RegExp][] = [
  ["laptop", /ল্যাপটপ\S*|লেপটপ\S*|laptops?|notebooks?/g], ["audio", /হেডফোন\S*|ইয়ারফোন\S*|ইয়ারবাড\S*|এয়ারবাড\S*|অডিও\S*|headphones?|earphones?|earbuds?|audio/g],
  ["phone", /স্মার্টফোন\S*|মোবাইল\S*|ফোন\S*|smartphones?|phones?|mobiles?/g], ["tablet", /ট্যাবলেট\S*|ট্যাব(?=\s|$)|tablets?|tabs?(?=\s|$)/g],
  ["watch", /স্মার্টওয়াচ\S*|ঘড়ি\S*|ওয়াচ\S*|smartwatch(es)?|watch(es)?/g], ["desktop", /ডেস্কটপ\S*|কম্পিউটার\S*|desktops?|computers?/g],
  ["accessory", /চার্জার\S*|অ্যাক্সেসরিজ\S*|chargers?|accessor(y|ies)/g],
];
const filler = /(^|\s)(আমার|আমি|একটা|একটি|একটু|জন্য|চাই|লাগবে|দরকার|দেখাও|দেখান|মধ্যে|ভিতরে|ভেতরে|নিচে|কমে|কম|দামে|দামের|দাম|টাকা|টাকার|টাকায়|উপরে|ওপরে|বেশি|থেকে|ভালো|a|an|the|for|me|i|want|need|show|under|below|less|than|over|above|within|between|from|to|and|good|best|taka|tk|bdt|৳)(?=\s|$)/g;

export function understand(text: string): Asked {
  let s = ` ${toLatinDigits(text.normalize("NFC")).toLowerCase().replace(/(\d),(?=\d)/g, "$1").replace(/[?!।,]/g, " ")} `;
  const out: Asked = { words: "" };
  const take = (re: RegExp) => { const hit = s.search(re) >= 0; if (hit) s = s.replace(re, " "); return hit; };

  const amounts: { n: number; unit: number }[] = [];
  const above = /উপরে|ওপরে|বেশি|over|above/.test(s), range = /\d\s*\S*\s*(থেকে|to|-|–)\s*\d/.test(s);
  s = s.replace(/(\d+(?:\.\d+)?)\s*(হাজার|লাখ|লক্ষ|thousand|lakh|lac|k(?![a-z]))?([\u0980-\u09ff]*)/g, (all, n: string, u?: string) => {
    const unit = !u ? 1 : /লাখ|লক্ষ|la/.test(u) ? 100_000 : 1000;
    // A bare small number is a size or a model ("Jonaki 9", "14 inch"), unless it opens a range such as "20 থেকে 30 হাজার".
    if (unit === 1 && +n < 1000 && !range) return all;
    amounts.push({ n: +n, unit });
    return " ";
  });
  const last = amounts.at(-1);
  if (last) {
    const value = (a: typeof last) => Math.round(a.n * (a.unit === 1 && a.n < 1000 ? last.unit : a.unit));
    const all = amounts.map(value).filter((v) => v >= 100).sort((a, b) => a - b);
    if (all.length > 1) { out.min = all[0]; out.max = all.at(-1); }
    else if (all.length) { if (above) out.min = all[0]; else out.max = all[0]; }
  }
  for (const [art, re] of kinds) if (take(re)) { out.art ??= art; }
  if (take(/ব্যবহৃত|পুরোনো|পুরনো|পুরাতন|used|second[\s-]?hand/g)) out.used = true;
  if (take(/অফার\S*|ছাড়\S*|ডিসকাউন্ট\S*|offers?|discount(ed|s)?|sale/g)) out.offer = true;
  if (take(/সস্তা\S*|কম দাম\S*|cheap(est)?/g)) out.sort = "price-asc"; else if (take(/দামি\S*|সেরা\S*|premium/g)) out.sort = "price-desc";
  for (let i = 0; i < 2; i++) s = s.replace(filler, " ");
  out.words = s.replace(/[-–]/g, " ").replace(/\s+/g, " ").trim();
  return out;
}
