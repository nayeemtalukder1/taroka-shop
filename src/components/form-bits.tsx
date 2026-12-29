"use client";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/actions/shop";

export function Submit({ children, className = "", disabled }: { children: React.ReactNode; className?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button className={`btn ${className}`} disabled={pending || disabled} aria-busy={pending}>{children}</button>;
}
export function Notice({ state }: { state: FormState }) {
  return <div role="status" aria-live="polite">{state?.error ? <p className="rounded-md border-l-4 border-danger bg-[#fbeceb] px-4 py-3 font-medium text-danger">{state.error}</p> : state?.ok ? <p className="rounded-md border-l-4 border-pata bg-[#e8f4ed] px-4 py-3 font-medium text-pata">{state.ok}</p> : null}</div>;
}
export function Field({ label, name, hint, state, ...rest }: { label: string; name: string; hint?: string; state?: FormState } & React.InputHTMLAttributes<HTMLInputElement>) {
  const bad = state?.fields?.includes(name);
  return <label className="block"><span className="label">{label}</span><input name={name} className={`field ${bad ? "!border-danger" : ""}`} aria-invalid={bad || undefined} {...rest} />{hint && <span className={`text-sm ${bad ? "text-danger" : "text-soft"}`}>{hint}</span>}</label>;
}
