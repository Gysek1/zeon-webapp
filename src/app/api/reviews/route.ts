import { admin } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str, num } from "@/lib/http";

// Reviews (+0) and fit & quality feedback (+50 ZEON Points, once per order).
export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const b = await body<Record<string, unknown>>(req);
  const kind = b.kind === "feedback" ? "feedback" : "review";
  const orderId = str(b.order_id, 40) || null;
  const db = admin();
  if (orderId) {
    const { data: m } = await db.from("members").select("id").eq("order_id", orderId).eq("user_id", me.id).maybeSingle();
    const { data: o } = await db.from("orders").select("owner_id").eq("id", orderId).maybeSingle();
    if (!m && o?.owner_id !== me.id) return fail("You can only review your own orders.", 403);
  }
  const rating = Math.max(0, Math.min(5, Math.round(num(b.rating))));
  const answers: Record<string, string> = {};
  for (const [k, v] of Object.entries((b.answers as Record<string, unknown>) || {}).slice(0, 20)) answers[k.slice(0, 30)] = str(v, 600);
  const text = str(b.body, 2000);
  if (kind === "review" && (!rating || text.length < 3)) return fail("Pick a star rating and write a few words.");
  await db.from("reviews").insert({ order_id: orderId, user_id: me.id, kind, rating: rating || null, body: text || null, answers });
  let points = 0;
  if (kind === "feedback") {
    const reason = `Fit feedback${orderId ? " · " + orderId : ""}`;
    const { data: had } = await db.from("points_ledger").select("id").eq("user_id", me.id).eq("reason", reason).maybeSingle();
    if (!had) { await db.from("points_ledger").insert({ user_id: me.id, delta: 50, reason }); points = 50; }
  }
  return ok({ points });
}
