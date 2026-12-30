import { and, asc, count, desc, eq, gte, ilike, inArray, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { withPhotos } from "@/lib/demo-photos";
import { categories, db, orderItems, orders, products, reviews, variants } from "@/db";

const agg = db.select({
  productId: variants.productId,
  price: sql<number>`min(${variants.price})::int`.as("price"),
  maxPrice: sql<number>`max(${variants.price})::int`.as("max_price"),
  compareAt: sql<number | null>`(array_agg(${variants.compareAt} order by ${variants.price}))[1]`.as("compare_at"),
  stock: sql<number>`sum(${variants.stock})::int`.as("stock"),
  color: sql<string>`(array_agg(${variants.colorHex} order by ${variants.sort}, ${variants.id}))[1]`.as("color"),
}).from(variants).groupBy(variants.productId).as("agg");

export type Filters = {
  q?: string; category?: string; brand?: string; min?: number; max?: number;
  condition?: "new" | "used"; offer?: boolean; inStock?: boolean; featured?: boolean; sort?: string; page?: number; exclude?: number; ids?: number[];
};
const card = {
  id: products.id, slug: products.slug, name: products.name, brand: products.brand, images: products.images,
  summaryEn: products.summaryEn, summaryBn: products.summaryBn, condition: products.condition,
  art: categories.art, price: agg.price, maxPrice: agg.maxPrice, compareAt: agg.compareAt, stock: agg.stock, color: agg.color,
};
export const PAGE_SIZE = 12;

export async function listProducts(f: Filters, limit = PAGE_SIZE) {
  const where: (SQL | undefined)[] = [eq(products.status, "active")];
  if (f.q) for (const word of f.q.trim().split(/\s+/).slice(0, 6)) {
    const like = `%${word.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(or(ilike(products.name, like), ilike(products.brand, like), ilike(products.summaryEn, like), ilike(products.summaryBn, like), ilike(categories.nameEn, like), ilike(categories.nameBn, like)));
  }
  if (f.category) where.push(eq(categories.slug, f.category));
  if (f.brand) where.push(eq(products.brand, f.brand));
  if (f.min) where.push(gte(agg.price, f.min));
  if (f.max) where.push(lte(agg.price, f.max));
  if (f.condition) where.push(eq(products.condition, f.condition));
  if (f.offer) where.push(sql`${agg.compareAt} > ${agg.price}`);
  if (f.inStock) where.push(sql`${agg.stock} > 0`);
  if (f.featured) where.push(eq(products.featured, true));
  if (f.exclude) where.push(ne(products.id, f.exclude));
  if (f.ids) where.push(inArray(products.id, f.ids));
  const order = f.sort === "price-asc" ? asc(agg.price) : f.sort === "price-desc" ? desc(agg.price) : f.sort === "newest" ? desc(products.createdAt) : desc(products.featured);
  const base = () => db.select(card).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).innerJoin(agg, eq(agg.productId, products.id)).where(and(...where));
  const [items, [{ total }]] = await Promise.all([
    base().orderBy(order, asc(products.id)).limit(limit).offset(((f.page ?? 1) - 1) * limit),
    db.select({ total: count() }).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).innerJoin(agg, eq(agg.productId, products.id)).where(and(...where)),
  ]);
  return { items: items.map((p) => ({ ...p, images: withPhotos(p.slug, p.images) })), total, pages: Math.max(1, Math.ceil(total / limit)) };
}
export type Card = Awaited<ReturnType<typeof listProducts>>["items"][number];

export const listCategories = () => db.select().from(categories).orderBy(asc(categories.sort), asc(categories.id));
export const listBrands = async () => (await db.selectDistinct({ brand: products.brand }).from(products).where(and(eq(products.status, "active"), ne(products.brand, ""))).orderBy(products.brand)).map((r) => r.brand);

export async function getProduct(slug: string) {
  const [row] = await db.select({ product: products, category: categories }).from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId)).where(and(eq(products.slug, slug), eq(products.status, "active")));
  if (!row) return null;
  const [vs, [rating]] = await Promise.all([
    db.select().from(variants).where(eq(variants.productId, row.product.id)).orderBy(asc(variants.sort), asc(variants.id)),
    db.select({ average: sql<number | null>`avg(${reviews.rating})::float`, total: count() }).from(reviews).where(and(eq(reviews.productId, row.product.id), eq(reviews.status, "approved"))),
  ]);
  return { ...row, product: { ...row.product, images: withPhotos(row.product.slug, row.product.images) }, variants: vs, rating };
}

export async function hasBought(userId: string, productId: number) {
  const [r] = await db.select({ id: orders.id }).from(orders).innerJoin(orderItems, eq(orderItems.orderId, orders.id)).innerJoin(variants, eq(variants.id, orderItems.variantId))
    .where(and(eq(orders.userId, userId), eq(orders.status, "delivered"), eq(variants.productId, productId))).limit(1);
  return !!r;
}

