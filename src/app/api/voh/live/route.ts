import OpenAI from "openai";
import { admin } from "@/lib/supabase/admin";
import { ok, fail, body } from "@/lib/http";
import { sessionFor, hashToken } from "@/lib/voh";
import { openai, hasOpenAI, OPENAI_LIVE, OPENAI_VOICE } from "@/lib/ai";
import { vohLiveInstructions, vohLiveInput } from "@/lib/voh-live";

export const maxDuration = 30;

// Starts the live GPT-Live voice call. The browser sends its WebRTC offer; our key stays on the server
// and the browser gets back only the answer. Its data channel may only close the call and mute its mic.
export async function POST(req: Request) {
  const b = await body<Record<string, unknown>>(req);
  const s = await sessionFor(b.id, b.token);
  if (!s) return fail("This conversation link has expired. Please start again from the Voice of Healthcare page.", 401);
  if (s.status !== "in_progress") return fail("This conversation has ended.");
  if (!hasOpenAI()) return fail("Live voice isn’t switched on yet.", 503);
  const sdp = typeof b.sdp === "string" ? b.sdp : "";
  if (!sdp.startsWith("v=0") || sdp.length > 30000) return fail("Your browser sent an unusable connection request.");

  const { data: rows } = await admin().from("voh_messages").select("role,content").eq("session_id", s.id).order("created_at").limit(300);
  const history = (rows || []) as { role: "user" | "assistant"; content: string }[];
  try {
    const live = await openai().live.create({
      session: {
        model: OPENAI_LIVE,
        instructions: vohLiveInstructions(s.participant),
        input: vohLiveInput(history, s.participant) as never,
        audio: { output: { voice: OPENAI_VOICE } },
        safety_identifier: hashToken(s.user_id || s.id).slice(0, 64),
        client: {
          data_channel: {
            allowed_client_events: ["session.close", "session.input_audio.mute", "session.input_audio.unmute"],
            allowed_server_events: ["session.started", "session.closed", "session.paused", "session.resumed", "session.input_transcript.delta", "session.output_transcript.delta", "error", "info"].map((type) => ({ type })),
          },
        },
      },
      transport: { type: "webrtc", sdp },
    });
    return ok({ sdp: live.transport.sdp });
  } catch (e) {
    console.error("voh live", e instanceof OpenAI.APIError ? `${e.status} ${e.message}` : e);
    return fail("Live voice couldn’t connect right now.", 502);
  }
}
