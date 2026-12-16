import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { currentProfile, orderAccess } from "@/lib/auth";

// Opens a private file through a short-lived signed link, after checking access.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const me = await currentProfile();
  if (!me) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const db = admin();
  const { data: u } = await db.from("uploads").select("*").eq("id", id).maybeSingle();
  if (!u) return NextResponse.json({ error: "Not found." }, { status: 404 });
  let okAccess = me.role === "staff" || u.uploaded_by === me.id;
  if (!okAccess && u.order_id) okAccess = !!(await orderAccess(u.order_id, me));
  if (!okAccess) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const { data, error } = await db.storage.from("uploads").createSignedUrl(u.path, 300, { download: u.kind === "boq" || u.kind === "partnership" ? u.name : undefined });
  if (error || !data) return NextResponse.json({ error: "File unavailable." }, { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
