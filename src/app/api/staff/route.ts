import { admin } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str, num } from "@/lib/http";
import { getOrder, newPid } from "@/lib/orders";
import { stagesFor } from "@/lib/data";

export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me || me.role !== "staff") return fail("ZEON staff only.", 403);
  const b = await body<Record<string, unknown>>(req);
  const action = str(b.action, 40);
  const db = admin();
  const now = new Date().toISOString();

  const log = (order_id: string, stage: number, note: string, delayed = false, eta: string | null = null) =>
    db.from("production_updates").insert({ order_id, stage, note, delayed, eta, created_by: me.id });

  switch (action) {
    case "confirm_payment":
    case "reject_payment": {
      const { data: p } = await db.from("payments").select("*").eq("id", str(b.payment_id, 40)).maybeSingle();
      if (!p) return fail("Payment not found.", 404);
      if (p.status !== "submitted") return fail("This payment was already reviewed.");
      const order = await getOrder(p.order_id);
      if (!order) return fail("Order not found.", 404);
      if (action === "reject_payment") {
        await db.from("payments").update({ status: "rejected", note: str(b.note, 500) || "We couldn’t find this transfer. Please check and upload the receipt again.", reviewed_by: me.id, reviewed_at: now }).eq("id", p.id);
        return ok();
      }
      await db.from("payments").update({ status: "confirmed", reviewed_by: me.id, reviewed_at: now }).eq("id", p.id);
      const pid = order.pid || newPid(order.code);
      const st = stagesFor(order.kind);
      if (p.member_id) {
        await db.from("members").update({ paid: true }).eq("id", p.member_id);
        if (p.payer_id) await db.from("points_ledger").insert({ user_id: p.payer_id, delta: 100, reason: `Order paid in full · ${order.code}` });
        if (order.kind === "solo") {
          await db.from("orders").update({ pid, payment_status: "paid", status: "in_production", stage: Math.max(order.stage, 1) }).eq("id", order.id);
          await log(order.id, 1, "Payment confirmed — production is unlocked.");
        }
        return ok();
      }
      if (p.kind === "balance") {
        const bp = st.indexOf("Balance paid");
        const reached = order.stage >= bp - 1; // packaging finished
        await db.from("orders").update({ payment_status: "paid", ...(reached ? { stage: Math.max(order.stage, bp) } : {}) }).eq("id", order.id);
        await log(order.id, reached ? bp : order.stage, "Balance received — the order is released for dispatch once packing finishes.");
      } else {
        await db.from("orders").update({ pid, payment_status: p.kind === "full" ? "paid" : "deposit_paid", status: "in_production", stage: Math.max(order.stage, 1) }).eq("id", order.id);
        await log(order.id, 1, p.kind === "full" ? "Paid in full — production unlocked. Free branded accessory per wearer." : "70% deposit received — production unlocked.");
        if (p.kind === "full" && p.payer_id) await db.from("points_ledger").insert({ user_id: p.payer_id, delta: 100, reason: `Order paid in full · ${order.code}` });
      }
      return ok();
    }
    case "upload_boq": {
      const order = await getOrder(str(b.order_id, 40));
      if (!order) return fail("Order not found.", 404);
      const total = Math.round(num(b.total));
      if (total < 1000) return fail("Enter the BOQ contract total in Naira.");
      const uploadId = str(b.upload_id, 40);
      let name = order.boq?.name;
      if (uploadId) {
        const { data: u } = await db.from("uploads").select("id,name").eq("id", uploadId).maybeSingle();
        if (!u) return fail("Upload the BOQ file first.");
        await db.from("uploads").update({ order_id: order.id }).eq("id", uploadId);
        name = u.name;
      }
      await db.from("orders").update({ boq: { ...order.boq, upload_id: uploadId || order.boq?.upload_id, name, total, note: str(b.note, 500), uploaded_at: now, approved_at: null } }).eq("id", order.id);
      return ok();
    }
    case "set_stage": {
      const order = await getOrder(str(b.order_id, 40));
      if (!order) return fail("Order not found.", 404);
      const st = stagesFor(order.kind);
      const stage = Math.max(0, Math.min(st.length - 1, Math.round(num(b.stage))));
      const eta = str(b.eta, 20);
      const delayed = !!b.delayed;
      const note = str(b.note, 600) || (delayed ? "" : `${st[stage]} complete.`);
      if (delayed && !note) return fail("Write the reason customers will see.");
      if ((st[stage] === "Dispatched" || st[stage] === "Balance paid") && order.kind === "team" && order.payment_status !== "paid") return fail("No full payment, no dispatch — the balance hasn’t been confirmed.");
      const upd: Record<string, unknown> = { stage };
      if (/^\d{4}-\d{2}-\d{2}$/.test(eta)) upd.eta = eta;
      if (st[stage] === "Dispatched") upd.status = "dispatched";
      if (st[stage] === "Delivered") upd.status = "delivered";
      await db.from("orders").update(upd).eq("id", order.id);
      await log(order.id, stage, note, delayed, /^\d{4}-\d{2}-\d{2}$/.test(eta) ? eta : null);
      return ok();
    }
    case "release_team": {
      const order = await getOrder(str(b.order_id, 40));
      if (!order || order.kind !== "group") return fail("Not an individualised team order.");
      const pid = order.pid || newPid(order.code);
      await db.from("orders").update({ pid, status: "in_production", payment_status: "paid", stage: Math.max(order.stage, 2) }).eq("id", order.id);
      await log(order.id, 2, "Team released — production starts for every member who has paid.");
      return ok();
    }
    case "rep_decision": {
      const order = await getOrder(str(b.order_id, 40));
      if (!order) return fail("Order not found.", 404);
      const decision = b.decision === "declined" ? "declined" : "approved";
      const pct = Math.max(0, Math.min(15, num(b.pct, Number(order.rep_pct) || 0)));
      await db.from("orders").update({ rep_status: decision, rep_pct: pct || null, extras: { ...(order.extras || {}), rep_called_at: now } }).eq("id", order.id);
      return ok();
    }
    case "designer_status": {
      const status = str(b.status, 20);
      if (!["new", "contacted", "proof_sent", "done"].includes(status)) return fail("Unknown status.");
      await db.from("designer_requests").update({ status }).eq("id", str(b.id, 40));
      return ok();
    }
    case "request_status": {
      const status = str(b.status, 20);
      if (!["new", "in_progress", "done"].includes(status)) return fail("Unknown status.");
      await db.from("requests").update({ status }).eq("id", str(b.id, 40));
      return ok();
    }
    case "voh_review": {
      const { data: s } = await db.from("voh_sessions").select("insights").eq("id", str(b.id, 40)).maybeSingle();
      if (!s) return fail("Session not found.", 404);
      await db.from("voh_sessions").update({ insights: { ...(s.insights || {}), reviewed_by: me.full_name, reviewed_at: now } }).eq("id", str(b.id, 40));
      return ok();
    }
    default:
      return fail("Unknown action.");
  }
}
