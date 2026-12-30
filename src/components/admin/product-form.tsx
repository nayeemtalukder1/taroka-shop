"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProduct, saveProduct, type ProductInput } from "@/app/actions/admin";
import { num, toLatinDigits, translator, type Lang } from "@/lib/i18n";
import { UploadButton } from "./upload";

type Cat = { id: number; nameEn: string; nameBn: string };
type Row = Omit<ProductInput["variants"][number], "price" | "compareAt" | "stock"> & { price: string; compareAt: string; stock: string; key: string };
const int = (s: string) => { const x = toLatinDigits(s).replace(/[,\s]/g, ""); return x === "" ? null : Number(x); };
let seq = 0;
const key = () => `k${seq++}`;

export function ProductForm({ initial, cats, lang, canEdit }: { initial: ProductInput; cats: Cat[]; lang: Lang; canEdit: boolean }) {
  const t = translator(lang), router = useRouter();
  const [p, setP] = useState(initial);
  const [rows, setRows] = useState<Row[]>(() => initial.variants.map((v, i) => ({ ...v, price: v.price ? String(v.price) : "", compareAt: v.compareAt ? String(v.compareAt) : "", stock: String(v.stock), key: `i${i}` })));
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});
  const [busy, start] = useTransition();
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setP((o) => ({ ...o, [k]: v }));
  const setRow = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const text = (k: "name" | "slug" | "brand" | "summaryEn" | "summaryBn", label: string, hint?: string) => <label className="block"><span className="label">{label}</span><input className="field" value={p[k]} onChange={(e) => set(k, e.target.value)} onBlur={() => { if (k === "name" && !p.slug) set("slug", p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} />{hint && <span className="text-sm text-soft">{hint}</span>}</label>;
  const area = (k: "descriptionEn" | "descriptionBn", label: string) => <label className="block"><span className="label">{label}</span><textarea rows={5} className="field" value={p[k]} onChange={(e) => set(k, e.target.value)} /></label>;
  const save = () => start(async () => {
    setMsg({});
    const list = rows.map(({ price, compareAt, stock, id, sku, option, colorName, colorHex, stockBefore }) => ({ id, sku, option, colorName, colorHex, stockBefore, price: int(price) ?? 0, compareAt: int(compareAt), stock: int(stock) ?? 0 }));
    const r = await saveProduct({ ...p, variants: list });
    if ("error" in r) { setMsg({ error: r.error }); return; }
    setMsg({ ok: t("সেভ হয়েছে", "Saved") });
    if (!p.id) router.push(`/admin/products/${r.id}`); else router.refresh();
  });
  return (
    <fieldset disabled={!canEdit || busy} className="max-w-5xl space-y-10">
      <section className="grid gap-4 sm:grid-cols-2">
        {text("name", t("পণ্যের নাম", "Product name"))}{text("slug", t("লিংক", "Link"), `/products/${p.slug || "..."}`)}
        {text("brand", t("ব্র্যান্ড", "Brand"))}
        <label className="block"><span className="label">{t("ক্যাটাগরি", "Category")}</span><select className="field" value={p.categoryId} onChange={(e) => set("categoryId", Number(e.target.value))}>{cats.map((c) => <option key={c.id} value={c.id}>{t(c.nameBn, c.nameEn)}</option>)}</select></label>
        {text("summaryBn", t("এক লাইনের পরিচয় (বাংলা)", "One-line summary (Bangla)"))}{text("summaryEn", t("এক লাইনের পরিচয় (ইংরেজি)", "One-line summary (English)"))}
        <label className="block"><span className="label">{t("অবস্থা", "Visibility")}</span><select className="field" value={p.status} onChange={(e) => set("status", e.target.value as "draft")}><option value="draft">{t("ড্রাফট, ক্রেতা দেখবে না", "Draft, hidden from shoppers")}</option><option value="active">{t("দোকানে চালু", "Live in the shop")}</option><option value="archived">{t("আর্কাইভ", "Archived")}</option></select></label>
        <label className="block"><span className="label">{t("নতুন না ব্যবহৃত", "New or used")}</span><select className="field" value={p.condition} onChange={(e) => set("condition", e.target.value as "new")}><option value="new">{t("নতুন", "New")}</option><option value="used">{t("ব্যবহৃত", "Used")}</option></select></label>
        <label className="flex items-center gap-2"><input type="checkbox" className="size-5 accent-brand" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} />{t("হোমপেজে দেখান", "Show on the home page")}</label>
      </section>
      <section><h2 className="mb-2 text-xl font-bold">{t("ছবি", "Photos")}</h2>
        <div className="mb-3 flex flex-wrap gap-3">{p.images.map((src, i) => <figure key={src} className="w-28 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={t(`ছবি ${num(i + 1, lang)}`, `Photo ${i + 1}`)} className="size-28 rounded border border-line object-contain" />
          <button type="button" className="link text-sm" onClick={() => set("images", p.images.filter((x) => x !== src))}>{t("সরান", "Remove")}</button>{i > 0 && <button type="button" className="link ml-2 text-sm" onClick={() => set("images", [src, ...p.images.filter((x) => x !== src)])}>{t("প্রথমে", "Make first")}</button>}</figure>)}</div>
        <UploadButton multiple disabled={!canEdit || p.images.length >= 8} label={t("ছবি যোগ করুন", "Add photos")} busyLabel={t("আপলোড হচ্ছে…", "Uploading…")} failLabel={t("ছবি আপলোড হয়নি। JPG, PNG বা WebP দিন।", "The photo did not upload. Use JPG, PNG or WebP.")} onDone={(u) => setP((o) => ({ ...o, images: [...o.images, ...u].slice(0, 8) }))} />
        {!p.images.length && <p className="mt-2 text-soft">{t("ছবি না দিলে একটি আঁকা ছবি দেখাবে।", "Without a photo, the shop shows a drawing.")}</p>}
      </section>
      <section><h2 className="mb-2 text-xl font-bold">{t("ভ্যারিয়েন্ট, দাম ও স্টক", "Variants, prices and stock")}</h2>
        <div className="overflow-x-auto"><table className="tbl min-w-[58rem]"><thead><tr>{[t("মডেল", "Model"), t("রঙের নাম", "Colour name"), t("রঙ", "Colour"), "SKU", t("দাম", "Price"), t("আগের দাম", "Old price"), t("স্টক", "Stock"), ""].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={r.key} className="[&>td]:px-1">
            {(["option", "colorName"] as const).map((k) => <td key={k}><input className="field" aria-label={k} value={r[k]} placeholder={k === "option" ? "8GB / 256GB" : ""} onChange={(e) => setRow(i, { [k]: e.target.value })} /></td>)}
            <td><input type="color" aria-label={t("রঙ", "Colour")} className="h-11 w-12" value={r.colorHex} onChange={(e) => setRow(i, { colorHex: e.target.value })} /></td>
            {(["sku", "price", "compareAt", "stock"] as const).map((k) => <td key={k}><input className="field" aria-label={k} inputMode={k === "sku" ? undefined : "numeric"} value={r[k]} onChange={(e) => setRow(i, { [k]: e.target.value })} /></td>)}
            <td><button type="button" className="link" disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, j) => j !== i))}>{t("মুছুন", "Delete")}</button></td></tr>)}</tbody></table></div>
        <button type="button" className="btn btn-quiet btn-small mt-3" onClick={() => setRows([...rows, { ...rows[rows.length - 1], id: null, sku: "", stock: "0", stockBefore: 0, key: key() }])}>{t("ভ্যারিয়েন্ট যোগ করুন", "Add a variant")}</button>
      </section>
      <section><h2 className="mb-2 text-xl font-bold">{t("স্পেসিফিকেশন", "Specifications")}</h2>
        <div className="space-y-2">{p.specs.map((s, i) => <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_2fr_auto]">{(["bn", "en", "value"] as const).map((k) => <input key={k} className="field" aria-label={k} placeholder={{ bn: t("বাংলা নাম", "Bangla name"), en: t("ইংরেজি নাম", "English name"), value: t("মান", "Value") }[k]} value={s[k]} onChange={(e) => set("specs", p.specs.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />)}<button type="button" className="link" onClick={() => set("specs", p.specs.filter((_, j) => j !== i))}>{t("মুছুন", "Delete")}</button></div>)}</div>
        <button type="button" className="btn btn-quiet btn-small mt-3" onClick={() => set("specs", [...p.specs, { bn: "", en: "", value: "" }])}>{t("লাইন যোগ করুন", "Add a line")}</button>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">{area("descriptionBn", t("বিস্তারিত (বাংলা)", "Description (Bangla)"))}{area("descriptionEn", t("বিস্তারিত (ইংরেজি)", "Description (English)"))}</section>
      {canEdit && <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-line bg-white py-4"><button type="button" className="btn" onClick={save}>{busy ? t("সেভ হচ্ছে…", "Saving…") : t("সেভ করুন", "Save")}</button>
        <span role="status" className={`font-medium ${msg.error ? "text-danger" : "text-pata"}`}>{msg.error ?? msg.ok}</span>
        {p.id && <form action={deleteProduct} className="ml-auto" onSubmit={(e) => { if (!confirm(t("পণ্যটি চিরতরে মুছে যাবে। আগের অর্ডারে নাম থাকবে। মুছবেন?", "This deletes the product for good. Past orders keep its name. Delete it?"))) e.preventDefault(); }}><input type="hidden" name="id" value={p.id} /><button className="link text-danger">{t("পণ্য মুছুন", "Delete product")}</button></form>}</div>}
    </fieldset>
  );
}
