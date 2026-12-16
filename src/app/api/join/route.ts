import { admin } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str } from "@/lib/http";
import { getOrderByCode } from "@/lib/orders";

// A signed-in person joins an order through its invite link (team or individualised order).
export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me) return fail("Please create your profile or log in first.", 401);
  const b = await body<Record<string, unknown>>(req);
  const order = await getOrderByCode(str(b.code, 40));
  if (!order || order.kind === "solo") return fail("This invite link isn’t valid. Ask your admin or representative for a new one.", 404);
  if (["dispatched", "delivered", "cancelled"].includes(order.status)) return fail("This order is closed.");
  const db = admin();
  const details: Record<string, string> = {};
  for (const k of ["dob", "gender", "cadre", "stage", "itype", "conhess", "salary", "institution"]) { const v = str((b.details as Record<string, unknown>)?.[k], 120); if (v) details[k] = v; }
  let department_id: string | null = null, department_name = str(b.department_name, 120) || null;
  if (order.kind === "team") {
    const depId = str(b.department_id, 40);
    const { data: dep } = await db.from("departments").select("id,name").eq("order_id", order.id).eq("id", depId).maybeSingle();
    if (!dep) return fail("Please choose your department.");
    department_id = dep.id; department_name = dep.name;
  }
  const full_name = str(b.full_name, 120) || me.full_name || "";
  const phone = str(b.phone, 40) || me.phone || null;
  const row = { order_id: order.id, user_id: me.id, department_id, department_name, full_name, email: me.email, phone, details };
  const { data: existing } = await db.from("members").select("id,sub_id").eq("order_id", order.id).eq("user_id", me.id).maybeSingle();
  let memberId = existing?.id as string | undefined;
  if (existing) {
    await db.from("members").update(row).eq("id", existing.id);
  } else {
    const { count } = await db.from("members").select("id", { count: "exact", head: true }).eq("order_id", order.id);
    const n = String((count || 0) + 1).padStart(2, "0");
    const letter = order.kind === "team" ? (department_name || "M").replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase() || "M" : "M";
    const { data: ins, error } = await db.from("members").insert({ ...row, sub_id: `${order.code}-${letter}${n}`, status: order.kind === "team" ? "profile" : "designing" }).select("id").single();
    if (error || !ins) return fail("We couldn’t save your profile: " + (error?.message || ""), 500);
    memberId = ins.id;
  }
  await db.from("profiles").update({ full_name: full_name || me.full_name, phone: phone || me.phone, details: { ...(me.details || {}), ...details, department: department_name || "" } }).eq("id", me.id);
  return ok({ memberId, orderId: order.id, kind: order.kind });
}
