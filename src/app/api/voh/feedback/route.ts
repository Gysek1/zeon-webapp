import { admin } from "@/lib/supabase/admin";
import { ok, fail, body, str } from "@/lib/http";
import { sessionOrOwner } from "@/lib/voh";

// "Did we get this right?" on the thank-you page.
export async function POST(req: Request) {
  const b = await body<Record<string, unknown>>(req);
  const s = await sessionOrOwner(b.id, b.token);
  if (!s) return fail("This conversation link has expired.", 401);
  const insights = { ...(s.insights || {}), participant_check: { right: b.right === "edit" ? "edit" : "yes", note: str(b.note, 2000), at: new Date().toISOString() } };
  await admin().from("voh_sessions").update({ insights }).eq("id", s.id);
  return ok();
}
