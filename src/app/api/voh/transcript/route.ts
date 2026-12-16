import { admin } from "@/lib/supabase/admin";
import { ok, fail, body } from "@/lib/http";
import { sessionOrOwner } from "@/lib/voh";

export async function POST(req: Request) {
  const b = await body<Record<string, unknown>>(req);
  const s = await sessionOrOwner(b.id, b.token);
  if (!s) return fail("Not found.", 404);
  const { data } = await admin().from("voh_messages").select("role,content,created_at").eq("session_id", s.id).order("created_at");
  return ok({ messages: data || [], session: { status: s.status, insights: s.insights, summary: s.summary, duration_sec: s.duration_sec, participant: { name: s.participant?.name || "" } } });
}
