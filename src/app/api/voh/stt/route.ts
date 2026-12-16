import { ok, fail } from "@/lib/http";
import { sessionFor, hasEleven, ELEVEN_STT_MODEL } from "@/lib/voh";

export const maxDuration = 60;

// Speech-to-text with ElevenLabs. The browser sends one recorded answer at a time.
export async function POST(req: Request) {
  if (!hasEleven()) return fail("Voice isn’t switched on yet — please type your answer.", 503);
  let form: FormData;
  try { form = await req.formData(); } catch { return fail("No audio received."); }
  const s = await sessionFor(form.get("id"), form.get("token"));
  if (!s) return fail("This conversation link has expired.", 401);
  const audio = form.get("audio");
  if (!(audio instanceof Blob) || audio.size < 800) return fail("I didn’t catch that — please try again.");
  if (audio.size > 4 * 1024 * 1024) return fail("That answer was too long to send at once. Please answer in shorter parts.");
  const out = new FormData();
  out.append("model_id", ELEVEN_STT_MODEL);
  out.append("file", audio, "answer." + (audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : "webm"));
  out.append("tag_audio_events", "false");
  try {
    const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY! }, body: out });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.error("stt", r.status, j); return fail("I couldn’t hear that clearly. Please try again or type your answer.", 502); }
    return ok({ text: String(j.text || "").trim() });
  } catch (e) {
    console.error("stt", e);
    return fail("Voice service unavailable — please type your answer.", 502);
  }
}
