import { currentProfile, orderAccess } from "@/lib/auth";
import { getOrderFull } from "@/lib/orders";
import { CADRE_LABEL } from "@/lib/data";

const esc = (v: unknown) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await currentProfile();
  const acc = me ? await orderAccess(id, me) : null;
  if (acc !== "owner" && acc !== "staff") return new Response("Not allowed", { status: 403 });
  const full = await getOrderFull(id);
  if (!full) return new Response("Not found", { status: 404 });
  const head = ["Name", "Sub-ID", "Department", "Cadre", "Email", "WhatsApp", "Sex", "Size", "Fit", "Chest", "Waist", "Hip", "Shoulder", "Top length", "Sleeve", "Trouser length", "Embroidery line 1", "Embroidery line 2", "Status", "Amount", "Paid"];
  const rows = full.members.map((m) => {
    const ms = m.sizes?.measurements || {};
    return [m.full_name, m.sub_id, m.department_name, CADRE_LABEL[m.details?.cadre] || m.details?.cadre, m.email, m.phone, m.sizes?.sex, m.sizes?.size, m.sizes?.fit, ms.chest, ms.waist, ms.hip, ms.shoulder, ms.tlen, ms.sleeve, ms.trlen,
      m.customisation?.l1, m.customisation?.l2, m.status, m.amount, m.paid ? "yes" : "no"];
  });
  const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${full.order.code}-roster.csv"` } });
}
