/** The site's public address. On Vercel it is found automatically when SITE_URL is missing or local. */
export function siteUrl() {
  const set = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  const vercel = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
  if (vercel && (!set || !/^https:\/\//.test(set))) return `https://${vercel}`;
  return set || "http://localhost:3000";
}
