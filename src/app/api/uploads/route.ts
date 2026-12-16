import { randomUUID } from "crypto";
import { admin } from "@/lib/supabase/admin";
import { currentProfile, orderAccess } from "@/lib/auth";
import { ok, fail, body, str, num } from "@/lib/http";
import { getMember } from "@/lib/orders";

const KINDS = ["design", "pinterest", "logo", "boq", "payment_proof", "partnership", "staff_list", "other"];
const OK_MIME = /^(image\/|application\/pdf$|application\/vnd\.openxmlformats|application\/vnd\.ms-excel|application\/msword|text\/csv$)/;

async function allowed(me: NonNullable<Awaited<ReturnType<typeof currentProfile>>>, kind: string, orderId: string | null, memberId: string | null) {
  if (kind === "boq") return me.role === "staff";
  if (!orderId) return false;
  const acc = await orderAccess(orderId, me);
  if (!acc) return false;
  if (memberId) {
    const m = await getMember(memberId);
    if (!m || m.order_id !== orderId) return false;
    return acc === "staff" || acc === "owner" || m.user_id === me.id;
  }
  return acc === "staff" || acc === "owner";
}

export async function POST(req: Request) {
  const me = await currentProfile();
  if (!me) return fail("Please log in first.", 401);
  const b = await body<Record<string, unknown>>(req);
  const action = str(b.action, 10);
  const kind = str(b.kind, 20);
  const orderId = str(b.order_id, 40) || null;
  const memberId = str(b.member_id, 40) || null;
  if (!KINDS.includes(kind)) return fail("Unknown file type.");
  if (!(await allowed(me, kind, orderId, memberId))) return fail("You can’t add files to this order.", 403);
  const db = admin();

  if (action === "sign") {
    const name = str(b.name, 160).replace(/[^\w.\- ()]+/g, "_") || "file";
    const size = num(b.size);
    const mime = str(b.mime, 120);
    if (size > 25 * 1024 * 1024) return fail("That file is over 25 MB. Compress it or split it into smaller files.");
    if (mime && !OK_MIME.test(mime)) return fail("Please upload a photo, PDF, Word, Excel or CSV file.");
    const path = `${orderId || "staff"}/${kind}/${randomUUID()}-${name}`;
    const { data, error } = await db.storage.from("uploads").createSignedUploadUrl(path);
    if (error || !data) return fail("Upload isn’t available right now: " + (error?.message || ""), 500);
    return ok({ path: data.path, token: data.token });
  }
  if (action === "record") {
    const path = str(b.path, 400);
    if (!path.startsWith(`${orderId || "staff"}/${kind}/`)) return fail("That upload doesn’t match this order.", 400);
    const { data, error } = await db.from("uploads").insert({ order_id: orderId, member_id: memberId, uploaded_by: me.id, kind, path, name: str(b.name, 160) || "file", size: num(b.size) || null, mime: str(b.mime, 120) || null }).select("*").single();
    if (error || !data) return fail("We couldn’t save that file: " + (error?.message || ""), 500);
    return ok({ upload: data });
  }
  if (action === "remove") {
    const uid = str(b.upload_id, 40);
    const { data: u } = await db.from("uploads").select("*").eq("id", uid).maybeSingle();
    if (!u || u.order_id !== orderId) return fail("File not found.", 404);
    if (u.uploaded_by !== me.id && me.role !== "staff") return fail("You can only remove files you uploaded.", 403);
    await db.storage.from("uploads").remove([u.path]);
    await db.from("uploads").delete().eq("id", uid);
    return ok();
  }
  return fail("Unknown action.");
}
