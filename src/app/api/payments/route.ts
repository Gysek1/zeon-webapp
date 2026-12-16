import { admin } from "@/lib/supabase/admin";
import { currentProfile, orderAccess } from "@/lib/auth";
import { ok, fail, body, str } from "@/lib/http";
import { getOrder, getMember, teamPayable } from "@/lib/orders";
import type { Payment } from "@/lib/orders";

// Bank transfer: the payer sends the money, then uploads proof here. ZEON staff confirm it.
export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const b = await body<Record<string, unknown>>(req);
  const order = await getOrder(str(b.order_id, 40));
  if (!order) return fail("Order not found.", 404);
  const db = admin();
  const reference = str(b.reference, 120);
  const uploadId = str(b.upload_id, 40);
  if (!uploadId) return fail("Please attach your transfer receipt or screenshot.");
  const { data: up } = await db.from("uploads").select("id,order_id,kind").eq("id", uploadId).maybeSingle();
  if (!up || up.order_id !== order.id || up.kind !== "payment_proof") return fail("Please attach your transfer receipt again.");

  const memberId = str(b.member_id, 40);
  if (memberId) {
    const m = await getMember(memberId);
    if (!m || m.order_id !== order.id) return fail("Not found.", 404);
    if (m.user_id !== me.id && me.role !== "staff") return fail("You can only pay for your own order.", 403);
    if (m.paid) return fail("This order is already paid.");
    if (!m.amount) return fail("Confirm your order first so we can work out the total.");
    const { data: open } = await db.from("payments").select("id").eq("member_id", m.id).eq("status", "submitted").maybeSingle();
    if (open) return fail("Your payment proof is already with ZEON for confirmation.");
    await db.from("payments").insert({ order_id: order.id, member_id: m.id, payer_id: me.id, kind: "full", amount: m.amount, reference: reference || null, proof_upload_id: uploadId });
    return ok();
  }

  const acc = await orderAccess(order.id, me);
  if (acc !== "owner" && acc !== "staff") return fail("Only the admin can pay for this order.", 403);
  if (order.kind !== "team") return fail("Each member pays for their own order.");
  if (!order.boq?.approved_at) return fail("Approve the bill of quantities first.");
  const { data: pays } = await db.from("payments").select("*").eq("order_id", order.id);
  const p = teamPayable(order, (pays || []) as Payment[]);
  if (p.pending > 0) return fail("A payment is already waiting for ZEON’s confirmation.");
  const kind = str(b.kind, 10);
  let amount = 0;
  if (p.confirmed === 0) amount = kind === "full" ? p.total : p.deposit;
  else amount = p.outstanding;
  if (amount <= 0) return fail("Nothing left to pay on this order.");
  const pkind = p.confirmed === 0 ? (kind === "full" ? "full" : "deposit") : "balance";
  await db.from("payments").insert({ order_id: order.id, payer_id: me.id, kind: pkind, amount, reference: reference || null, proof_upload_id: uploadId });
  if (pkind !== "balance") await db.from("orders").update({ pay_plan: pkind === "full" ? "full" : "deposit" }).eq("id", order.id);
  return ok({ amount });
}
