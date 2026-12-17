"use client";
import { browserClient } from "./supabase/browser";

export async function signInWithPassword(email: string, password: string) {
  const { error } = await browserClient().auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) throw new Error(error.message.toLowerCase().includes("invalid") ? "That email and password don’t match. Check them and try again." : error.message);
}

export async function registerAndSignIn(data: { full_name: string; email: string; password: string; phone?: string; org_name?: string; org_email?: string; org_type?: string; staff_code?: string }) {
  const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(j.error || "We couldn’t create your account.");
  await signInWithPassword(data.email, data.password);
}

export async function postJSON<T = Record<string, unknown>>(url: string, data: unknown): Promise<T & { ok: boolean; error?: string }> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({ ok: false, error: "The server didn’t answer. Please try again." }));
  if (!r.ok && j.ok !== false) return { ...j, ok: false, error: j.error || "Something went wrong." };
  return j;
}
