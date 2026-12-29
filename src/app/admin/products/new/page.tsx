import { redirect } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { requirePanel } from "@/lib/auth";
import { listCategories } from "@/lib/catalog";
import { getT } from "@/lib/lang";
export default async function NewProduct() {
  const [user, cats, { lang, t }] = await Promise.all([requirePanel(), listCategories(), getT()]);
  if (!user.canEdit) redirect("/admin/products");
  if (!cats.length) redirect("/admin/categories");
  return <><h1 className="sign mb-6 text-3xl">{t("নতুন পণ্য", "New product")}</h1><ProductForm lang={lang} canEdit cats={cats} initial={{ id: null, name: "", slug: "", brand: "", categoryId: cats[0].id, summaryEn: "", summaryBn: "", descriptionEn: "", descriptionBn: "", status: "draft", condition: "new", featured: false, images: [], specs: [], variants: [{ id: null, sku: "", option: "", colorName: "", colorHex: "#c9ccd4", price: 0, compareAt: null, stock: 0, stockBefore: 0 }] }} /></>;
}
