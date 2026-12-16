import { admin, hasSupabase } from "@/lib/supabase/admin";
import { currentProfile, orderAccess } from "@/lib/auth";
import { ok, fail, body, str } from "@/lib/http";

const PUBLIC_KINDS = ["human_chat", "field_agent", "contact", "questionnaire", "interviewer_kit", "invite_colleague", "volunteer"];

export async function POST(req: Request) {
  if (!hasSupabase()) return ok({ saved: false });
  const me = await currentProfile();
  const b = await body<Record<string, unknown>>(req);
  const kind = str(b.kind, 30);
  const db = admin();
  if (kind === "designer_brief") {
    if (!me) return fail("Please log in first.", 401);
    const orderId = str(b.order_id, 40);
    if (!orderId || !(await orderAccess(orderId, me))) return fail("Not allowed.", 403);
    const brief = str(b.brief, 2000);
    if (brief.length < 5) return fail("Tell the designer what you’d like.");
    await db.from("designer_requests").insert({ order_id: orderId, member_id: str(b.member_id, 40) || null, user_id: me.id, brief, best_time: str(b.best_time, 200) || null });
    return ok();
  }
  if (kind === "staff_list") {
    if (!me) return fail("Please log in first.", 401);
    const orderId = str(b.order_id, 40);
    if ((await orderAccess(orderId, me)) !== "owner") return fail("Not allowed.", 403);
    await db.from("requests").insert({ kind, user_id: me.id, order_id: orderId, name: me.full_name, contact: me.phone || me.email, message: str(b.message, 500), data: { upload_id: str(b.upload_id, 40) } });
    return ok();
  }
  if (!PUBLIC_KINDS.includes(kind)) return fail("Unknown request.");
  const message = str(b.message, 4000);
  const name = str(b.name, 120) || me?.full_name || null;
  const contact = str(b.contact, 200) || me?.phone || me?.email || null;
  if (["invite_colleague", "questionnaire", "field_agent"].includes(kind) && !contact) return fail("Please add a phone number or email so we can reach you.");
  const data: Record<string, string> = {};
  for (const k of ["page", "role", "address", "channel", "way"]) { const v = str(b[k], 300); if (v) data[k] = v; }
  await db.from("requests").insert({ kind, user_id: me?.id || null, name, contact, message: message || null, data });
  return ok();
}
