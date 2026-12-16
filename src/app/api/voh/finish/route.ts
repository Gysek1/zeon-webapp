import { admin } from "@/lib/supabase/admin";
import { ok, fail, body } from "@/lib/http";
import { sessionOrOwner } from "@/lib/voh";
import { claude, hasClaude, MAIN_MODEL, VOH_SUMMARY_SYSTEM, textOf } from "@/lib/claude";

export const maxDuration = 60;

// Ends the conversation, writes a summary for the participant and the research team, and awards points.
export async function POST(req: Request) {
  const b = await body<Record<string, unknown>>(req);
  const s = await sessionOrOwner(b.id, b.token);
  if (!s) return fail("This conversation link has expired.", 401);
  const db = admin();
  if (s.status === "completed") return ok({ insights: s.insights, summary: s.summary });
  const { data: rows } = await db.from("voh_messages").select("role,content").eq("session_id", s.id).order("created_at");
  const msgs = (rows || []) as { role: string; content: string }[];
  const userTurns = msgs.filter((m) => m.role === "user").length;
  const duration = Math.round((Date.now() - new Date(s.created_at).getTime()) / 1000);
  let insights: Record<string, unknown> = {}, summary: string | null = null;
  if (hasClaude() && userTurns >= 2) {
    const transcript = msgs.map((m) => `${m.role === "assistant" ? "ZEON AI" : "Participant"}: ${m.content}`).join("\n").slice(-60000);
    try {
      const r = await claude().messages.create({ model: MAIN_MODEL, max_tokens: 1200, system: VOH_SUMMARY_SYSTEM, messages: [{ role: "user", content: transcript }] });
      const raw = textOf(r).replace(/^```(json)?|```$/g, "").trim();
      insights = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
      summary = typeof insights.summary === "string" ? insights.summary : null;
    } catch (e) { console.error("voh summary", e); }
  }
  const status = userTurns >= 2 ? "completed" : "abandoned";
  await db.from("voh_sessions").update({ status, insights, summary, duration_sec: duration, completed_at: new Date().toISOString() }).eq("id", s.id);
  let points = 0;
  if (status === "completed" && s.user_id && userTurns >= 6) {
    const reason = `Voice of Healthcare · ${s.id}`;
    const { data: had } = await db.from("points_ledger").select("id").eq("user_id", s.user_id).eq("reason", reason).maybeSingle();
    if (!had) { await db.from("points_ledger").insert({ user_id: s.user_id, delta: 200, reason }); points = 200; }
  }
  return ok({ insights, summary, points, duration, status });
}
