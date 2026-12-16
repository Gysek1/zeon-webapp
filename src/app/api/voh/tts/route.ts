import { fail, body, str } from "@/lib/http";
import { sessionFor, hasEleven, ELEVEN_VOICE, ELEVEN_TTS_MODEL } from "@/lib/voh";

export const maxDuration = 60;

// Text-to-speech with ElevenLabs: returns MP3 audio for the AI researcher's line.
export async function POST(req: Request) {
  if (!hasEleven()) return fail("Voice isn’t switched on yet.", 503);
  const b = await body<Record<string, unknown>>(req);
  const s = await sessionFor(b.id, b.token);
  if (!s) return fail("This conversation link has expired.", 401);
  const text = str(b.text, 1200);
  if (!text) return fail("Nothing to say.");
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(ELEVEN_VOICE)}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY!, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: ELEVEN_TTS_MODEL, voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
  });
  if (!r.ok || !r.body) { console.error("tts", r.status, await r.text().catch(() => "")); return fail("Voice unavailable.", 502); }
  return new Response(r.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
