import { admin } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str, num } from "@/lib/http";
import { getMember, getOrder, memberQuote, repPct } from "@/lib/orders";

const clean = (o: unknown, max = 4000) => { try { const s = JSON.stringify(o ?? {}); return s.length > max ? {} : JSON.parse(s); } catch { return {}; } };

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const m = await getMember(id);
  if (!m) return fail("Not found.", 404);
  const order = await getOrder(m.order_id);
  if (!order) return fail("Order not found.", 404);
  const isSelf = m.user_id === me.id, isOwner = order.owner_id === me.id, isStaff = me.role === "staff";
  if (!isSelf && !isOwner && !isStaff) return fail("You can’t change this member’s details.", 403);
  const b = await body<Record<string, unknown>>(req);
  const action = str(b.action, 40);
  const db = admin();
  if ((m.paid || ["in_production", "dispatched", "delivered"].includes(order.status)) && !isStaff && action !== "sizes")
    return fail("This order is paid or in production — message ZEON to change it.");

  switch (action) {
    case "design":
      await db.from("members").update({ design: clean(b.design) }).eq("id", id);
      return ok();
    case "accessories": {
      const acc: Record<string, number> = {};
      for (const [k, v] of Object.entries((b.accessories as Record<string, unknown>) || {})) { const q = Math.max(0, Math.min(50, Math.round(num(v)))); if (q) acc[k.slice(0, 30)] = q; }
      await db.from("members").update({ accessories: acc }).eq("id", id);
      return ok();
    }
    case "customisation": {
      const c = clean(b.customisation);
      if (order.kind === "group" && order.customisation?.lock) { /* rep-locked fields are kept by the client display */ }
      if (c.approved && !m.customisation?.approved) c.approved_at = new Date().toISOString();
      await db.from("members").update({ customisation: c }).eq("id", id);
      return ok();
    }
    case "sizes": {
      if (m.paid && !isStaff && ["in_production", "dispatched", "delivered"].includes(order.status)) return fail("Production has started — message ZEON to change sizes.");
      const sizes = clean(b.sizes);
      const submit = !!b.submit;
      const upd: Record<string, unknown> = { sizes };
      if (order.kind === "team") upd.status = submit ? "submitted" : "sized";
      else if (m.status === "profile" || m.status === "designing") upd.status = "sized";
      await db.from("members").update(upd).eq("id", id);
      if (isSelf) await db.from("profiles").update({ sizes }).eq("id", me.id);
      if (sizes?.method === "session" && sizes?.session) {
        await db.from("requests").insert({ kind: "measurement_session", user_id: me.id, order_id: order.id, name: m.full_name, contact: m.phone || m.email, message: `${sizes.session.when || ""} at ${sizes.session.where || ""}`.trim(), data: sizes.session });
      }
      return ok();
    }
    case "confirm": {
      // individualised / solo: lock in the amount and send to the representative
      const q = memberQuote(m, order.kind, repPct(order));
      await db.from("members").update({ amount: q.total, status: "submitted", sent_to_rep_at: new Date().toISOString() }).eq("id", id);
      if (order.kind === "solo" && order.status === "draft") await db.from("orders").update({ status: "awaiting_payment" }).eq("id", order.id);
      return ok({ amount: q.total });
    }
    case "remove":
      if (!isOwner && !isStaff) return fail("Only the admin or representative can remove a member.", 403);
      if (m.paid) return fail("This member has paid — ask ZEON to refund before removing them.");
      await db.from("members").delete().eq("id", id);
      return ok();
    default:
      return fail("Unknown action.");
  }
}
