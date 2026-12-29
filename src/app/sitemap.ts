import { eq } from "drizzle-orm";
import type { MetadataRoute } from "next";
import { db, products } from "@/db";
import { siteUrl } from "@/lib/sslcommerz";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const list = await db.select({ slug: products.slug, at: products.updatedAt }).from(products).where(eq(products.status, "active"));
  return [...["", "/products", "/contact", "/policies"].map((p) => ({ url: siteUrl() + p })), ...list.map((p) => ({ url: `${siteUrl()}/products/${p.slug}`, lastModified: p.at }))];
}
