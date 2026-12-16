import "server-only";
import { admin } from "./supabase/admin";
import { instCode } from "./institutions";
import { ACCESSORIES, PACKING, DELIVERY, VAT, DEPOSIT_SHARE, priceFor, PRICE_SETS } from "./data";

export type Department = { id: string; order_id: string; line: "main" | "ankara"; name: string; uniform_type: string; colour: string; users: number; units: number; sort: number };
export type Member = {
  id: string; order_id: string; user_id: string | null; department_id: string | null; sub_id: string | null; full_name: string | null; email: string | null; phone: string | null;
  department_name: string | null; details: Record<string, string>; status: "profile" | "designing" | "sized" | "submitted"; sizes: Sizes; design: Design; customisation: Custom;
  accessories: Record<string, number>; amount: number; paid: boolean; sent_to_rep_at: string | null; created_at: string; updated_at: string;
};
export type Sizes = { sex?: "f" | "m"; size?: string; fit?: string; method?: "preset" | "manual" | "session"; measurements?: Record<string, string>; session?: { where?: string; when?: string } };
export type Design = { fork?: "upd" | "sfc"; sets?: number; setType?: string; colours?: string; fabric?: string; desc?: string; sketch?: { neck?: string; slv?: string; pock?: string; fit?: string; colour?: string; saved?: boolean } };
export type Custom = { ctype?: "emb" | "vel" | "tag"; logo?: string; logo_on?: boolean; text_on?: boolean; place?: string; font?: string; thread?: string; l1?: string; l2?: string; rules?: Record<string, string>; lock?: boolean; approved?: boolean; approved_at?: string };
export type Order = {
  id: string; code: string; pid: string | null; kind: "team" | "group" | "solo"; owner_id: string; title: string; institution_name: string | null; institution_type: string | null;
  institution_logo: string | null; address: string | null; headcount: number; org_email: string | null; deadline: string | null;
  status: "draft" | "collecting" | "review" | "awaiting_payment" | "in_production" | "dispatched" | "delivered" | "cancelled";
  payment_status: "unpaid" | "deposit_paid" | "paid"; pay_plan: "deposit" | "full"; design: Design; customisation: Custom; accessories: Record<string, number>;
  boq: { requested_at?: string; upload_id?: string; name?: string; uploaded_at?: string; approved_at?: string; total?: number; note?: string };
  stage: number; eta: string | null; rep_pct: number | null; rep_status: "none" | "proposed" | "approved" | "declined"; extras: Record<string, unknown>; created_at: string; updated_at: string;
};
export type Upload = { id: string; order_id: string | null; member_id: string | null; uploaded_by: string | null; kind: string; path: string; name: string; size: number | null; mime: string | null; created_at: string };
export type Payment = { id: string; order_id: string; member_id: string | null; payer_id: string | null; kind: "deposit" | "balance" | "full"; amount: number; reference: string | null; proof_upload_id: string | null; status: "submitted" | "confirmed" | "rejected"; note: string | null; reviewed_at: string | null; created_at: string };
export type Update = { id: string; order_id: string; stage: number; note: string | null; delayed: boolean; eta: string | null; created_at: string };

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await admin().from("orders").select("*").eq("id", id).maybeSingle();
  return (data as Order) ?? null;
}
export async function getOrderByCode(code: string): Promise<Order | null> {
  const { data } = await admin().from("orders").select("*").eq("code", code.trim().toUpperCase()).maybeSingle();
  return (data as Order) ?? null;
}
export async function getOrderFull(id: string) {
  const order = await getOrder(id);
  if (!order) return null;
  const db = admin();
  const [deps, mems, ups, pays, upd] = await Promise.all([
    db.from("departments").select("*").eq("order_id", id).order("line").order("sort"),
    db.from("members").select("*").eq("order_id", id).order("created_at"),
    db.from("uploads").select("*").eq("order_id", id).order("created_at"),
    db.from("payments").select("*").eq("order_id", id).order("created_at"),
    db.from("production_updates").select("*").eq("order_id", id).order("created_at"),
  ]);
  return {
    order,
    departments: (deps.data || []) as Department[],
    members: (mems.data || []) as Member[],
    uploads: (ups.data || []) as Upload[],
    payments: (pays.data || []) as Payment[],
    updates: (upd.data || []) as Update[],
  };
}
export type OrderFull = NonNullable<Awaited<ReturnType<typeof getOrderFull>>>;

export async function getMember(id: string): Promise<Member | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await admin().from("members").select("*").eq("id", id).maybeSingle();
  return (data as Member) ?? null;
}

