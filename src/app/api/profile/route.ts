import { admin } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str } from "@/lib/http";

// Updates the signed-in person's own profile details.
export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const b = await body<Record<string, unknown>>(req);
  const details: Record<string, string> = { ...(me.details as Record<string, string>) };
  for (const [k, v] of Object.entries((b.details as Record<string, unknown>) || {}).slice(0, 20)) details[k.slice(0, 30)] = str(v, 200);
  const upd: Record<string, unknown> = { full_name: str(b.full_name, 120) || me.full_name, phone: str(b.phone, 40) || me.phone, details };
  if (b.sizes && typeof b.sizes === "object") { const s = JSON.stringify(b.sizes); if (s.length < 3000) upd.sizes = JSON.parse(s); }
  await admin().from("profiles").update(upd).eq("id", me.id);
  return ok();
}
