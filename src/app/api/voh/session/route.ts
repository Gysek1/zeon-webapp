import { admin, hasSupabase } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str } from "@/lib/http";
import { hashToken, newToken, hasEleven } from "@/lib/voh";
import { hasAI, hasOpenAI } from "@/lib/ai";

// Starts a Voice of Healthcare session after consent. Returns a secret token the browser keeps.
export async function POST(req: Request) {
  if (!hasSupabase()) return fail("The research database isn’t connected yet.", 503);
  const b = await body<Record<string, unknown>>(req);
  const consent = (b.consent || {}) as Record<string, unknown>;
  const signature = str(consent.signature, 120);
  if (!consent.c1 || !consent.c2 || !consent.c3) return fail("Please tick the first three consent statements.");
  if (signature.length < 3) return fail("Type your full name to sign the consent.");
  const p = (b.participant || {}) as Record<string, unknown>;
  const participant: Record<string, string> = {};
  for (const k of ["name", "cadre", "stage", "institution", "itype", "state", "gender"]) { const v = str(p[k], 120); if (v) participant[k] = v; }
  if (!participant.name) participant.name = signature;
  const me = await currentProfile();
  const token = newToken();
  const mode = ["ai", "agent", "questionnaire"].includes(str(b.mode, 20)) ? str(b.mode, 20) : "ai";
  const { data, error } = await admin().from("voh_sessions").insert({
    token_hash: hashToken(token), user_id: me?.id || null, mode, participant,
    consent: { c1: !!consent.c1, c2: !!consent.c2, c3: !!consent.c3, c4: !!consent.c4, signature, signed_at: new Date().toISOString() },
  }).select("id").single();
  if (error || !data) return fail("We couldn’t start the session: " + (error?.message || ""), 500);
  return ok({ id: data.id, token, voice: hasEleven(), ai: hasAI(), live: hasOpenAI() });
}
