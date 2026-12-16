import { timingSafeEqual } from "crypto";
import { admin } from "@/lib/supabase/admin";
import { currentProfile } from "@/lib/auth";
import { ok, fail, body, str } from "@/lib/http";

// A signed-in ZEON team member becomes staff by entering the private staff code (ZEON_STAFF_INVITE_CODE).
export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const secret = process.env.ZEON_STAFF_INVITE_CODE || "";
  if (secret.length < 8) return fail("Staff sign-up isn’t switched on. Set ZEON_STAFF_INVITE_CODE in Vercel.", 503);
  const code = str((await body(req)).code, 200);
  const a = Buffer.from(code), bb = Buffer.from(secret);
  if (a.length !== bb.length || !timingSafeEqual(a, bb)) return fail("That staff code isn’t right.", 403);
  await admin().from("profiles").update({ role: "staff" }).eq("id", me.id);
  return ok();
}
