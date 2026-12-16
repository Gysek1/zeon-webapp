import "server-only";
import { notFound, redirect } from "next/navigation";
import { requireProfile, orderAccess, type Profile } from "./auth";
import { getOrderFull, getMember, getOrder, type OrderFull, type Member, type Order } from "./orders";

/** Owner (admin / rep) or ZEON staff only. */
export async function ownerOrder(id: string, path: string): Promise<{ me: Profile; full: OrderFull; staff: boolean }> {
  const me = await requireProfile(path);
  const full = await getOrderFull(id);
  if (!full) notFound();
  const acc = await orderAccess(id, me);
  if (acc === "member") {
    const { admin } = await import("./supabase/admin");
    const { data } = await admin().from("members").select("id").eq("order_id", id).eq("user_id", me.id).maybeSingle();
    redirect(data ? `/my/${data.id}` : "/me");
  }
  if (acc !== "owner" && acc !== "staff") redirect("/me");
  if (full.order.kind === "solo") {
    const m = full.members[0];
    if (m) redirect(`/my/${m.id}`);
  }
  return { me, full, staff: acc === "staff" };
}

/** The wearer themself, the order owner, or staff. */
export async function memberPage(mid: string, path: string): Promise<{ me: Profile; m: Member; order: Order; self: boolean }> {
  const me = await requireProfile(path);
  const m = await getMember(mid);
  if (!m) notFound();
  const order = await getOrder(m.order_id);
  if (!order) notFound();
  const self = m.user_id === me.id;
  if (!self && order.owner_id !== me.id && me.role !== "staff") redirect("/me");
  return { me, m, order, self };
}
