import { admin, hasSupabase } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str } from "@/lib/http";
import { RESEARCH_QS } from "@/lib/data";

// Anonymous quick research answers from the pop-up.
export async function POST(req: Request) {
  if (!hasSupabase()) return ok({ saved: false });
  const b = await body<Record<string, unknown>>(req);
  const question = str(b.question, 300), answer = str(b.answer, 200);
  const known = RESEARCH_QS.find(([q]) => q === question);
  if (!known || !known[1].includes(answer)) return fail("Unknown answer.");
  const me = await currentProfile();
  await admin().from("research_answers").insert({ user_id: me?.id || null, question, answer, context: str(b.context, 100) || null });
  return ok();
}
