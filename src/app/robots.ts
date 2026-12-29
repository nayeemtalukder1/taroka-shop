import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/sslcommerz";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: ["/admin", "/account", "/orders", "/checkout", "/cart", "/api"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
