"use client";
import { browserClient } from "./supabase/browser";
import { postJSON } from "./useAuth";

export type UploadRow = { id: string; name: string; size: number | null; mime: string | null; kind: string; created_at: string; path: string };

/** Uploads a file straight to private storage with a server-issued signed URL, then records it. */
export async function uploadFile(file: File, kind: string, orderId: string | null, memberId?: string | null): Promise<UploadRow> {
  const meta = { kind, order_id: orderId, member_id: memberId || null, name: file.name, size: file.size, mime: file.type };
  const s = await postJSON<{ path: string; token: string }>("/api/uploads", { action: "sign", ...meta });
  if (!s.ok) throw new Error(s.error || "Upload failed.");
  const { error } = await browserClient().storage.from("uploads").uploadToSignedUrl(s.path, s.token, file, { contentType: file.type || undefined });
  if (error) throw new Error("Upload failed: " + error.message);
  const r = await postJSON<{ upload: UploadRow }>("/api/uploads", { action: "record", path: s.path, ...meta });
  if (!r.ok) throw new Error(r.error || "Upload failed.");
  return r.upload;
}

export const fileMeta = (u: { name: string; size: number | null; mime: string | null }) => {
  const kb = (u.size || 0) / 1024;
  const size = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`;
  const type = u.mime?.startsWith("image/") ? "Photo" : u.mime === "application/pdf" ? "PDF" : "File";
  return `${type} · ${size}`;
};
