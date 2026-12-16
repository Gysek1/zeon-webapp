import { admin } from "@/lib/supabase/admin";
import { currentProfile, orderAccess } from "@/lib/auth";
import { ok, fail, body, str, num, isEmail } from "@/lib/http";
import { getOrder } from "@/lib/orders";

type DeptIn = { line?: string; name?: string; uniform_type?: string; colour?: string; users?: number; units?: number };
const clean = (o: unknown, max = 4000) => { try { const s = JSON.stringify(o ?? {}); return s.length > max ? {} : JSON.parse(s); } catch { return {}; } };

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const order = await getOrder(id);
  if (!order) return fail("Order not found.", 404);
  const access = await orderAccess(id, me);
  if (access !== "owner" && access !== "staff") return fail("Only the person who created this order can change it.", 403);
  const b = await body<Record<string, unknown>>(req);
  const action = str(b.action, 40);
  const db = admin();
  const locked = ["in_production", "dispatched", "delivered"].includes(order.status);

  switch (action) {
    case "setup": {
      if (locked && access !== "staff") return fail("Production has started — message ZEON to change the order.");
      const org_email = str(b.org_email, 200);
      if (org_email && !isEmail(org_email)) return fail("The organisation email doesn’t look right.");
      const upd: Record<string, unknown> = {
        title: str(b.title, 200) || order.title, institution_name: str(b.institution_name, 200) || order.institution_name, address: str(b.address, 400) || null,
        headcount: Math.max(1, Math.min(5000, Math.round(num(b.headcount, order.headcount)))), org_email: org_email || null,
        institution_type: str(b.institution_type, 20) || order.institution_type, institution_logo: str(b.institution_logo, 300) || order.institution_logo,
      };
      const dl = str(b.deadline, 20);
      if (dl) upd.deadline = /^\d{4}-\d{2}-\d{2}$/.test(dl) ? dl : null;
      await db.from("orders").update(upd).eq("id", id);
      if (order.kind === "team" && Array.isArray(b.departments)) {
        const incoming = (b.departments as (DeptIn & { id?: string })[]).slice(0, 80);
        const { data: existing } = await db.from("departments").select("id").eq("order_id", id);
        const keep = new Set(incoming.map((d) => d.id).filter(Boolean));
        const remove = (existing || []).map((d) => d.id).filter((x) => !keep.has(x));
        if (remove.length) await db.from("departments").delete().in("id", remove);
        for (let i = 0; i < incoming.length; i++) {
          const d = incoming[i];
          const row = { order_id: id, line: d.line === "ankara" ? "ankara" : "main", name: str(d.name, 120) || `Department ${i + 1}`, uniform_type: str(d.uniform_type, 60) || "Scrubs",
            colour: str(d.colour, 60) || "Navy Blue", users: Math.max(0, Math.min(5000, Math.round(num(d.users, 1)))), units: Math.max(0, Math.min(20, Math.round(num(d.units, 1)))), sort: i };
          if (d.id && keep.has(d.id)) await db.from("departments").update(row).eq("id", d.id).eq("order_id", id);
          else await db.from("departments").insert(row);
        }
      }
      return ok();
    }
    case "design":
      await db.from("orders").update({ design: clean(b.design) }).eq("id", id);
      return ok();
    case "accessories": {
      const acc: Record<string, number> = {};
      for (const [k, v] of Object.entries((b.accessories as Record<string, unknown>) || {})) { const q = Math.max(0, Math.min(5000, Math.round(num(v)))); if (q) acc[k.slice(0, 30)] = q; }
      await db.from("orders").update({ accessories: acc }).eq("id", id);
      return ok();
    }
    case "customisation": {
      const c = clean(b.customisation);
      if (c.approved && !order.customisation?.approved) c.approved_at = new Date().toISOString();
      await db.from("orders").update({ customisation: c }).eq("id", id);
      return ok();
    }
    case "request_boq":
      if (order.kind !== "team") return fail("Only admin team orders use a bill of quantities.");
      await db.from("orders").update({ boq: { ...order.boq, requested_at: new Date().toISOString() }, status: order.status === "collecting" || order.status === "draft" ? "review" : order.status }).eq("id", id);
      return ok();
    case "approve_boq":
      if (!order.boq?.total) return fail("ZEON hasn’t sent the bill of quantities yet.");
      await db.from("orders").update({ boq: { ...order.boq, approved_at: new Date().toISOString() }, status: ["draft", "collecting", "review"].includes(order.status) ? "awaiting_payment" : order.status }).eq("id", id);
      return ok();
    case "pay_plan":
      await db.from("orders").update({ pay_plan: b.plan === "full" ? "full" : "deposit" }).eq("id", id);
      return ok();
    case "rep_pct": {
      if (order.kind !== "group") return fail("Remuneration applies to individualised team orders.");
      const pct = Math.max(0, Math.min(15, num(b.pct)));
      await db.from("orders").update({ rep_pct: pct || null, rep_status: pct ? "proposed" : "none" }).eq("id", id);
      return ok();
    }
    case "extras": {
      const allowed = ["documentary_requested_at", "partnership_upload_id", "auto_reminders", "notifications"];
      const ex = { ...(order.extras || {}) } as Record<string, unknown>;
      for (const k of allowed) if (k in (b.extras as object || {})) ex[k] = (b.extras as Record<string, unknown>)[k];
      await db.from("orders").update({ extras: ex }).eq("id", id);
      if ((b.extras as Record<string, unknown>)?.documentary_requested_at) {
        await db.from("requests").insert({ kind: "documentary", user_id: me.id, order_id: id, name: me.full_name, contact: me.phone || me.email, message: `Documentary request for ${order.title}` });
      }
      return ok();
    }
    case "submit_solo": {
      if (order.kind !== "solo") return fail("Not an individual order.");
      await db.from("orders").update({ status: "awaiting_payment" }).eq("id", id);
      return ok();
    }
    default:
      return fail("Unknown action.");
  }
}
