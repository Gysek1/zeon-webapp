import { admin } from "@/lib/supabase/admin";
import { ok, fail, body, str } from "@/lib/http";
import { sessionFor } from "@/lib/voh";
import { vohSystem } from "@/lib/claude";
import { generate, hasAI } from "@/lib/ai";
import { hashToken } from "@/lib/voh";

export const maxDuration = 60;

// One conversational turn: store what the participant said, get the AI researcher's next line.
export async function POST(req: Request) {
  const b = await body<Record<string, unknown>>(req);
  const s = await sessionFor(b.id, b.token);
  if (!s) return fail("This conversation link has expired. Please start again from the Voice of Healthcare page.", 401);
  if (s.status !== "in_progress") return fail("This conversation has ended.");
  if (!hasAI()) return fail("The AI researcher isn’t switched on yet. Please try the questionnaire or a field agent instead.", 503);
  const db = admin();
  const said = str(b.text, 3000);
  if (said) await db.from("voh_messages").insert({ session_id: s.id, role: "user", content: said });
  const { data: rows } = await db.from("voh_messages").select("role,content").eq("session_id", s.id).order("created_at").limit(200);
  const history = (rows || []) as { role: "user" | "assistant"; content: string }[];
  // Claude needs the conversation to start with a user turn and alternate.
  const msgs: { role: "user" | "assistant"; content: string }[] = [{ role: "user", content: "(The participant has joined the voice call and is ready. Begin the conversation.)" }];
  for (const m of history) {
    const last = msgs[msgs.length - 1];
    if (last.role === m.role) last.content += "\n" + m.content;
    else msgs.push({ role: m.role, content: m.content });
  }
  if (msgs[msgs.length - 1].role === "assistant") msgs.push({ role: "user", content: str(b.skip, 10) ? "(The participant asked to skip this question. Move on.)" : "(The participant stayed silent. Gently check in or move on.)" });
  try {
    let text = await generate({ system: vohSystem(s.participant), messages: msgs, maxTokens: 400, user: hashToken(s.user_id || s.id).slice(0, 64) });
    const sec = text.match(/^\s*\[S(\d)\]/);
    const section = sec ? Math.max(1, Math.min(7, parseInt(sec[1], 10))) : null;
    const end = /\[END\]\s*$/.test(text);
    text = text.replace(/^\s*\[S\d\]\s*/, "").replace(/\[END\]\s*$/, "").trim();
    if (text) await db.from("voh_messages").insert({ session_id: s.id, role: "assistant", content: text });
    return ok({ text, section, end });
  } catch (e) {
    console.error("voh turn", e);
    return fail("The AI researcher didn’t answer. Please try again in a moment.", 502);
  }
}
