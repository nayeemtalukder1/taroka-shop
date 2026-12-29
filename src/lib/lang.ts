import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { translator, type Lang } from "./i18n";

/** The visitor's own choice wins; otherwise Bangla inside Bangladesh, English elsewhere. */
export const getLang = cache(async (): Promise<Lang> => {
  const chosen = (await cookies()).get("lang")?.value;
  if (chosen === "bn" || chosen === "en") return chosen;
  const h = await headers();
  const country = h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry");
  return !country || country === "BD" ? "bn" : "en";
});
export async function getT() {
  const lang = await getLang();
  return { lang, t: translator(lang) };
}
