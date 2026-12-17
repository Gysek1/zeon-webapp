import { admin, hasSupabase } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { kemiSystem } from "@/lib/claude";
import { generate, hasAI } from "@/lib/ai";
import { hashToken } from "@/lib/voh";
import { body, str, ok, fail } from "@/lib/http";
import { statusLabel, kindLabel, type Order } from "@/lib/orders";
import { naira } from "@/lib/tokens";

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  if (!hasAI()) return ok({ reply: "Kemi is being set up right now. For anything urgent, message ZEON on WhatsApp: https://wa.me/2349027006456" });
  const b = await body<{ messages?: Msg[]; page?: string }>(req);
  const msgs = (Array.isArray(b.messages) ? b.messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12).map((m) => ({ role: m.role, content: str(m.content, 1500) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return fail("Say something to Kemi first.");

  let context = `The visitor is on page ${str(b.page, 100) || "/"}.`;
  const me = hasSupabase() ? await currentProfile() : null;
  if (me) {
    const db = admin();
    const [{ data: own }, { data: mem }] = await Promise.all([
      db.from("orders").select("code,pid,kind,title,status,payment_status,stage,eta").eq("owner_id", me.id).limit(5),
      db.from("members").select("sub_id,amount,paid,status,orders(code,pid,kind,title,status,stage,eta)").eq("user_id", me.id).limit(5),
    ]);
    const lines: string[] = [];
    for (const o of (own || []) as Order[]) lines.push(`- Runs ${o.title} (${kindLabel(o.kind)}), Order ID ${o.code}${o.pid ? `, Product ID ${o.pid}` : ""}: ${statusLabel[o.status]}, payment ${o.payment_status.replace("_", " ")}${o.eta ? `, ETA ${o.eta}` : ""}.`);
    for (const m of (mem || []) as unknown as { sub_id: string; amount: number; paid: boolean; status: string; orders: Order }[]) {
      if (!m.orders) continue;
      lines.push(`- Wearer in ${m.orders.title} (${kindLabel(m.orders.kind)}), sub-ID ${m.sub_id}: ${statusLabel[m.orders.status]}${m.amount ? `, own total ${naira(m.amount)} ${m.paid ? "(paid)" : "(not paid yet)"}` : ""}.`);
    }
    context += `\nSigned in as ${me.full_name || "a customer"}${me.role === "staff" ? " (ZEON staff)" : ""}, ${me.points} ZEON Points.\nTheir orders:\n${lines.join("\n") || "- none yet"}`;
  }
  try {
    const reply = await generate({ system: kemiSystem(context), messages: msgs, fast: true, maxTokens: 500, user: me ? hashToken(me.id).slice(0, 64) : undefined });
    return ok({ reply: reply || "Sorry, I didn’t catch that. Could you rephrase?" });
  } catch (e) {
    console.error("kemi", e);
    return ok({ reply: "I’m having trouble answering right now. Please message ZEON on WhatsApp: https://wa.me/2349027006456" });
  }
}
