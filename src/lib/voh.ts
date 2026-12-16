import "server-only";
import { createHash, randomBytes } from "crypto";
import { admin } from "./supabase/admin";
import { currentProfile } from "./auth";

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const newToken = () => randomBytes(24).toString("base64url");

export type VohSession = { id: string; token_hash: string; user_id: string | null; mode: string; participant: Record<string, string>; consent: Record<string, unknown>; status: string; summary: string | null; insights: Record<string, unknown>; duration_sec: number | null; created_at: string; completed_at: string | null };

/** Loads a session only if the caller holds its secret token. */
export async function sessionFor(id: unknown, token: unknown): Promise<VohSession | null> {
  if (typeof id !== "string" || typeof token !== "string" || !/^[0-9a-f-]{36}$/i.test(id) || token.length < 20) return null;
  const { data } = await admin().from("voh_sessions").select("*").eq("id", id).maybeSingle();
  if (!data || data.token_hash !== hashToken(token)) return null;
  return data as VohSession;
}

/** Token holder, or the signed-in participant the session belongs to. */
export async function sessionOrOwner(id: unknown, token: unknown): Promise<VohSession | null> {
  const s = await sessionFor(id, token);
  if (s) return s;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const me = await currentProfile();
  if (!me) return null;
  const { data } = await admin().from("voh_sessions").select("*").eq("id", id).maybeSingle();
  if (data && (data.user_id === me.id || me.role === "staff")) return data as VohSession;
  return null;
}

export const hasEleven = () => !!process.env.ELEVENLABS_API_KEY;
export const ELEVEN_VOICE = process.env.ELEVENLABS_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb";
export const ELEVEN_TTS_MODEL = process.env.ELEVENLABS_TTS_MODEL || "eleven_flash_v2_5";
export const ELEVEN_STT_MODEL = process.env.ELEVENLABS_STT_MODEL || "scribe_v2";
