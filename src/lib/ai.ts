import "server-only";
import OpenAI from "openai";
import { claude, hasClaude, FAST_MODEL, MAIN_MODEL, textOf } from "./claude";

// One place that decides which AI answers: OpenAI when OPENAI_API_KEY is set, otherwise Claude.
let _o: OpenAI | null = null;
export const hasOpenAI = () => !!process.env.OPENAI_API_KEY;
export const hasAI = () => hasOpenAI() || hasClaude();
export function openai() {
  if (!_o) _o = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _o;
}

export const OPENAI_FAST = process.env.OPENAI_MODEL_FAST || "gpt-6-luna"; // Kemi
export const OPENAI_MAIN = process.env.OPENAI_MODEL || "gpt-6.2-sol"; // interview (typed) + summaries
export const OPENAI_LIVE = process.env.OPENAI_LIVE_MODEL || "gpt-live-1.1"; // Voice of Healthcare live voice
export const OPENAI_VOICE = process.env.OPENAI_LIVE_VOICE || "marin";
const EFFORT = (process.env.OPENAI_REASONING_EFFORT || "low") as "none" | "minimal" | "low" | "medium" | "high";

export type ChatMsg = { role: "user" | "assistant"; content: string };

/** Plain text reply from whichever AI is switched on. Claude needs messages that start with a user turn and alternate. */
export async function generate(o: { system: string; messages: ChatMsg[]; fast?: boolean; maxTokens?: number; user?: string }): Promise<string> {
  if (hasOpenAI()) {
    const base = {
      model: o.fast ? OPENAI_FAST : OPENAI_MAIN,
      instructions: o.system,
      input: o.messages.map((m) => ({ role: m.role, content: m.content })),
      // reasoning models spend part of this budget thinking before they answer
      max_output_tokens: Math.max(2000, (o.maxTokens || 500) * 4),
      store: false,
      ...(o.user ? { safety_identifier: o.user } : {}),
    };
    try {
      const r = await openai().responses.create({ ...base, reasoning: { effort: EFFORT } });
      return (r.output_text || "").trim();
    } catch (e) {
      // a model that doesn't take this reasoning setting: ask again without it
      if (e instanceof OpenAI.APIError && e.status === 400 && /reasoning|effort/i.test(e.message)) {
        const r = await openai().responses.create(base);
        return (r.output_text || "").trim();
      }
      throw e;
    }
  }
  const r = await claude().messages.create({ model: o.fast ? FAST_MODEL : MAIN_MODEL, max_tokens: o.maxTokens || 500, system: o.system, messages: o.messages });
  return textOf(r);
}
