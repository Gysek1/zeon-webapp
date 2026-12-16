import { admin } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str, num, isEmail } from "@/lib/http";
import { newOrderCode } from "@/lib/orders";

type DeptIn = { line?: string; name?: string; uniform_type?: string; colour?: string; users?: number; units?: number };

export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const b = await body<Record<string, unknown>>(req);
  const kind = str(b.kind, 10);
  if (!["team", "group", "solo"].includes(kind)) return fail("Unknown order type.");
  const title = str(b.title, 200) || (kind === "solo" ? `${me.full_name || "My"} order` : "");
  if (!title) return fail(kind === "group" ? "Please name your team, organisation or class." : "Please enter the name of the hospital or department.");
  const institution = str(b.institution_name, 200) || (kind === "solo" ? "" : title);
  const headcount = Math.max(1, Math.min(5000, Math.round(num(b.headcount, 1))));
  const org_email = str(b.org_email, 200);
  if (org_email && !isEmail(org_email)) return fail("The organisation email doesn’t look right.");
  const deadline = str(b.deadline, 20) || null;
  const code = await newOrderCode(kind, institution, headcount);
  const { data: order, error } = await admin().from("orders").insert({
    code, kind, owner_id: me.id, title, institution_name: institution || null, institution_type: str(b.institution_type, 20) || null,
    institution_logo: str(b.institution_logo, 300) || null, address: str(b.address, 400) || null, headcount, org_email: org_email || null,
    deadline: deadline && /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null,
    status: kind === "solo" ? "draft" : "collecting",
  }).select("*").single();
  if (error || !order) return fail("We couldn’t save your order: " + (error?.message || "unknown error"), 500);
  if (kind === "team" && Array.isArray(b.departments)) {
    const rows = (b.departments as DeptIn[]).slice(0, 80).map((d, i) => ({
      order_id: order.id, line: d.line === "ankara" ? "ankara" : "main", name: str(d.name, 120) || `Department ${i + 1}`, uniform_type: str(d.uniform_type, 60) || "Scrubs",
      colour: str(d.colour, 60) || "Navy Blue", users: Math.max(0, Math.min(5000, Math.round(num(d.users, 1)))), units: Math.max(0, Math.min(20, Math.round(num(d.units, 1)))), sort: i,
    })).filter((d) => d.name);
    if (rows.length) await admin().from("departments").insert(rows);
  }
  let memberId: string | undefined;
  if (kind === "solo") {
    const { data: m } = await admin().from("members").insert({ order_id: order.id, user_id: me.id, full_name: me.full_name, email: me.email, phone: me.phone, sub_id: `${code}-M01`, status: "designing", details: me.details || {} }).select("id").single();
    memberId = m?.id;
  }
  // remember organisation details on the profile
  if (kind !== "solo") await admin().from("profiles").update({ org_name: me.org_name || institution || title, org_email: me.org_email || org_email || null }).eq("id", me.id);
  return ok({ id: order.id, code, memberId });
}