// ---------- codes ----------
const yymm = () => { const d = new Date(); return String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0"); };

export async function newOrderCode(kind: string, institution: string, headcount: number) {
  const inst = kind === "solo" ? "IND" : instCode(institution || "ZEON");
  const base = `ZN-${inst}-${yymm()}`;
  let n = kind === "solo" ? Math.floor(100 + Math.random() * 900) : Math.max(1, Math.min(999, headcount));
  for (let i = 0; i < 50; i++) {
    const code = `${base}-${String(n).padStart(3, "0")}`;
    const { data } = await admin().from("orders").select("id").eq("code", code).maybeSingle();
    if (!data) return code;
    n = (n % 999) + 1;
  }
  return `${base}-${Date.now().toString().slice(-4)}`;
}
export const newPid = (code: string) => code.replace(/^ZN-([A-Z]{3})-(\d{4})-.*$/, (_m, a, b) => `PID-${a}-${b}-${Math.floor(1000 + Math.random() * 9000)}`);

// ---------- money ----------
export function teamEstimate(departments: Department[], accessories: Record<string, number> = {}) {
  let garments = 0, gar = 0;
  for (const d of departments) { const q = (d.users || 0) * (d.units || 0); garments += q; gar += q * priceFor(d.uniform_type); }
  const pack = garments * PACKING;
  let acc = 0;
  for (const a of ACCESSORIES) acc += (accessories[a.key] || 0) * a.lo;
  const sub = gar + pack + (garments ? DELIVERY : 0) + acc;
  const vat = sub * VAT;
  return { garments, gar, pack, del: garments ? DELIVERY : 0, acc, sub, vat, total: Math.round(sub + vat) };
}

/** What the admin pays: the BOQ total once ZEON has issued it, otherwise nothing is payable yet. */
export function teamPayable(order: Order, payments: Payment[]) {
  const total = Math.round(order.boq?.total || 0);
  const deposit = Math.round(total * DEPOSIT_SHARE);
  const confirmed = payments.filter((p) => p.status === "confirmed" && !p.member_id).reduce((s, p) => s + Number(p.amount), 0);
  const pending = payments.filter((p) => p.status === "submitted" && !p.member_id).reduce((s, p) => s + Number(p.amount), 0);
  return { total, deposit, balance: total - deposit, confirmed, pending, outstanding: Math.max(0, total - confirmed) };
}

export const DELIVERY_SHARE_GROUP = 500;
export const DELIVERY_SOLO = 2500;
export const ADDONS: Record<string, number> = { vel: 2500, tag: 3500 };

/** A wearer's own order (individualised team orders and solo orders). */
export function memberQuote(m: Pick<Member, "design" | "customisation" | "accessories">, kind: Order["kind"], repPct = 0) {
  const sets = Math.max(1, Math.min(20, Number(m.design?.sets) || 1));
  const set = PRICE_SETS.find((p) => p.key === (m.design?.setType || "std")) || PRICE_SETS[0];
  const per = Math.round(set.per * (1 + (repPct || 0) / 100));
  const lines: [string, number][] = [[`${set.item} × ${sets}`, per * sets], [`Packing & name label × ${sets}`, PACKING * sets]];
  const addon = ADDONS[m.customisation?.ctype || ""] || 0;
  if (addon) lines.push([m.customisation?.ctype === "vel" ? "Velcro patch" : "Metal name tag", addon]);
  for (const a of ACCESSORIES) { const q = m.accessories?.[a.key] || 0; if (q > 0) lines.push([`${a.name} × ${q} (from)`, q * a.lo]); }
  lines.push([kind === "solo" ? "Delivery within Nigeria" : "Delivery share", kind === "solo" ? DELIVERY_SOLO : DELIVERY_SHARE_GROUP]);
  const sub = lines.reduce((s, [, v]) => s + v, 0);
  const vat = Math.round(sub * VAT);
  lines.push(["VAT 7.5%", vat]);
  return { sets, set, per, lines, total: sub + vat };
}

export const repPct = (o: Order) => (o.kind === "group" && o.rep_status === "approved" ? Number(o.rep_pct) || 0 : 0);

// ---------- helpers ----------
export const fmtDate = (s?: string | null, withTime = false) => {
  if (!s) return "—";
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleString("en-GB", withTime ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" } : { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
};

export const kindLabel = (k: Order["kind"]) => (k === "team" ? "Admin team order" : k === "group" ? "Individualised team order" : "Individual order");
export const statusLabel: Record<Order["status"], string> = {
  draft: "Draft", collecting: "Collecting details", review: "In review", awaiting_payment: "Awaiting payment", in_production: "In production", dispatched: "Dispatched", delivered: "Delivered", cancelled: "Cancelled",
};

export function memberCounts(members: Member[]) {
  const profiles: Record<string, number> = {}, measured: Record<string, number> = {};
  for (const m of members) {
    if (m.department_id) {
      profiles[m.department_id] = (profiles[m.department_id] || 0) + 1;
      if (m.status === "submitted") measured[m.department_id] = (measured[m.department_id] || 0) + 1;
    }
  }
  return { profiles, measured, total: members.length, submitted: members.filter((m) => m.status === "submitted").length, paid: members.filter((m) => m.paid).length };
}
