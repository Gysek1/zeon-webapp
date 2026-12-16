import "server-only";
import { redirect } from "next/navigation";
import { serverClient } from "./supabase/server";
import { admin, hasSupabase } from "./supabase/admin";

export type Profile = {
  id: string; email: string | null; full_name: string | null; phone: string | null; role: "customer" | "staff";
  org_name: string | null; org_email: string | null; org_type: string | null; details: Record<string, unknown>;
  sizes: Record<string, unknown>; points: number; referral_code: string | null;
};

export async function currentUser() {
  if (!hasSupabase()) return null;
  try {
    const sb = await serverClient();
    const { data } = await sb.auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function currentProfile(): Promise<Profile | null> {
  const user = await currentUser();
  if (!user) return null;
  const { data } = await admin().from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (data) return data as Profile;
  // profile row missing (trigger not run yet) — create it
  const { data: created } = await admin().from("profiles").upsert({ id: user.id, email: user.email, full_name: user.user_metadata?.full_name || "" }).select("*").single();
  return (created as Profile) ?? null;
}

export async function requireProfile(next: string): Promise<Profile> {
  const p = await currentProfile();
  if (!p) redirect(`/signin?next=${encodeURIComponent(next)}`);
  return p;
}

export async function requireStaff(next = "/staff"): Promise<Profile> {
  const p = await requireProfile(next);
  if (p.role !== "staff") redirect("/staff/join");
  return p;
}

export type OrderAccess = "staff" | "owner" | "member" | null;

/** How the current profile relates to an order. */
export async function orderAccess(orderId: string, profile: Profile | null): Promise<OrderAccess> {
  if (!profile) return null;
  if (profile.role === "staff") return "staff";
  const { data: o } = await admin().from("orders").select("owner_id").eq("id", orderId).maybeSingle();
  if (!o) return null;
  if (o.owner_id === profile.id) return "owner";
  const { data: m } = await admin().from("members").select("id").eq("order_id", orderId).eq("user_id", profile.id).maybeSingle();
  return m ? "member" : null;
}

export const initials = (name?: string | null) =>
  (name || "?").replace(/^(dr|mrs|mr|ms|prof|pharm)\.?\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

export const firstName = (name?: string | null) => {
  const parts = (name || "").replace(/^(dr|mrs|mr|ms|prof|pharm)\.?\s+/i, "").split(/\s+/).filter(Boolean);
  return parts[0] || "there";
};
