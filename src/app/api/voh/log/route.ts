import { admin } from "@/lib/supabase/admin";
import { ok, fail, body, str } from "@/lib/http";
import { sessionFor } from "@/lib/voh";

// Saves one finished turn of a live voice call (the browser receives the transcript as it is spoken).
export async function POST(req: Request) {
  const b = await body<Record<string, unknown>>(req);
  const s = await sessionFor(b.id, b.token);
  if (!s) return fail("This conversation link has expired.", 401);
  if (s.status !== "in_progress") return fail("This conversation has ended.");
  const role = b.role === "assistant" ? "assistant" : b.role === "user" ? "user" : "";
  const content = str(b.content, 4000);
  if (!role || !content) return fail("Nothing to save.");
  const { error } = await admin().from("voh_messages").insert({ session_id: s.id, role, content });
  if (error) return fail("Couldn’t save that part of the conversation.", 500);
  return ok();
}
