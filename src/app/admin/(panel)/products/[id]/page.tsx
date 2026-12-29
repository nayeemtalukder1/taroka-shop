import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { db, products, variants } from "@/db";
import { requirePanel } from "@/lib/auth";
import { listCategories } from "@/lib/catalog";
import { getT } from "@/lib/lang";
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const [user, { id: raw }, cats, { lang }] = await Promise.all([requirePanel(), params, listCategories(), getT()]);
  const id = Number(raw);
  if (!Number.isInteger(id) || id > 2 ** 31 - 1) notFound();
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (!p) notFound();
  const vs = await db.select().from(variants).where(eq(variants.productId, id)).orderBy(asc(variants.sort), asc(variants.id));
  const { createdAt, updatedAt, ...fields } = p;
  // Remounting on a new save time reloads the form with the saved stock and variant ids.
  return <><h1 className="sign mb-6 text-3xl">{p.name}</h1><ProductForm key={`${updatedAt.getTime()}-${createdAt.getTime()}`} lang={lang} canEdit={user.canEdit} cats={cats} initial={{ ...fields, variants: vs.map(({ id, sku, option, colorName, colorHex, price, compareAt, stock }) => ({ id, sku, option, colorName, colorHex, price, compareAt, stock, stockBefore: stock })) }} /></>;
}
