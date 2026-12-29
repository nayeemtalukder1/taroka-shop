"use client";
import { useActionState } from "react";
import { addReview } from "@/app/actions/shop";
import { num, translator, type Lang } from "@/lib/i18n";
import { Notice, Submit } from "./form-bits";

export function ReviewForm({ productId, lang }: { productId: number; lang: Lang }) {
  const t = translator(lang);
  const [state, action] = useActionState(addReview, null);
  if (state?.ok) return <div className="mt-6"><Notice state={state} /></div>;
  return (
    <form action={action} className="mt-6 space-y-3 rounded-lg bg-mist p-5">
      <input type="hidden" name="productId" value={productId} />
      <label className="block"><span className="label">{t("রেটিং", "Rating")}</span><select name="rating" className="field" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{t(`৫ এ ${num(n, lang)}`, `${n} out of 5`)}</option>)}</select></label>
      <label className="block"><span className="label">{t("আপনার মতামত", "Your review")}</span><textarea name="body" required minLength={5} maxLength={1000} rows={3} className="field" /></label>
      <Notice state={state} /><Submit>{t("রিভিউ দিন", "Post review")}</Submit>
    </form>
  );
}
