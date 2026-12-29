"use client";
import { useState } from "react";

/** Shrinks a photo in the browser, then stores it. Phone photos end up well under the size limit. */
export async function upload(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", 0.86));
  if (!blob) throw new Error("convert");
  const body = new FormData();
  body.append("file", new File([blob], "photo"));
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  if (!res.ok) throw new Error("upload");
  return (await res.json()).url;
}
export function UploadButton({ label, busyLabel, failLabel, multiple, disabled, onDone }: { label: string; busyLabel: string; failLabel: string; multiple?: boolean; disabled?: boolean; onDone: (urls: string[]) => void }) {
  const [state, setState] = useState<"" | "busy" | "fail">("");
  return <><label className={`btn btn-quiet btn-small has-focus-visible:outline-3 ${disabled ? "pointer-events-none opacity-50" : "cursor-pointer"}`}>{state === "busy" ? busyLabel : label}
    <input type="file" accept="image/png,image/jpeg,image/webp" multiple={multiple} disabled={disabled || state === "busy"} className="sr-only" onChange={async (e) => {
      const files = [...(e.target.files ?? [])]; e.target.value = "";
      if (!files.length) return;
      setState("busy");
      const urls: string[] = [];
      try { for (const f of files) urls.push(await upload(f)); setState(""); } catch { setState("fail"); }
      if (urls.length) onDone(urls);
    }} /></label>{state === "fail" && <p role="alert" className="mt-1 text-danger">{failLabel}</p>}</>;
}
